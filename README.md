# SERVE Mobile

**Translating Intent to Impact**

SERVE Mobile is the open-source mobile ecosystem for [SERVE](https://github.com/Sunbird-Serve), connecting individuals and organisations to translate intent into impact. The mobile apps are thin clients of the existing SERVE backend. The backend owns business logic, identity and permissions.

## Applications

| Application                      | Purpose                                                                              | Status                                                                       |
| -------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| **SERVE** (`apps/serve`)         | The volunteer application.                                                           | Foundation only. It shows a placeholder screen. No features are implemented. |
| **SERVE Hub** (`apps/serve-hub`) | A separate application for SERVE Hub users, which will follow its own approved spec. | Not started. The folder holds a README only.                                 |

The two applications are independent: separate Expo projects, identifiers, versions and releases. They never import from each other.

## Technology stack

- [React Native](https://reactnative.dev) with [Expo](https://expo.dev) SDK 58 and Expo Router
- TypeScript (strict), ESLint, Prettier
- npm workspaces (npm 11, Node.js 24)
- A dependency-boundary checker in `tools/boundaries`
- GitHub Actions for CI (configured, see [docs/architecture.md](docs/architecture.md))

## Repository structure

```text
apps/
  serve/          SERVE volunteer app (the only active workspace)
  serve-hub/      SERVE Hub app (placeholder, README only)
packages/         Shared package placeholders (README only): auth, api-client, theme, ui, types, utils
tools/boundaries/ Architectural boundary checker, dependency matrix and fixtures
docs/             Architecture and development guides
.kiro/            Specs and steering for AI-assisted development
```

## Quick start

Requirements: Node.js 24.3 or newer 24.x, npm 11 or newer, and the [Expo Go](https://expo.dev/go) app (SDK 58) on a phone.

```bash
git clone https://github.com/Sunbird-Serve/serve-mobile.git
cd serve-mobile
npm install
npm run dev:serve
```

Scan the QR code with Expo Go. The phone and computer must be on the same network. On Windows, use PowerShell or Command Prompt, because the QR code did not appear in Git Bash. See [docs/development.md](docs/development.md) for Android, iOS, physical-device and troubleshooting details.

## Commands

| Command                    | Purpose                                                              |
| -------------------------- | -------------------------------------------------------------------- |
| `npm run dev:serve`        | Start the SERVE dev server for Expo Go on the local network          |
| `npm run android:serve`    | Start the dev server and open the app on Android                     |
| `npm run ios:serve`        | Start the dev server and open the app on an iOS simulator (macOS)    |
| `npm run validate`         | Lint, format check, type check and boundary checks (run before a PR) |
| `npm run lint`             | ESLint                                                               |
| `npm run format`           | Format files with Prettier                                           |
| `npm run format:check`     | Check formatting                                                     |
| `npm run typecheck`        | Strict TypeScript check                                              |
| `npm run check:boundaries` | Architectural boundary check and fixture verification                |
| `npm run doctor:serve`     | Expo Doctor for the SERVE app                                        |
| `npm run bundle:serve`     | Android JavaScript bundling smoke check                              |

## Architecture

See [docs/architecture.md](docs/architecture.md) for the dependency matrix, how boundaries are enforced, backend ownership, and the build and release strategy.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, branch and commit conventions, the pull request process and the required checks.

## Licence

Released under the [MIT Licence](LICENSE).
