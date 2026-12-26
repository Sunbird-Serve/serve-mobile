# Boundary checker

Enforces the architectural boundaries between applications and shared packages. Run it with `npm run check:boundaries`. It first checks the real repository, then verifies the fixtures.

- `boundaries.config.json`: the package dependency matrix. A package may depend only on the packages listed for it, through their exact package names. Changing it needs a reviewed pull request that gives the reason.
- `check.mjs`: the checker. It reads each file's syntax tree and collects static imports, re-exports, type-only imports, `import type` expressions, `import x = require()`, `import()`, `require()` and `require.resolve()`. Computed specifiers and every `require.context()` call are reported as `unsupported-import`. Only `node_modules` and the generated root folders of a workspace (`dist`, `.expo`, `ios`, `android`) are skipped, so a source folder with one of those names deeper inside is still checked. Relative paths and tsconfig aliases are resolved with the TypeScript resolver and mapped to the workspace that owns the file. `package.json` dependencies are checked the same way.
- `verify-fixtures.mjs`: runs the checker on each folder in `fixtures/` and compares the result with its `expected.json`. Exits non-zero on any mismatch.

## Rules

| Rule                          | Meaning                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------ |
| `app-isolation`               | An app reaches another app (path, alias, package name or dependency)           |
| `package-to-app`              | A shared package reaches an app                                                |
| `deep-import`                 | A package is reached by anything other than its exact name                     |
| `dependency-direction`        | A package dependency that the matrix does not allow                            |
| `circular-dependency`         | A cycle between packages                                                       |
| `undeclared-dependency`       | A workspace package is imported but not declared in `package.json`             |
| `unresolved-workspace-import` | An `@serve/*` name that matches no workspace                                   |
| `unsupported-import`          | A computed `import()` or `require()`, or any `require.context()`               |
| `invalid-matrix`              | The matrix is malformed, has unknown packages, self-edges, apps or cycles      |
| `invalid-workspace`           | A workspace `package.json` is unreadable or its name does not match its folder |

## Fixtures

`fixtures/<case>/` is a small repository layout (`apps/`, `packages/`) with an `expected.json` listing the expected `(rule, file)` pairs. An empty list means the case must be accepted. A case may add its own `boundaries.config.json`. Fixtures are outside the npm workspaces, ESLint, Prettier and `tsc`, and nothing imports them.

To add a case: create the folder, add the files, write `expected.json`, and run `npm run check:boundaries`.

A package cycle can only exist together with a `dependency-direction` violation, because the matrix is acyclic by construction. The `neg-circular` fixture expects both.
