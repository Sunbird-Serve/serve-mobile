#!/usr/bin/env node
// Architectural boundary checker. See tools/boundaries/README.md and docs/architecture.md.
//
// Usage: node tools/boundaries/check.mjs [--root <dir>] [--config <file>]
// Exit code 0 = no violations, 1 = violations found.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SOURCE_EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']);
// Generated folders are skipped only at a workspace root. A source folder that happens to be named
// `ios` or `dist` deeper inside a workspace (for example src/platform/ios) is still analysed.
const GENERATED_ROOT_DIRS = new Set(['dist', '.expo', 'ios', 'android']);
const DEFAULT_OPTIONS = {
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  allowJs: true,
};

const MESSAGES = {
  'app-isolation': 'applications must not depend on other applications',
  'package-to-app': 'shared packages must not depend on applications',
  'deep-import': 'import a package only through its public entry (the exact package name)',
  'dependency-direction': 'this package dependency is not allowed by the dependency matrix',
  'circular-dependency': 'circular dependency between packages',
  'undeclared-dependency': 'workspace package is used but not declared in package.json',
  'unresolved-workspace-import': 'no workspace package has this name',
  'unsupported-import': 'computed import cannot be analysed; use a literal specifier',
  'invalid-matrix': 'the dependency matrix is invalid',
  'invalid-workspace': 'workspace package.json is invalid',
};

// ---------- dependency matrix ----------

/** Strongly connected components with more than one member (Tarjan). */
function findCycles(graph) {
  let index = 0;
  const stack = [];
  const meta = new Map();
  const cycles = [];
  const visit = (v) => {
    meta.set(v, { index, low: index, onStack: true });
    index += 1;
    stack.push(v);
    for (const w of graph.get(v) ?? []) {
      if (!graph.has(w)) continue;
      if (!meta.has(w)) {
        visit(w);
        meta.get(v).low = Math.min(meta.get(v).low, meta.get(w).low);
      } else if (meta.get(w).onStack) {
        meta.get(v).low = Math.min(meta.get(v).low, meta.get(w).index);
      }
    }
    if (meta.get(v).low === meta.get(v).index) {
      const group = [];
      let w;
      do {
        w = stack.pop();
        meta.get(w).onStack = false;
        group.push(w);
      } while (w !== v);
      if (group.length > 1) cycles.push(group.sort());
    }
  };
  for (const v of graph.keys()) if (!meta.has(v)) visit(v);
  return cycles;
}

export function validateMatrix(config) {
  const errors = [];
  const prefix = config?.appPackagePrefix;
  if (typeof prefix !== 'string' || !prefix.startsWith('@serve/')) {
    errors.push('appPackagePrefix must be a string starting with "@serve/"');
  }
  const packages = config?.packages;
  if (!packages || typeof packages !== 'object' || Array.isArray(packages)) {
    errors.push('"packages" must be an object of package name to dependency list');
    return errors;
  }
  const graph = new Map();
  for (const [name, deps] of Object.entries(packages)) {
    const isApp = typeof prefix === 'string' && name.startsWith(prefix);
    if (!/^@serve\/[a-z0-9-]+$/.test(name) || isApp) errors.push(`invalid package name "${name}"`);
    if (!Array.isArray(deps) || deps.some((d) => typeof d !== 'string')) {
      errors.push(`"${name}" must list its dependencies as an array of strings`);
      continue;
    }
    const valid = new Set();
    for (const dep of deps) {
      if (dep === name) errors.push(`"${name}" depends on itself`);
      else if (typeof prefix === 'string' && dep.startsWith(prefix)) {
        errors.push(`"${name}" must not depend on application "${dep}"`);
      } else if (!(dep in packages)) errors.push(`"${name}" depends on unknown package "${dep}"`);
      else valid.add(dep);
    }
    graph.set(name, valid);
  }
  for (const cycle of findCycles(graph)) errors.push(`matrix cycle: ${cycle.join(' <-> ')}`);
  return errors;
}

// ---------- source analysis ----------

/** Strips parentheses and TypeScript casts, so `(require as any)` is still recognised. */
const unwrap = (node) =>
  ts.isParenthesizedExpression(node) ||
  ts.isAsExpression(node) ||
  ts.isNonNullExpression(node) ||
  ts.isTypeAssertionExpression(node)
    ? unwrap(node.expression)
    : node;

const isRequireIdentifier = (node) => ts.isIdentifier(node) && node.text === 'require';

const literalText = (node) =>
  node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) ? node.text : null;

/** Returns every module reference in a file. `specifier` is null when it is computed. */
function collectReferences(sourceFile) {
  const found = [];
  const visit = (node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) {
      found.push({ node, specifier: literalText(node.moduleSpecifier) });
    } else if (
      ts.isImportEqualsDeclaration(node) &&
      ts.isExternalModuleReference(node.moduleReference)
    ) {
      found.push({ node, specifier: literalText(node.moduleReference.expression) });
    } else if (ts.isImportTypeNode(node)) {
      const arg = node.argument;
      found.push({ node, specifier: ts.isLiteralTypeNode(arg) ? literalText(arg.literal) : null });
    } else if (ts.isCallExpression(node)) {
      const callee = unwrap(node.expression);
      const isImport = callee.kind === ts.SyntaxKind.ImportKeyword;
      const isRequire = isRequireIdentifier(callee);
      // require.resolve('x') names a module like require('x'). require.context(dir) loads a whole
      // folder at build time, so it cannot be checked and is always reported.
      const requireMember =
        ts.isPropertyAccessExpression(callee) && isRequireIdentifier(unwrap(callee.expression))
          ? callee.name.text
          : null;
      if (isImport || isRequire || requireMember === 'resolve') {
        found.push({ node, specifier: literalText(node.arguments[0]) });
      } else if (requireMember === 'context') {
        found.push({ node, specifier: null });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return found;
}

function listSourceFiles(dir, isWorkspaceRoot = true) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const skip =
        entry.name === 'node_modules' || (isWorkspaceRoot && GENERATED_ROOT_DIRS.has(entry.name));
      if (!skip) files.push(...listSourceFiles(full, false));
    } else if (SOURCE_EXT.has(path.extname(entry.name))) files.push(full);
  }
  return files;
}

const isInside = (file, dir) => {
  const rel = path.relative(dir, file);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
};

// ---------- main check ----------

export function runCheck({ root, configPath }) {
  root = path.resolve(root);
  const violations = [];
  const seen = new Set();
  const rel = (file) => path.relative(root, file).split(path.sep).join('/');
  const add = (rule, file, specifier, line = 0) => {
    const key = `${rule}|${file}|${specifier}`;
    if (seen.has(key)) return;
    seen.add(key);
    violations.push({ rule, file: rel(file), specifier, line, message: MESSAGES[rule] });
  };

  // 1. The matrix is validated first. A broken matrix stops the run.
  let config;
  try {
    config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (error) {
    add('invalid-matrix', configPath, `cannot read matrix: ${error.message}`);
    return violations;
  }
  const matrixErrors = validateMatrix(config);
  if (matrixErrors.length > 0) {
    for (const error of matrixErrors) add('invalid-matrix', configPath, error);
    return violations;
  }
  const prefix = config.appPackagePrefix;
  const matrix = config.packages;

  // 2. Discover workspaces: apps/* and packages/*.
  const zones = [];
  for (const kind of ['app', 'package']) {
    const base = path.join(root, kind === 'app' ? 'apps' : 'packages');
    if (!fs.existsSync(base)) continue;
    for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dir = path.join(base, entry.name);
      const manifestPath = path.join(dir, 'package.json');
      const expected = kind === 'app' ? prefix + entry.name : `@serve/${entry.name}`;
      let manifest = null;
      if (fs.existsSync(manifestPath)) {
        try {
          manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        } catch (error) {
          add('invalid-workspace', manifestPath, `cannot parse package.json: ${error.message}`);
        }
      }
      const name = manifest?.name ?? expected;
      if (name !== expected)
        add('invalid-workspace', manifestPath, `name "${name}" should be "${expected}"`);
      if (kind === 'package' && !(name in matrix) && manifest) {
        add(
          'invalid-matrix',
          manifestPath,
          `package "${name}" is not listed in the dependency matrix`,
        );
      }
      zones.push({ kind, dir, name, manifest, manifestPath });
    }
  }
  const byName = new Map(zones.map((zone) => [zone.name, zone]));
  // A path under apps/<x> or packages/<x> belongs to that workspace even if it does not exist yet
  // (for example the future Hub app), so imports of missing workspaces are still rejected.
  const zoneOf = (file) => {
    const known = zones.find((zone) => isInside(file, zone.dir));
    if (known) return known;
    const [top, name] = path.relative(root, file).split(path.sep);
    if ((top !== 'apps' && top !== 'packages') || !name || name.startsWith('..')) return undefined;
    return { kind: top === 'apps' ? 'app' : 'package', dir: path.join(root, top, name), name };
  };
  const edges = new Map(zones.filter((z) => z.kind === 'package').map((z) => [z.name, new Set()]));

  const checkPackageEdge = (zone, target, file, specifier, line) => {
    if (zone.kind !== 'package') return;
    edges.get(zone.name).add(target.name);
    if (!matrix[zone.name]?.includes(target.name))
      add('dependency-direction', file, specifier, line);
  };

  // 3. Declared dependencies in each package.json.
  for (const zone of zones) {
    if (!zone.manifest) continue;
    const declared = new Set();
    for (const field of [
      'dependencies',
      'devDependencies',
      'peerDependencies',
      'optionalDependencies',
    ]) {
      for (const dep of Object.keys(zone.manifest[field] ?? {})) declared.add(dep);
    }
    zone.declared = declared;
    for (const dep of declared) {
      if (!dep.startsWith('@serve/')) continue;
      if (dep.startsWith(prefix))
        add(zone.kind === 'app' ? 'app-isolation' : 'package-to-app', zone.manifestPath, dep);
      else if (!byName.has(dep)) add('unresolved-workspace-import', zone.manifestPath, dep);
      else checkPackageEdge(zone, byName.get(dep), zone.manifestPath, dep);
    }
  }

  // 4. Source files.
  const tsconfigCache = new Map();
  const optionsFor = (file) => {
    for (let dir = path.dirname(file); ; dir = path.dirname(dir)) {
      const candidate = path.join(dir, 'tsconfig.json');
      if (fs.existsSync(candidate)) {
        if (!tsconfigCache.has(candidate)) {
          const read = ts.readConfigFile(candidate, ts.sys.readFile);
          tsconfigCache.set(
            candidate,
            ts.parseJsonConfigFileContent(read.config ?? {}, ts.sys, dir).options,
          );
        }
        return tsconfigCache.get(candidate);
      }
      if (dir === root || dir === path.dirname(dir)) return DEFAULT_OPTIONS;
    }
  };

  for (const zone of zones) {
    for (const file of listSourceFiles(zone.dir)) {
      const sourceFile = ts.createSourceFile(
        file,
        fs.readFileSync(file, 'utf8'),
        ts.ScriptTarget.Latest,
        true,
      );
      for (const { node, specifier } of collectReferences(sourceFile)) {
        const line = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line + 1;
        if (specifier === null) {
          add('unsupported-import', file, node.getText(sourceFile).slice(0, 60), line);
          continue;
        }
        if (specifier.startsWith('@serve/')) {
          const [scope, pkg, ...subpath] = specifier.split('/');
          const name = `${scope}/${pkg}`;
          const target = byName.get(name);
          if (name.startsWith(prefix))
            add(zone.kind === 'app' ? 'app-isolation' : 'package-to-app', file, specifier, line);
          else if (!target) add('unresolved-workspace-import', file, specifier, line);
          else if (target === zone) continue;
          else if (subpath.length > 0) add('deep-import', file, specifier, line);
          else {
            if (!zone.declared?.has(name)) add('undeclared-dependency', file, specifier, line);
            checkPackageEdge(zone, target, file, specifier, line);
          }
          continue;
        }
        // Relative paths and aliases (tsconfig "paths"): resolve to a real file and find its owner.
        const resolved = ts.resolveModuleName(
          specifier,
          file,
          optionsFor(file),
          ts.sys,
        ).resolvedModule;
        let targetFile =
          resolved && !resolved.isExternalLibraryImport ? resolved.resolvedFileName : null;
        if (!targetFile && specifier.startsWith('.'))
          targetFile = path.resolve(path.dirname(file), specifier);
        const owner = targetFile ? zoneOf(path.resolve(targetFile)) : undefined;
        if (!owner || owner === zone) continue;
        if (owner.kind === 'app')
          add(zone.kind === 'app' ? 'app-isolation' : 'package-to-app', file, specifier, line);
        else add('deep-import', file, specifier, line);
      }
    }
  }

  // 5. Cycles between packages (imports and declared dependencies combined).
  for (const cycle of findCycles(edges)) {
    add('circular-dependency', byName.get(cycle[0]).manifestPath, cycle.join(' <-> '));
  }

  return violations.sort((a, b) => a.file.localeCompare(b.file) || a.rule.localeCompare(b.rule));
}

// ---------- CLI ----------

function main() {
  const args = process.argv.slice(2);
  const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const root = path.resolve(option('--root') ?? path.join(HERE, '..', '..'));
  const configPath = path.resolve(option('--config') ?? path.join(HERE, 'boundaries.config.json'));
  const violations = runCheck({ root, configPath });
  for (const v of violations) {
    const where = v.line ? `${v.file}:${v.line}` : v.file;
    console.error(`${where}: "${v.specifier}" violates [${v.rule}]: ${v.message}`);
  }
  if (violations.length > 0) {
    console.error(`\nBoundary check FAILED with ${violations.length} violation(s).`);
    process.exit(1);
  }
  console.log('Boundary check passed: no violations.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
