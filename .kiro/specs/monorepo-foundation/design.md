# Design Document: SERVE Mobile Monorepo Foundation

Status: **Approved.** Implemented in Tasks 1 to 11 of [tasks.md](./tasks.md). Nothing has been committed or pushed.

Related: [requirements.md](./requirements.md)

## 1. Overview

The repository becomes an npm-workspaces monorepo with one Expo application (`apps/serve`) and documented placeholders for the future Hub app and shared packages. Quality is enforced by ESLint, Prettier, strict TypeScript, a dependency-free boundary checker with fixtures, an Android bundling smoke check and GitHub Actions.

Guiding choices:

- **Few dependencies.** The only new tooling dependencies are those Expo, ESLint, Prettier and TypeScript already imply. The boundary checker reuses the `typescript` package and adds nothing.
- **No orchestration tool.** Plain npm scripts and `--workspaces`.
- **Expo defaults.** No custom `metro.config.js` or `babel.config.js`. Expo SDK 52 and later configure Metro for monorepos automatically.
- **Architecture as data.** The package dependency matrix is one JSON file that the checker, the docs and the steering files all point to.

## 2. Verified Versions and Compatibility Rationale

Verified on 16 Dec 2026 against the Expo SDK 58 changelog, `bundledNativeModules.json` for `expo@58.1.3` and the npm registry.

### 2.1 Stability check for SDK 58

| Check                             | Result                                                     |
| --------------------------------- | ---------------------------------------------------------- |
| Official release                  | Expo changelog "Expo SDK 58", dated 16 Oct 2026            |
| npm `expo` `latest` tag           | `58.1.3`                                                   |
| npm `expo` `next` / `canary` tags | `59.0.2` / `59.0.0-canary-...` (prereleases, **not used**) |
| Beta or preview status            | None. SDK 58 is past beta.                                 |

### 2.2 Versions to install

Expo-managed packages are installed with `npx expo install` so that versions come from the SDK's `bundledNativeModules.json`. The lockfile records the exact result. Ranges below are what `expo install` is expected to write. If the real output differs, the real output wins and the final report lists it.

| Package                          | Version                         | Where | Rationale                                                                                                 |
| -------------------------------- | ------------------------------- | ----- | --------------------------------------------------------------------------------------------------------- |
| `expo`                           | `~58.1.3`                       | app   | SDK 58 stable                                                                                             |
| `react`                          | `19.3.0`                        | app   | Pinned by SDK 58                                                                                          |
| `react-native`                   | `0.88.2`                        | app   | Pinned by SDK 58. Not upgraded independently.                                                             |
| `expo-router`                    | `~58.1.0`                       | app   | File-based routing, `src/app` supported                                                                   |
| `expo-constants`                 | `~58.0.16`                      | app   | Peer dependency of `expo-router`                                                                          |
| `expo-linking`                   | `~58.0.17`                      | app   | Peer dependency of `expo-router`                                                                          |
| `react-native-safe-area-context` | `~5.11.1`                       | app   | Safe areas. Peer of `expo-router`.                                                                        |
| `react-native-screens`           | `~4.31.0`                       | app   | Peer of `expo-router` (needs `^4.30.1`)                                                                   |
| `@expo/metro-runtime`            | `~58.0.19`                      | app   | Peer of `expo-router`                                                                                     |
| `expo-status-bar`                | `~58.0.6`                       | app   | Status bar control in the root layout                                                                     |
| `typescript`                     | `~6.0.3` (devDependency, root)  | root  | Version recommended for SDK 58. TypeScript 7.0 is avoided because it reportedly breaks typescript-eslint. |
| `@types/react`                   | `~19.3.0` (devDependency, app)  | app   | Matches React 19.3                                                                                        |
| `eslint`                         | `^9.39.5` (devDependency, root) | root  | Latest 9.x. ESLint 10 is avoided until `eslint-config-expo` declares support.                             |
| `eslint-config-expo`             | `~58.0.4` (devDependency, root) | root  | Version the SDK lists. Brings `typescript-eslint` 8.x, so it is not added separately.                     |
| `prettier`                       | `^3.10.3` (devDependency, root) | root  | Current stable 3.x                                                                                        |

Items to confirm during implementation (recorded as tasks, not assumed):

1. Whether `expo-router@58.1.0` needs `react-native-gesture-handler` or `react-native-reanimated` at install time. They are listed as peers. If npm or `expo-doctor` shows they are required, they are added with `expo install` and justified. Otherwise they are left out.
2. Whether `react-dom` is required at install time. The `expo` peer lists it. Android and iOS only should not need it, but `expo-doctor` decides.
3. Whether TypeScript 6.0.3 and `eslint-config-expo@58.0.4` resolve without peer-dependency conflicts.
4. The Expo Go state for SDK 58 in the stores (see section 11).

### 2.3 Implementation finding: duplicate React (Batch 1)

`@expo/cli` has an optional peer dependency on `react-dom`, and npm 11 installs optional peers. With an unconstrained `react-dom@*`, npm picked `react-dom@19.3.1`, which needs `react@^19.3.1`. That put React 19.3.1 at the root while the app had 19.3.0, so two copies of React were installed. This causes "Invalid hook call" errors at runtime.

Fix: the root `package.json` declares `"overrides": { "react": "19.3.0", "react-dom": "19.3.0" }`, matching SDK 58's `bundledNativeModules.json`. This is not `--force` or `--legacy-peer-deps`. It is npm's supported way to pin a transitive version. These overrides must be updated on each Expo SDK upgrade.

### 2.4 Node.js and npm

| Item           | Value          | Rationale                                                                                                               |
| -------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `.nvmrc`       | `24`           | Node 24 LTS is the baseline for development and CI. The developer machine runs v24.14.1.                                |
| `engines.node` | `>=24.3.0 <25` | 24.3.0 is the minimum Node 24 that Expo SDK 58 tooling supports. Other majors (22, 26) are not claimed until validated. |
| `engines.npm`  | `>=11.0.0`     | Node 24 ships npm 11.                                                                                                   |

## 3. Final Repository Structure

```text
serve-mobile/
├── .editorconfig
├── .gitattributes                  # normalise line endings to LF (Windows support)
├── .gitignore                      # extended, not replaced
├── .github/workflows/ci.yml
├── .kiro/
│   ├── specs/monorepo-foundation/  # requirements.md, design.md, tasks.md
│   └── steering/                   # product.md, tech.md, structure.md
├── .nvmrc
├── .prettierignore
├── .prettierrc
├── CONTRIBUTING.md
├── LICENSE                         # unchanged (MIT)
├── README.md
├── eslint.config.js
├── package.json                    # private, workspaces, scripts, root dev tooling
├── package-lock.json               # single lockfile
├── tsconfig.base.json
├── apps/
│   ├── serve/
│   │   ├── .env.example
│   │   ├── app.json
│   │   ├── package.json            # name: @serve/app-serve
│   │   ├── tsconfig.json
│   │   ├── assets/README.md        # no template images
│   │   └── src/
│   │       ├── app/_layout.tsx
│   │       ├── app/index.tsx
│   │       ├── features/README.md
│   │       ├── components/README.md
│   │       ├── hooks/README.md
│   │       └── config/README.md
│   └── serve-hub/README.md         # future scope only
├── packages/
│   ├── auth/README.md              # README only: no package.json
│   ├── api-client/README.md
│   ├── theme/README.md
│   ├── ui/README.md
│   ├── types/README.md
│   └── utils/README.md
├── docs/
│   ├── architecture.md
│   └── development.md
└── tools/
    └── boundaries/
        ├── README.md
        ├── boundaries.config.json  # the dependency matrix (single source of truth)
        ├── check.mjs               # the checker (CLI and importable)
        ├── verify-fixtures.mjs     # runs fixtures, compares with expected results
        └── fixtures/               # NOT a workspace, NOT linted or typechecked, NOT bundled
```

Notes:

- `tools/` is a small addition to the structure in the brief. It is needed for the checker and fixtures. It is not a workspace and is never imported by app code.
- `ios/` and `android/` are not committed. Expo generates them on demand (Continuous Native Generation) and they are git-ignored.
- Placeholder `README.md` files inside `src/features` and the other app folders keep the directories in git. They are removed when real code arrives.

## 4. npm Workspace Configuration

Root `package.json` (shape):

```jsonc
{
  "name": "serve-mobile",
  "private": true,
  "version": "0.0.0",
  "license": "MIT",
  "engines": { "node": ">=24.3.0 <25", "npm": ">=11.0.0" },
  "workspaces": ["apps/*", "packages/*"],
  "scripts": { "...": "see section 8" },
  "devDependencies": {
    "eslint": "^9.39.5",
    "eslint-config-expo": "~58.0.4",
    "prettier": "^3.10.3",
    "typescript": "~6.0.3",
  },
}
```

- `packages/*` currently matches no workspace, since the placeholders have no `package.json`. npm accepts globs that match nothing.
- App package names use the prefix `@serve/app-` (`@serve/app-serve`, later `@serve/app-serve-hub`). Shared packages use `@serve/<name>`. The prefix makes "this is an app" detectable from the name alone, which the checker uses.
- Each app is `private: true`. Shared packages will also be private and internal. Nothing is published.
- Shared packages will be consumed as normal dependencies (`"@serve/ui": "*"`). npm links workspace packages automatically. No `workspace:` protocol is needed, and npm does not support it.
- Packages will expose a single public entry through `main` (and optionally `exports["."]`) that points at TypeScript source (`src/index.ts`). Metro compiles it directly, so no build step is needed.
- Metro and Babel: no custom config. `expo-doctor` is the check. If it demands a change, the reason is documented.
- Hoisting: dependencies go to the root `node_modules` by npm default. Expo's monorepo support handles this. Do not add `nohoist`-style workarounds.

## 5. TypeScript Strategy

| File                                     | Purpose                                                                                          |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `tsconfig.base.json`                     | Shared strictness and module settings. No `include`, no JSX setting, no platform specifics.      |
| `apps/serve/tsconfig.json`               | Extends `expo/tsconfig.base` first, then the shared base. Adds the app's own alias and includes. |
| `packages/<name>/tsconfig.json` (future) | Extends only `../../tsconfig.base.json` plus its own includes.                                   |

`tsconfig.base.json` (shape):

```jsonc
{
  "compilerOptions": {
    "strict": true,
    "target": "ESNext",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true,
    "noImplicitOverride": true,
    "skipLibCheck": true,
    "noEmit": true,
  },
}
```

`apps/serve/tsconfig.json` (shape):

```jsonc
{
  "extends": ["expo/tsconfig.base", "../../tsconfig.base.json"],
  "compilerOptions": { "paths": { "@/*": ["./src/*"] } },
  "include": ["src/**/*", "*.d.ts", ".expo/types/**/*.ts", "expo-env.d.ts"],
}
```

- `@/*` resolves inside the app only. The boundary checker rejects any alias that resolves outside the app's own directory (except through the public entry of a shared package).
- The Expo base sets `customConditions: ["react-native"]`, which stays. The `react-native-legacy-deep-imports` opt-out is **not** set, so the Strict TypeScript API is on.
- `typecheck`: root script runs `npm run typecheck --workspaces --if-present`. Each workspace has `"typecheck": "tsc --noEmit"`.
- Fixtures are outside every `include`. The tools are plain `.mjs` and are covered by ESLint, not `tsc`.
- To confirm during implementation: TypeScript 6 changed some defaults (for example the default for `types`). The app config must type-check cleanly, and any needed option is added with a comment.

## 6. Boundary Enforcement

### 6.1 Approach

Two layers, no new dependencies:

1. **ESLint `no-restricted-imports`** (built in). It gives immediate feedback in the editor and in `npm run lint`. It matches import strings only, so it catches the obvious cases but cannot resolve aliases.
2. **`tools/boundaries/check.mjs`** (authoritative, Node, uses the installed `typescript` package). It resolves each import to the file and workspace that owns it, so it also catches aliases and disguised relative paths. It also checks `package.json` declarations and cycles.

Why not `eslint-plugin-boundaries`, `dependency-cruiser` or `madge`: each adds a dependency and its own config language, and each still needs custom rules for the "public entry only" and app-prefix rules. The checker is about 250 lines and fully under our control. This can be revisited if the rules grow.

### 6.2 Zones

The checker assigns each file to a zone by path:

- `apps/<dir>` is app zone `<dir>` (package name read from its `package.json`, expected prefix `@serve/app-`).
- `packages/<dir>` is package zone `<dir>` (name `@serve/<dir>`).
- Everything else is outside both zones (root config, tools). Those files are not scanned.

Scanned: `.ts .tsx .js .jsx .mjs .cjs` under `apps/*` and `packages/*`, excluding `node_modules`, `dist`, `.expo`, `ios`, `android`.

### 6.3 Resolution

Each file is parsed with `ts.createSourceFile` and its syntax tree is walked. `ts.preProcessFile` is **not** used, because it silently ignores computed specifiers. The walk collects:

| Syntax                                                                                                       | Handling                                                                                                  |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `import x from 'a'`, `import 'a'`, `import type … from 'a'`                                                  | Specifier checked (type-only imports are checked too, since they still create a dependency in the source) |
| `export … from 'a'`, `export * from 'a'`                                                                     | Specifier checked                                                                                         |
| `import x = require('a')`                                                                                    | Specifier checked                                                                                         |
| `import('a')` with a string literal                                                                          | Specifier checked                                                                                         |
| `require('a')` with a string literal                                                                         | Specifier checked                                                                                         |
| `import type X = import('a').X` (import type nodes)                                                          | Specifier checked                                                                                         |
| `import(expr)` or `require(expr)` with a non-literal argument, including template strings with substitutions | Reported as `unsupported-import`. Never skipped.                                                          |

Then each specifier is handled as follows:

| Specifier kind                                         | How it is resolved                                                                                                                                                                   |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Relative (`./x`, `../x`)                               | `ts.resolveModuleName` with the nearest `tsconfig.json`                                                                                                                              |
| Alias (`@/x`, any `paths` entry)                       | Same call. Aliases are honoured because the app tsconfig is used.                                                                                                                    |
| Exact workspace name (`@serve/ui`)                     | Looked up in a map built from `apps/*/package.json` and `packages/*/package.json` (name to entry file). This does not depend on `node_modules`, so fixtures work without installing. |
| Workspace name plus subpath (`@serve/ui/src/Button`)   | Flagged as a deep import without resolving.                                                                                                                                          |
| Third-party (`react`, `expo-router`)                   | Ignored.                                                                                                                                                                             |
| App package name (`@serve/app-*`) used as a dependency | Flagged, regardless of where it resolves.                                                                                                                                            |
| Unresolvable `@serve/*` name                           | Flagged as unresolved (catches typos and undeclared packages).                                                                                                                       |

### 6.4 Rules

| Rule id                       | Violation                                                                                                                                |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `app-isolation`               | A file in one app reaches another app by relative path, alias, package name, or `package.json` dependency                                |
| `package-to-app`              | A file or manifest in a shared package reaches any app                                                                                   |
| `deep-import`                 | A file reaches into another package by anything other than its exact package name: a subpath, a relative path or an alias into its files |
| `dependency-direction`        | An import or declared dependency between packages that the matrix does not allow                                                         |
| `circular-dependency`         | A cycle in the package graph (from imports and from declared dependencies)                                                               |
| `undeclared-dependency`       | A workspace package is imported but not declared in the importer's `package.json`                                                        |
| `unresolved-workspace-import` | An `@serve/*` specifier that matches no workspace                                                                                        |
| `unsupported-import`          | A computed `import()` or `require()` that cannot be analysed                                                                             |
| `invalid-matrix`              | The matrix file is malformed, names unknown packages or apps, contains self-edges, or is cyclic                                          |

The checker validates the matrix before analysing code, and a matrix error stops the run. It stays small by design: one file, no plugin system. If it grows far beyond about 300 lines, the concern is reported before adding tooling.

Imports within the same zone (any relative path or app alias that stays inside the app or package) are always allowed. Apps may import any shared package through its exact name, as long as the package is declared in the app's `package.json`.

Output example:

```text
apps/serve/src/features/x.ts: import "../../../serve-hub/src/y" violates [app-isolation]: apps must not import other apps.
```

Exit code is `0` with no violations and `1` otherwise.

### 6.5 Package dependency matrix

Source of truth: `tools/boundaries/boundaries.config.json`. A package may depend on the packages listed in its row, through their exact package names only.

| Package             | May depend on                    | Must not depend on                        | Rationale                                                                     |
| ------------------- | -------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------- |
| `@serve/types`      | none                             | everything else                           | Foundation layer. Pure contracts.                                             |
| `@serve/utils`      | `types`                          | `theme`, `ui`, `api-client`, `auth`, apps | Generic helpers. Keeps utilities from absorbing business logic.               |
| `@serve/theme`      | `types`                          | `utils`, `ui`, `api-client`, `auth`, apps | Tokens only. Allows typed token shapes.                                       |
| `@serve/ui`         | `types`, `utils`, `theme`        | `api-client`, `auth`, apps                | Presentation stays free of data, identity and persona workflows.              |
| `@serve/api-client` | `types`, `utils`                 | `ui`, `theme`, `auth`, apps               | Gets tokens through an injected token-provider interface, not through `auth`. |
| `@serve/auth`       | `types`, `utils`                 | `ui`, `theme`, `api-client`, apps         | Owns identity and session mechanics. The app wires it into other packages.    |
| apps                | any shared package by exact name | any other app                             | Apps are the composition root.                                                |

Dependency principles (documented, **not implemented** in this milestone):

- **Interfaces point down, wiring happens in the app.** If a package needs a capability from a higher-level package, it defines a small interface. It may be defined in `@serve/types` if more than one package needs it. The app passes the real implementation in at startup.
- **Worked example.** `@serve/api-client` declares a `TokenProvider` interface (a function that returns an access token) and accepts it in its constructor. The app creates the client with `auth`'s token provider. `api-client` never imports `auth`, and `auth` never imports `api-client`. Token refresh integration is the same: the provider exposes whatever refresh behaviour the client needs.
- **No upward or lateral shortcuts.** If a rule blocks a legitimate need, the answer is a reviewed change to the matrix (Requirement 8.8) or a new interface, not an exception in code.
- **Cycles are always errors.** The matrix is acyclic by construction. The cycle check also guards against matrix edits that introduce one.

Placeholders and the matrix: the checker only evaluates packages that exist. A matrix row for a placeholder package has no effect until the package gets a `package.json`.

### 6.6 ESLint rules

Configured in the root `eslint.config.js` with `no-restricted-imports` patterns, scoped by file glob:

| Files                                 | Restricted patterns                                      |
| ------------------------------------- | -------------------------------------------------------- |
| `apps/serve/**`                       | `**/serve-hub/**`, `@serve/app-*`                        |
| `apps/serve-hub/**` (ready for later) | `**/apps/serve/**`, `@serve/app-*`                       |
| `packages/**`                         | `**/apps/**`, `@serve/app-*`                             |
| `apps/**`, `packages/**`              | `@serve/*/*` (deep imports), `react-native/Libraries/**` |

The messages tell the developer to run `npm run check:boundaries` for the authoritative result.

### 6.7 Fixtures

Each fixture is a small repo-shaped folder under `tools/boundaries/fixtures/<case>/` with `apps/`, `packages/`, and an `expected.json`. A fixture may include its own `boundaries.config.json` (needed for the cycle case, which the real matrix cannot express because it is acyclic).

`verify-fixtures.mjs` runs the checker on every fixture and compares: same set of `(rule, file)` pairs, no more and no fewer. Positive cases must produce an empty list.

| Case                              | Type     | Expected                                                                                                                                                   |
| --------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pos-app-to-package-entry`        | positive | app imports `@serve/ui` (declared) and `@serve/utils`: no violations                                                                                       |
| `pos-within-app`                  | positive | relative imports and the `@/` alias inside an app: no violations                                                                                           |
| `pos-package-to-lower-package`    | positive | `ui` imports `theme` by exact name: no violations                                                                                                          |
| `pos-within-package`              | positive | relative imports inside one package: no violations                                                                                                         |
| `neg-app-to-app-relative`         | negative | `app-isolation`                                                                                                                                            |
| `neg-app-to-app-alias`            | negative | `app-isolation` (alias in tsconfig points at the other app)                                                                                                |
| `neg-app-to-app-package`          | negative | `app-isolation` (`@serve/app-serve-hub` import and dependency)                                                                                             |
| `neg-hub-to-serve`                | negative | `app-isolation` (mirror direction)                                                                                                                         |
| `neg-package-to-app-relative`     | negative | `package-to-app`                                                                                                                                           |
| `neg-package-to-app-name`         | negative | `package-to-app` (package declares an app dependency)                                                                                                      |
| `neg-deep-import-subpath`         | negative | `deep-import` (`@serve/ui/src/Button`)                                                                                                                     |
| `neg-deep-import-relative`        | negative | `deep-import` (relative path into `packages/ui/src`)                                                                                                       |
| `neg-direction-types-to-ui`       | negative | `dependency-direction`                                                                                                                                     |
| `neg-direction-apiclient-to-auth` | negative | `dependency-direction` (guards the injected-provider principle)                                                                                            |
| `neg-circular`                    | negative | `circular-dependency` plus the `dependency-direction` violations any cycle must contain (a matrix that allows a cycle is itself `invalid-matrix`)          |
| `neg-undeclared-dependency`       | negative | `undeclared-dependency`                                                                                                                                    |
| `pos-syntax-forms`                | positive | allowed targets reached through static import, `import type`, re-export, literal `import()`, literal `require()` and `import x = require()`: no violations |
| `neg-syntax-forms`                | negative | the same forms used against a forbidden target: one violation per form (re-export, type-only, dynamic, `require`)                                          |
| `neg-computed-import`             | negative | `import(variable)` and `require(\`./${x}\`)`: `unsupported-import`                                                                                         |
| `neg-matrix-invalid`              | negative | matrix with unknown package, self-edge and cycle: `invalid-matrix`                                                                                         |

Isolation of fixtures from the real build:

- They live outside `apps/*` and `packages/*`, so npm workspaces ignore them.
- They are listed in `.prettierignore` and in the ESLint `ignores`. They are outside every `tsconfig` `include`.
- Metro only bundles what the entry file imports. Nothing imports fixtures. `expo export` in CI proves the bundle is unaffected.
- Fixture `package.json` files use real `@serve/*` names. That is safe because npm only reads `package.json` files that match the root `workspaces` globs, and `tools/` does not.

## 7. Expo Configuration

`apps/serve/package.json` (shape):

```jsonc
{
  "name": "@serve/app-serve",
  "private": true,
  "version": "0.0.0",
  "main": "expo-router/entry",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "typecheck": "tsc --noEmit",
    "bundle:android": "expo export --platform android --output-dir dist",
  },
  "dependencies": { "expo": "~58.1.3", "expo-router": "~58.1.0", "...": "see 2.2" },
  "devDependencies": { "@types/react": "~19.3.0" },
}
```

The Expo version of record is `version` in `app.json`. The package `version` stays `0.0.0` so there is one place to bump.

`apps/serve/app.json` (shape):

```jsonc
{
  "expo": {
    "name": "SERVE",
    "slug": "serve",
    "scheme": "serve-dev",
    "version": "0.1.0",
    "ios": { "bundleIdentifier": "org.sunbird.serve.dev", "supportsTablet": false },
    "android": { "package": "org.sunbird.serve.dev" },
    "plugins": ["expo-router"],
  },
}
```

- `org.sunbird.serve.dev` and `serve-dev` are development-only. A comment in the docs (JSON cannot hold comments) states that production identifiers need approval.
- No `web` section. Web is not a target. `expo export` is only run with `--platform android`.
- No icon, splash or adaptive-icon assets. Expo falls back to defaults for development. Real branding arrives with the theme work and is not invented here.
- No `orientation` lock. On iOS 27, resizable apps may ignore orientation locks.
- New Architecture settings are left at SDK defaults.
- No `expo-dev-client` now. Debug builds from `expo run:android` already connect to Metro. `expo-dev-client` is added when a feature needs native modules that Expo Go does not provide.
- No custom `metro.config.js` or `babel.config.js`.

App source (minimum):

- `src/app/_layout.tsx`: `Stack` from `expo-router` with `headerShown: false`, and `StatusBar` from `expo-status-bar`. Expo Router already provides the safe-area provider.
- `src/app/index.tsx`: a `View` using `useSafeAreaInsets()` for padding, with three `Text` elements: "SERVE", "Translating Intent to Impact" and "Application Foundation". Styles come from `StyleSheet`. Colours are plain white and black. They are not a brand palette.
- No other screens, no mock data, no third-party UI library.

Environment conventions:

- `apps/serve/.env.example` is committed. It lists names with empty values and a comment saying that `EXPO_PUBLIC_*` values are bundled into the app and must never contain secrets.
- Real values go in `.env.local` or in shell or CI variables, all git-ignored.
- Environments: **development** (local, `expo start`), **staging** and **production** (future, selected by `EXPO_PUBLIC_SERVE_ENV` and the matching backend values). SDK 58 sets `NODE_ENV` to `development` or `production` only, so a third environment must come from variables, not from a `.env.staging` file. The mechanism is documented now and implemented when the first backend setting exists.
- No backend or Keycloak URL appears anywhere in the repository.

## 8. Development Commands

Root `package.json` scripts:

| Script             | Command                                                                                 | Mutates files              |
| ------------------ | --------------------------------------------------------------------------------------- | -------------------------- |
| `dev:serve`        | `npm run start -w @serve/app-serve`                                                     | no                         |
| `android:serve`    | `npm run android -w @serve/app-serve`                                                   | no                         |
| `ios:serve`        | `npm run ios -w @serve/app-serve`                                                       | no                         |
| `lint`             | `eslint .`                                                                              | no                         |
| `format`           | `prettier --write .`                                                                    | yes                        |
| `format:check`     | `prettier --check .`                                                                    | no                         |
| `typecheck`        | `npm run typecheck --workspaces --if-present`                                           | no                         |
| `check:boundaries` | `node tools/boundaries/check.mjs && node tools/boundaries/verify-fixtures.mjs`          | no                         |
| `bundle:serve`     | `npm run bundle:android -w @serve/app-serve`                                            | writes git-ignored `dist/` |
| `doctor:serve`     | `node tools/run-expo-doctor.mjs apps/serve`                                             | no                         |
| `validate`         | `npm run lint && npm run format:check && npm run typecheck && npm run check:boundaries` | no                         |

- `bundle:serve` is not part of `validate`. It is slower and is run in CI and on demand. It is an extra script beyond the brief's list.
- All scripts use local binaries through npm. `&&` works in npm's script shell on Windows, macOS and Linux. The helpers are Node scripts, not bash.
- Local development build (no paid service): `npm exec -w @serve/app-serve -- expo run:android`. It needs the Android SDK and JDK, and generates a git-ignored `android/` folder. `expo run:ios` needs macOS and Xcode.

Platform notes that go into `docs/development.md`:

- Android works on Windows, macOS and Linux: Android Studio, SDK platform and build-tools, the JDK version that the Expo SDK 58 docs name (confirmed at implementation), `ANDROID_HOME`, and `adb` on `PATH`.
- iOS simulators and native builds need macOS and a current Xcode. SDK 58 targets iOS 27.
- Physical Android device: enable Developer options and USB debugging, connect, accept the RSA prompt, check `adb devices`, then run the Expo command. Wi-Fi works with the dev server on the same network. Windows firewall or VPN problems are covered in troubleshooting.
- Expo Go versus development builds: see section 11.

## 9. CI Workflow Design

`.github/workflows/ci.yml`:

- **Triggers:** `pull_request` and `push` to the default branch.
- **Permissions:** `contents: read` only. No secrets are used.
- **Concurrency:** one run per ref, cancelling superseded runs.
- **Environment:** `EXPO_NO_TELEMETRY=1`. `CI` is set by GitHub.

| Job                | Runner           | Steps                                                                                                                                                                                                                                     |
| ------------------ | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `quality`          | `ubuntu-latest`  | checkout, `setup-node` with `node-version-file: .nvmrc` and npm cache, `npm ci`, `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run check:boundaries`, `npm run doctor:serve`, `npm run bundle:serve` (both mandatory) |
| `validate-windows` | `windows-latest` | checkout, `setup-node`, `npm ci`, `npm run validate`                                                                                                                                                                                      |

- The Windows job protects the cross-platform promise (paths, line endings, scripts). It runs only the fast non-mutating checks.
- `bundle:serve` runs `expo export --platform android`. It produces a Hermes JavaScript bundle without signing, a native build or any service. If it fails, the job fails.
- `expo-doctor` is a pinned root devDependency (`1.21.9` is the current `latest` on npm, to be confirmed as the build matching SDK 58). Its version is recorded in the lockfile so CI is reproducible. Incompatibilities and invalid configuration fail the build. A small wrapper, `tools/run-expo-doctor.mjs`, retries at most twice, only when the output matches a known network-failure pattern (for example `ENOTFOUND`, `ETIMEDOUT`, `ECONNRESET`, `fetch failed`). Any other failure exits at once. The patterns are confirmed against real output during implementation. It is exposed as `npm run doctor:serve`.
- Action versions: verified at implementation and pinned (full commit SHA with a version comment) for third-party actions.
- Anything that fails fails the job. Branch protection that requires these jobs is a repository setting, which the maintainers configure.

### 9.1 Application independence and affected validation (Requirement 18)

| Change                                                                                 | Applications validated        |
| -------------------------------------------------------------------------------------- | ----------------------------- |
| Only files under `apps/serve/**`                                                       | SERVE                         |
| Only files under `apps/serve-hub/**` (future)                                          | Hub                           |
| Any file under `packages/**`                                                           | All applications              |
| Root config, `tools/**`, `tsconfig.base.json`, `eslint.config.js`, lockfile, workflows | All applications              |
| `docs/**`, `*.md`, `.kiro/**` only                                                     | None (quality jobs still run) |

- **Now:** one app exists, so its bundle check always runs. The repository-wide `quality` job always runs because it is cheap.
- **When the Hub arrives:** a `changes` job computes the affected set with `git diff --name-only` and a small script that applies the table above. Each app has its own job (`bundle-serve`, `bundle-hub`) with `if: needs.changes.outputs.<app> == 'true'`. A volunteer-only change then never builds the Hub. No change to the SERVE job is needed.
- **Versions:** each app's `app.json` version is bumped on its own.
- **Releases:** per-app tags (`serve/v0.1.0`, `serve-hub/v0.1.0`) and per-app release workflows (`release-serve.yml`, later `release-serve-hub.yml`), each with its own build configuration and credentials. These workflows are not part of this milestone.
- **Shared packages** are private and never published. They ship inside the apps that use them, and a change to one triggers validation of every app (table above). Each app still decides when to release.

## 10. Testing and Validation Strategy

No unit-test framework is added. The foundation has no business logic to test, and the brief says not to add tests unless needed to demonstrate boundaries.

| Layer                    | Mechanism                                                | Runs in                |
| ------------------------ | -------------------------------------------------------- | ---------------------- |
| Style                    | Prettier                                                 | `format:check`, CI     |
| Static analysis          | ESLint with `eslint-config-expo` and import restrictions | `lint`, CI             |
| Types                    | `tsc --noEmit`, strict                                   | `typecheck`, CI        |
| Architecture             | Boundary checker on the real repo                        | `check:boundaries`, CI |
| Architecture (self-test) | Fixture verification (positive and negative)             | `check:boundaries`, CI |
| Dependency compatibility | `expo-doctor`                                            | CI, and by hand        |
| Bundle health            | `expo export --platform android`                         | CI, `bundle:serve`     |
| Runtime on device        | Manual: Android device and emulator                      | Manual                 |

Mapping to acceptance criteria:

| Criterion                                 | Evidence                                                                                               |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Install from root                         | `npm ci` in CI. `npm install` locally.                                                                 |
| App starts                                | `npm run dev:serve` starts Metro. Bundle smoke proves it bundles. Manual device run proves it renders. |
| Screen renders                            | Manual only. It is reported as pending unless actually performed.                                      |
| Strict TypeScript, lint, format           | `validate`                                                                                             |
| Boundary checks pass, violations rejected | `check:boundaries` plus fixture results                                                                |
| CI configured                             | `ci.yml` exists. It is reported as "not run" until it has run on GitHub.                               |

Manual validation checklist (goes into `docs/development.md`):

1. Android emulator: the three lines display, nothing sits under the status bar or navigation bar.
2. Physical Android device: same check over USB or Wi-Fi.
3. iOS simulator (macOS only): same check.
4. Deliberately add a bad import (for example from `apps/serve-hub`) and confirm `npm run lint` and `npm run check:boundaries` fail. Then revert it.

## 11. Expo Go and Development Builds

| Approach                | Use when                                         | Requirements                                                                                         | Limits                                                                  |
| ----------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Expo Go                 | First run and UI work with Expo SDK modules only | Phone with Expo Go supporting **SDK 58**, same network                                               | Only SDK modules bundled in Expo Go. Not a production-like environment. |
| Local development build | Native modules arrive, or Expo Go lacks SDK 58   | Android SDK and JDK (Android, any OS) or macOS and Xcode (iOS), `expo run:android` or `expo run:ios` | Slower first build. Generated native folders are git-ignored.           |
| EAS Build               | Optional, later                                  | An Expo account                                                                                      | Not required and not configured here.                                   |

- Per the Expo SDK 58 changelog, Expo Go for SDK 58 reached the stores a few weeks after the 16 Oct release. **Implementation task:** confirm the current state against the Expo Go page and the stores, and then choose the default run path in the README. The documented fallback is a local development build, which needs no paid service.
- The README keeps the first-run path to three commands: `npm install`, `npm run dev:serve`, and scan the QR code (or press `a`). The development-build path sits in `docs/development.md`.

## 12. Documentation and Steering Design

| File                       | Notes                                                                                                                                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `README.md`                | Everything in Requirement 15.1. Short. Links to `docs/`.                                                                                                                                                            |
| `CONTRIBUTING.md`          | Everything in Requirement 15.2. Branch names `feat/…`, `fix/…`, `docs/…`, `chore/…`. Commits follow Conventional Commits with scopes `serve`, `hub`, `packages`, `repo`. PR checklist includes `npm run validate`.  |
| `docs/architecture.md`     | Everything in Requirement 15.3, with a Mermaid diagram showing apps, shared packages with the matrix edges, and the SERVE backend and Keycloak outside the repo.                                                    |
| `docs/development.md`      | Everything in Requirement 15.4, including the manual checklist above.                                                                                                                                               |
| Package READMEs            | Future responsibilities from the brief, an "Not implemented" notice, allowed dependencies from the matrix, and the injected-interface principle where it applies. `theme` states that no brand palette is invented. |
| `apps/serve-hub/README.md` | Future scope only (Register, Onboard, Raise, Select, Fulfil), independence rules, and "not started".                                                                                                                |

Steering files (`.kiro/steering/`, front matter `inclusion: always`):

- `product.md`: ecosystem, the two apps, current phase described in general terms ("foundation phase, features are added through approved specs"), community model.
- `tech.md`: stack and versions policy (SDK-matched, no independent React Native upgrades), dependency rules (justify every dependency, use `expo install` for Expo-managed ones), backend principles (mobile apps are presentation layers, backend is authoritative, no hardcoded URLs), security (no secrets, `EXPO_PUBLIC_*` are public), validation expectations (`npm run validate`).
- `structure.md`: layout, app isolation, package responsibilities, the matrix and its principles, feature-based app organisation (`src/features/<feature>/…` owns its screens, components, hooks and services; `src/components` and `src/hooks` are app-wide only), and how boundaries are enforced.
- **Content rule from the requirements (16.6):** these files are enduring. They do not list milestone-specific exclusions and do not treat future features as forbidden.

## 13. Risks and Open Items

| Risk                                                                                                                | Impact                                  | Mitigation                                                                                               |
| ------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `eslint-config-expo@58.0.4` or `typescript-eslint` may not support TypeScript 6.0.3 or ESLint 9.39 without warnings | Lint setup friction                     | Install first, then fix. If incompatible, step back within the versions the SDK supports and record why. |
| Expo Router peers (gesture-handler, reanimated) may be required                                                     | Extra dependencies                      | Decide from `expo-doctor` output. Add only if required.                                                  |
| Expo Go for SDK 58 may be unavailable on a store                                                                    | First-run path differs                  | Documented fallback to a local development build.                                                        |
| `expo-doctor` is network-dependent                                                                                  | Flaky CI                                | Pinned version, and a limited retry for confirmed network errors only. It is never made non-blocking.    |
| Boundary checker resolves imports with the TypeScript module resolver                                               | Edge cases such as `exports` conditions | Fixtures cover the supported cases. Unsupported syntax fails loudly rather than passing silently.        |
| Metro picks up unwanted files in a monorepo                                                                         | Slow bundling                           | Fixtures are not imported. If needed, narrow with Expo's supported config, and document.                 |
| Matrix too strict later                                                                                             | Workarounds                             | Matrix edits are a reviewed PR (Requirement 8.8), and the principles favour injected interfaces.         |

No concerns block implementation. Decisions needed from you are listed in the review message.
