---
inclusion: always
---

# Technology

## Approved stack

- React Native with Expo (SDK 58) and Expo Router. TypeScript in strict mode.
- npm workspaces on Node.js 24 (`.nvmrc`, `engines` in the root `package.json`). One lockfile at the root.
- ESLint (flat config), Prettier, and the boundary checker in `tools/boundaries`.
- GitHub Actions for CI (`.github/workflows/ci.yml`).
- No custom Metro or Babel configuration unless a documented need arises.

## Dependency management

- Add a dependency only when it is needed, and state why in the pull request.
- Install Expo-managed packages with `npx expo install` from the app workspace. Keep every package matched to the Expo SDK. Use `npx expo install --check` and `--fix`. Do not upgrade `react-native`, `react` or Expo packages independently.
- Never use `--force` or `--legacy-peer-deps`. Fix conflicts by choosing compatible versions.
- Declare workspace dependencies in `package.json`. Shared packages are private and are never published.
- Native modules may need a development build instead of Expo Go. Record that in the change.

## Backend integration principles

- The SERVE backend is authoritative. Apps present results and collect input. They do not decide eligibility, permissions or workflow outcomes.
- Never hard-code backend or Keycloak URLs. Read them from configuration.
- Do not invent API contracts. Use documented ones.
- `@serve/api-client` and `@serve/auth` stay independent. The application wires them together through an injected interface, such as a token provider.

## Security

- No secrets, tokens, signing keys or credentials in source, logs or `EXPO_PUBLIC_*` variables. Every `EXPO_PUBLIC_*` value is bundled into the app and is public.
- `.env` files are git-ignored. Only `.env.example` is committed.
- Store tokens in secure storage, never in plain storage or logs.
- Validate input at trust boundaries. Use least privilege in CI (read-only token). CI has no secrets and performs no signing or publishing.
- Pin third-party GitHub Actions to full commit SHAs.
- Review `npm audit` findings at advisory level before adding or upgrading dependencies, and record the result in `docs/security/dependency-audit.md`. Never use `npm audit fix --force` or downgrade Expo-managed packages to versions outside the SDK.

## Code quality and testing

- Strict TypeScript, no implicit `any`. Follow existing conventions and the ESLint and Prettier setup.
- Write tests for logic as it is introduced, and keep them next to the code. Use Jest (`jest-expo`) and React Native Testing Library. Prefer role and label queries, and assert accessibility state.
- The approved prototype and logo in `docs/design/` are the visual reference. Do not invent colours, fonts or branding. Record any deviation in `docs/design/README.md`.
- Interactive elements meet a 48-point touch target, expose accessible names and states, and never use colour as the only signal. Text colours meet WCAG AA.
- Keep changes small, readable and focused.
- Prefer a plain solution over a new framework.

## Validation

Before any change is complete, run `npm run validate` (lint, format check, type check, boundary checks, tests). Also run `npm run bundle:serve` and `npm run doctor:serve` for changes to the app, dependencies or Expo configuration. Report real results and do not claim a check passed unless it ran. Do not claim CI or device testing results that did not happen.
