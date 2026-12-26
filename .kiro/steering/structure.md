---
inclusion: always
---

# Structure

## Repository layout

```text
apps/serve/          SERVE volunteer app (Expo, workspace @serve/app-serve)
apps/serve-hub/      SERVE Hub app (separate Expo app, added through its own spec)
packages/<name>/     Shared packages: auth, api-client, theme, ui, types, utils
tools/boundaries/    Boundary checker, dependency matrix, fixtures
docs/                architecture.md and development.md
.kiro/               specs and steering
```

A folder with a `package.json` matched by `apps/*` or `packages/*` is an npm workspace. Check the repository for which folders are currently active before assuming a package exists.

## Application isolation

- `apps/serve` and `apps/serve-hub` never import from each other, by path, alias, package name or dependency.
- Applications are the composition root. They choose shared packages and wire them together.
- Each application has its own `package.json`, `app.json`, identifiers, version and release.

## Feature-based application structure

Inside an application's `src/`:

- `app/`: Expo Router routes and layouts only. Keep route files thin.
- `features/<feature>/`: everything for one feature (screens, components, hooks, services, tests). Features do not reach into each other's internals.
- `components/` and `hooks/`: app-wide pieces used by several features.
- `config/`: app configuration read from the environment.

Code used by only one application stays in that application. Move it to a shared package only when more than one application needs it.

- Route files in `src/app/` are thin and render screens from `features/`. Signed-in routes live under the `(app)` group, which is guarded by the session gate in `(app)/_layout.tsx`. Never add a signed-in screen outside it.
- Sample data for visual review lives only in `src/dev-fixtures/`, is never presented as real, and is shown with `SampleDataNotice`.
- Screens are built from `@serve/ui` components and `@serve/theme` tokens. Do not hard-code colours or sizes. See `docs/design-system.md`.

## Shared packages

| Package             | Responsibility                                       |
| ------------------- | ---------------------------------------------------- |
| `@serve/types`      | Shared contracts. Types only                         |
| `@serve/utils`      | Generic helpers without business rules               |
| `@serve/theme`      | Design tokens from official SERVE brand sources      |
| `@serve/ui`         | Presentational components, no data or identity logic |
| `@serve/api-client` | Typed SERVE backend client, injected token provider  |
| `@serve/auth`       | Identity and session mechanics                       |

## Dependency matrix

The source of truth is `tools/boundaries/boundaries.config.json`. A package may depend only on the packages in its entry, through their exact names. Applications may use any shared package and no other application. Packages never import applications.

- `types`: none
- `utils`, `theme`: `types`
- `ui`: `types`, `utils`, `theme`
- `api-client`, `auth`: `types`, `utils`

Interfaces point down and the application wires them. If a rule blocks a real need, change the matrix in a reviewed pull request or add an interface. Do not add an exception in code.

## Boundary enforcement

- Import shared packages by exact name only. No deep imports and no relative paths into another workspace.
- Computed `import(x)` and `require(x)`, and `require.context()`, are rejected.
- ESLint `no-restricted-imports` (`eslint.config.js`) gives early feedback.
- `npm run check:boundaries` is authoritative. It checks the real repository, then runs the fixtures in `tools/boundaries/fixtures`. It is part of `npm run validate` and CI.
- See `docs/architecture.md` for details.
