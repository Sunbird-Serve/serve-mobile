# Architecture

This document separates what **exists today** from the **target architecture**. Only the items under "Current implementation" are real.

## Current implementation and target

| Area                                                  | Today                                                                                                                                                      | Target                                                    |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| SERVE volunteer app (`apps/serve`)                    | Welcome screen, guest exploration with sample data, sign-in entry screens, and the signed-in navigation shell (placeholders behind an authentication gate) | Volunteer features, added through approved specs          |
| SERVE Hub app (`apps/serve-hub`)                      | Not started (README only)                                                                                                                                  | Separate Expo application                                 |
| Shared packages (`packages/*`)                        | `@serve/theme` and `@serve/ui` implemented. `auth`, `api-client`, `types`, `utils` README only                                                             | `types`, `utils`, `theme`, `ui`, `api-client`, `auth`     |
| Authentication (Keycloak)                             | Not implemented                                                                                                                                            | `@serve/auth`, using the existing SERVE identity provider |
| SERVE backend integration                             | Not implemented                                                                                                                                            | `@serve/api-client`, once API contracts are agreed        |
| Boundary enforcement, lint, type check, CI definition | Implemented (CI configured, not yet run on GitHub)                                                                                                         | Same, extended per application                            |

## Diagram

Solid boxes exist today (`apps/serve`, `@serve/theme`, `@serve/ui`, the checker). Dashed boxes are planned and have only a README. Arrows show allowed "may depend on" directions from `tools/boundaries/boundaries.config.json`.

```mermaid
flowchart TD
  subgraph repo["serve-mobile monorepo"]
    subgraph apps["Applications (independent)"]
      serve["apps/serve<br/>SERVE volunteer app"]
      hub["apps/serve-hub<br/>SERVE Hub app (not started)"]
    end
    subgraph pkgs["Shared packages"]
      ui["@serve/ui"]
      apiclient["@serve/api-client"]
      auth["@serve/auth"]
      theme["@serve/theme"]
      utils["@serve/utils"]
      types["@serve/types"]
    end
    checker["tools/boundaries<br/>boundary checker"]
  end
  backend[("Existing SERVE backend<br/>business logic, data")]
  keycloak[("Existing Keycloak<br/>identity")]

  serve -.->|"may use"| pkgs
  hub -.->|"may use"| pkgs
  ui --> theme
  ui --> utils
  ui --> types
  theme --> types
  apiclient --> utils
  apiclient --> types
  auth --> utils
  auth --> types
  utils --> types
  checker -.->|"enforces boundaries"| apps
  serve -. "planned" .-> backend
  hub -. "planned" .-> backend
  auth -. "planned" .-> keycloak

  classDef planned stroke-dasharray: 5 5
  class hub,apiclient,auth,utils,types,backend,keycloak planned
```

The two applications never depend on each other. `@serve/api-client` and `@serve/auth` do not depend on each other. The application connects them at startup (see below).

## Monorepo architecture

One Git repository, one npm workspaces setup (`apps/*`, `packages/*`), and one lockfile at the root. Plain npm scripts are used. There is no build orchestrator, and no custom Metro or Babel configuration, because Expo configures Metro for monorepos.

The active workspaces are `apps/serve`, `packages/theme` and `packages/ui`. Folders without a `package.json` are not workspaces, so the placeholders cost nothing.

### SERVE app routes

Expo Router route groups in `apps/serve/src/app`:

| Group      | Routes                                                                                                                                | Access                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `(public)` | `/` (welcome), `/explore`, `/explore/[id]`                                                                                            | Anyone                                                                     |
| `(auth)`   | `/sign-in`, `/sign-up`                                                                                                                | Anyone. Entry screens only. Live sign-in is GitHub issue #7                |
| `(app)`    | Tabs `/home`, `/discover`, `/sessions`, `/deliver`, `/more`, and `/profile`, `/notifications`, `/assistant`, `/coming-soon/[feature]` | Behind the gate in `(app)/_layout.tsx`. Redirects to `/` without a session |

The gate reads `useSession()` from `features/auth/session.ts`. No session can be created today. A development-only preview (`__DEV__` plus `EXPO_PUBLIC_SERVE_DEV_PREVIEW=true`) shows the signed-in layout with a banner, and is removed from production bundles. GitHub issue #7 replaces `useSession` with real Keycloak sessions without changing the layouts.

## Application isolation

`apps/serve` and `apps/serve-hub` are separate Expo applications with their own `package.json`, `app.json`, identifiers, versions and release cycle. Neither may import from the other, by relative path, alias, package name or declared dependency. Applications are the composition root: they pick shared packages and wire them together.

## Shared package responsibilities

| Package             | Responsibility                                                          |
| ------------------- | ----------------------------------------------------------------------- |
| `@serve/types`      | Shared TypeScript contracts. Types only.                                |
| `@serve/utils`      | Generic helpers. No business rules.                                     |
| `@serve/theme`      | Design tokens from official SERVE brand sources. No palette exists yet. |
| `@serve/ui`         | Shared presentational components. No data or identity logic.            |
| `@serve/api-client` | Typed client for the SERVE backend, with an injected token provider.    |
| `@serve/auth`       | Identity and session mechanics against the existing identity provider.  |

None of these is implemented. Each folder's README states its intended use.

## Dependency matrix

Source of truth: [`tools/boundaries/boundaries.config.json`](../tools/boundaries/boundaries.config.json). A package may depend only on the packages listed in its row, through their exact package names.

| Package             | May depend on                                  |
| ------------------- | ---------------------------------------------- |
| `@serve/types`      | none                                           |
| `@serve/utils`      | `@serve/types`                                 |
| `@serve/theme`      | `@serve/types`                                 |
| `@serve/ui`         | `@serve/types`, `@serve/utils`, `@serve/theme` |
| `@serve/api-client` | `@serve/types`, `@serve/utils`                 |
| `@serve/auth`       | `@serve/types`, `@serve/utils`                 |
| Applications        | any shared package, but no other application   |

Principles:

- **Interfaces point down, wiring happens in the app.** `@serve/api-client` would declare a small `TokenProvider` interface and accept it in its constructor. The app builds the client with the provider from `@serve/auth`. Neither package imports the other.
- **No upward or lateral shortcuts.** If a rule blocks a real need, change the matrix in a reviewed pull request, or add an interface. Do not add exceptions in code.
- **Cycles are always errors.**
- The checker evaluates only packages that exist. A matrix row for a placeholder has no effect until the package gets a `package.json`.

## Boundary enforcement

Three layers, all part of `npm run validate` (which also runs the tests):

1. **ESLint** (`no-restricted-imports` in `eslint.config.js`) gives early feedback in the editor for deep imports and cross-application imports.
2. **Boundary checker** (`tools/boundaries/check.mjs`, run by `npm run check:boundaries`) is the authoritative check. It parses every source file and collects static imports, re-exports, type-only imports, `import type`, `import x = require()`, and literal `import()`, `require()` and `require.resolve()` calls. Relative paths and TypeScript aliases are resolved with the TypeScript resolver. It rejects application-to-application imports, package-to-application imports, deep imports, disallowed package directions, undeclared workspace dependencies and package cycles. Computed `import(x)` and `require(x)` calls, and any `require.context()` call, are rejected as `unsupported-import`. Only generated folders at a workspace root (`dist`, `.expo`, `ios`, `android`) and `node_modules` are skipped. It also validates the matrix itself.
3. **Fixtures** (`tools/boundaries/fixtures`, 22 cases) prove that valid imports pass and prohibited ones fail. `check:boundaries` exits non-zero on any violation or fixture mismatch. See [`tools/boundaries/README.md`](../tools/boundaries/README.md).

## Backend ownership

The existing SERVE backend owns business logic: identity, roles, permissions, volunteer eligibility, onboarding state, workflow transitions, recommendation and selection, nomination and assignment, session lifecycle, consent, claims and credentials. The mobile apps are presentation and interaction layers. They do not re-implement these rules, they do not hard-code backend or Keycloak URLs, and this repository does not invent API contracts. Backend and identity locations will be supplied as configuration (see [development.md](development.md#environment-configuration)).

## Independent build and release

- Each application has its own `app.json` version, identifiers and release process. Planned tags are per application (`serve/v…`, `serve-hub/v…`) with separate release workflows. None exist yet.
- Shared packages are private and never published. They ship inside the applications that use them.
- Today's CI (`.github/workflows/ci.yml`) has an Ubuntu job (lint, format, type check, boundaries, tests, Expo Doctor, Android bundle of SERVE) and a Windows job (`npm run validate`). It is configured but has **not** been run on GitHub yet. It has no secrets, signing, deployment or store publishing.

How future workflows validate only the affected applications:

| Change                                                                                 | Applications validated        |
| -------------------------------------------------------------------------------------- | ----------------------------- |
| Only `apps/serve/**`                                                                   | SERVE                         |
| Only `apps/serve-hub/**`                                                               | Hub                           |
| Any file under `packages/**`                                                           | All applications              |
| Root config, `tools/**`, `tsconfig.base.json`, `eslint.config.js`, lockfile, workflows | All applications              |
| Only `docs/**`, `*.md`, `.kiro/**`                                                     | None (quality job still runs) |

When the Hub exists, add a `changes` job that lists changed files with `git diff --name-only` and applies this table. Give each application its own job (`bundle-serve`, `bundle-hub`) with an `if:` on the job's output. The existing SERVE job does not need to change.

## Technology selection

- **React Native with Expo.** One TypeScript codebase for Android and iOS. Expo SDK 58 pins compatible versions of React Native and native modules, offers Expo Go for fast setup, supports local development builds when native code is needed, and works with no paid service.
- **Version choices.** Expo SDK 58 is the stable SDK at the time of writing, and it fixes React Native 0.88.2 and React 19.3.0. Node 24 LTS is the development and CI baseline, and SDK 58 tooling needs 24.3.0 or newer on that line. npm 11 ships with Node 24. TypeScript 6.0.x is the version SDK 58 recommends. TypeScript 7.0 is not used because it reportedly breaks typescript-eslint. React Native, React and Expo packages move together through `npx expo install`, never one at a time.
- **Expo Router.** File-based navigation that fits feature-based organisation.
- **Monorepo.** Two apps share contracts, tokens and components. One repository gives one lockfile, atomic cross-package changes, and one set of quality rules. The boundary checker keeps the apps independent despite sharing a repository.
- **npm workspaces.** Built in, no extra tool, and well supported by Expo.
- **Strict TypeScript, ESLint, Prettier.** Catch errors early and keep reviews about substance.
- **Own boundary checker.** Lint rules alone cannot see package cycles, matrix errors or computed imports. The checker reuses the `typescript` package and adds no dependency.
