# Contributing to SERVE Mobile

Thank you for helping. This guide keeps contributing simple while protecting the architecture.

## Getting started

1. Install Node.js 24.3 or newer 24.x (`nvm use` reads `.nvmrc`) and npm 11 or newer.
2. Fork the repository, clone your fork and run `npm install` from the repository root. Do not use `--force` or `--legacy-peer-deps`. If an install fails, fix the version conflict instead.
3. Run the app with `npm run dev:serve` and scan the QR code with Expo Go. Platform notes are in [docs/development.md](docs/development.md).
4. Run `npm run validate` to confirm a clean starting point.

## Choosing work

- Pick an open GitHub issue. If the maintainers use labels such as `good first issue` or `help wanted`, start there.
- Comment on the issue to say you are working on it, so effort is not duplicated.
- For a new feature or a change to the architecture, ask in the issue first. Larger work is agreed as a spec (requirements, design, tasks) before code is written.
- Business rules (identity, roles, eligibility, workflow decisions) belong in the SERVE backend, not in these apps. If an issue seems to need them in the app, raise it in the issue.

## Branches and commits

Branch from `main`, using a short descriptive name with a type prefix:

`feat/<topic>`, `fix/<topic>`, `docs/<topic>`, `chore/<topic>`

Write commits in [Conventional Commits](https://www.conventionalcommits.org) style, with one of these scopes where it helps: `serve`, `hub`, `packages`, `repo`.

```text
feat(serve): add volunteer welcome screen
fix(packages): handle empty list in formatter
docs(repo): explain boundary rules
```

## Pull requests

1. Keep a pull request focused on one change.
2. Run `npm run validate` before pushing. Run `npm run bundle:serve` and `npm run doctor:serve` if you changed the app, its dependencies or its configuration.
3. Fill in the description: what changed, why, how you tested it, and which issue it closes. Add screenshots for visible changes, and say which device or simulator you tested on.
4. Do not include secrets, `.env` files, generated `android/` or `ios/` folders, or `dist/`.
5. Wait for CI to pass. A failing check blocks the merge.

## Review expectations

- A maintainer reviews every pull request. Expect questions and requested changes. They are about the code, not about you.
- Reviewers check correctness, readability, tests where logic exists, accessibility of visible changes, and the architecture rules below.
- Screens use the shared design system. See [docs/design-system.md](docs/design-system.md). Visual changes follow the approved prototype in [docs/design/](docs/design/README.md).
- Respond to comments with a change or a reason. Mark threads resolved only when addressed.
- Small, focused pull requests are reviewed faster.

## Required checks

| Check                  | When                                                                 |
| ---------------------- | -------------------------------------------------------------------- |
| `npm run validate`     | Always. It runs lint, format check, type check, boundaries and tests |
| `npm run bundle:serve` | Changes to `apps/serve`, dependencies or Expo configuration          |
| `npm run doctor:serve` | Changes to dependencies or Expo configuration                        |

`npm run format` fixes formatting. CI runs the same checks on Ubuntu, and `npm run validate` on Windows.

## Architectural boundary rules

The full rules are in [docs/architecture.md](docs/architecture.md). In short:

- `apps/serve` and `apps/serve-hub` must never import from each other.
- Shared packages (`packages/*`) must never import from an application.
- Import a shared package only by its exact name (`@serve/ui`), never by a deep path (`@serve/ui/src/Button`) or a relative path into another workspace.
- Shared packages may depend on each other only as the matrix in [`tools/boundaries/boundaries.config.json`](tools/boundaries/boundaries.config.json) allows.
- Shared packages stay generic. They must not contain volunteer-specific or agency-specific workflows. Persona workflows, screens and feature modules stay in the application that owns them (`apps/serve` or `apps/serve-hub`).
- Declare every workspace dependency in the importing package's `package.json`.
- Computed `import(x)` and `require(x)` calls, and `require.context()`, are rejected because they cannot be checked.

`npm run check:boundaries` enforces these rules. Changing the matrix needs its own reviewed pull request that explains why. Prefer an injected interface to a new dependency edge.

## Adding dependencies

- Add a dependency only when it is needed. Say why in the pull request.
- Install from the workspace that uses it, for example `npm install <pkg> -w @serve/app-serve`.
- Install Expo-managed native packages with `npx expo install <pkg>` from `apps/serve`, so versions match SDK 58.
- Do not upgrade `react-native`, `react` or Expo packages on their own. Use `npx expo install --check` and `npx expo install --fix`.
- Commit the updated `package-lock.json`. There is one lockfile, at the root.
- Native modules may need a development build. Say so in the pull request.
- Never put secrets in `EXPO_PUBLIC_*` variables. They are bundled into the app and are public.

## Adding a shared package

Shared code is added only when at least two applications need it, or one clearly will. Otherwise keep it in the application.

1. Open an issue or spec that names the package and its responsibility.
2. Use one of the placeholder folders in `packages/` (`auth`, `api-client`, `types`, `utils`), or propose a new one with a matrix change. `theme` and `ui` are already active.
3. Add `package.json` (`@serve/<name>`, `private: true`, a single entry point) and the code under `src/`, and declare the dependencies the matrix allows.
4. The `packages/*` workspace glob picks the package up automatically. Declare it as a dependency in each consumer's `package.json` (for example `"@serve/ui": "*"`), then run `npm install`.
5. Run `npm run validate`. Update the package README and, if the matrix changed, `docs/architecture.md`.

## Licence

By contributing you agree that your work is released under the [MIT Licence](LICENSE).
