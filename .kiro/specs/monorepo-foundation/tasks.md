# Implementation Plan: SERVE Mobile Monorepo Foundation

Status: **Approved.** Tasks 1 to 12 are done. Do not commit, push, merge or open a pull request without explicit approval.

Conventions for every task:

- Run commands from the repository root unless stated.
- Never use `--force` or `--legacy-peer-deps`. Fix conflicts by choosing compatible versions, and record any material deviation from the design versions.
- Record real command output for the final report. Do not claim device testing or CI success unless it actually happened.
- Tasks are ordered. "Depends on" lists the tasks that must be done first.

## Manual Verification Record

- **Verified by the maintainer:** the SERVE app runs and renders correctly on a **physical Android phone using Expo Go from a Windows development machine** (SDK 58). Tasks 1 to 3 are approved.
- **Not verified:** iOS (simulator or device), Android emulator, local native development builds, and GitHub Actions execution.

## Tasks

- [x] 1. Root repository scaffolding
  - Scope: add `.nvmrc` (`24`), `.editorconfig`, `.gitattributes` (LF), `.prettierrc`, `.prettierignore`, and extend `.gitignore` (Expo, `ios/`, `android/`, `.expo/`, `dist/`, signing material, keep `.env.example`). Add root `package.json` (private, `engines` `>=24.3.0 <25` and npm `>=11`, `workspaces: ["apps/*", "packages/*"]`, empty scripts for now). Create `tsconfig.base.json`. Leave `LICENSE` untouched.
  - Depends on: none
  - Requirements: 1.1, 1.6, 2.4, 3.2, 3.7, 5.1, 6.2, 6.6, 11.5
  - Acceptance:
    - `git diff LICENSE` is empty.
    - `.gitignore` still ignores `.env` and `.env.*` but not `.env.example`.
    - `node -e "require('./package.json')"` succeeds, and `private` is `true`.
  - Validate: `git status --short`, `git diff --stat -- LICENSE`

- [x] 2. SERVE Expo application scaffold
  - Scope: create `apps/serve` with `package.json` (`@serve/app-serve`, `main: expo-router/entry`, scripts `start`, `android`, `ios`, `typecheck`, `bundle:android`), `app.json` (`org.sunbird.serve.dev`, scheme `serve-dev`, `expo-router` plugin, no `web`, no icon assets), `tsconfig.json` (extends `expo/tsconfig.base` then the shared base, `@/*` alias), `.env.example`, `assets/README.md`, `src/{features,components,hooks,config}/README.md`, `src/app/_layout.tsx` and `src/app/index.tsx` (three text lines, safe-area aware, white and black only). Install Expo-managed packages with `npx expo install` from the app workspace. Add `typescript` as a root dev dependency only, and `@types/react` as an app dev dependency.
  - Depends on: 1
  - Requirements: 1.2, 1.3, 1.5, 2.1, 2.2, 2.3, 3.3, 4.1 to 4.9, 5.2, 5.4, 11.2, 18.1
  - Acceptance:
    - `npm install` from the root completes with no peer-dependency errors and no forced flags.
    - Exactly one `package-lock.json` exists, at the root.
    - Installed versions match the design (or deviations are listed with reasons). `expo`, `react-native` and `react` are the SDK 58 versions.
    - No unrelated dependencies (no auth, HTTP client, state or UI libraries).
    - Open questions from the design are resolved and recorded: whether `react-native-gesture-handler`, `react-native-reanimated` and `react-dom` are needed (add only if required, with justification).
  - Validate: `npm install`, `npm ls expo react-native react expo-router`, `npm run typecheck -w @serve/app-serve` (the root `typecheck` script arrives in task 3)
  - Result (16 Dec 2026): done. Root `overrides` pin `react` and `react-dom` to 19.3.0 to prevent a duplicate React (see design section 2.3). `react-native-gesture-handler`, `react-native-reanimated` and `react-dom` are not direct dependencies. `expo-doctor@1.21.9`: 20/20 checks passed. `expo export --platform android` succeeded.

- [x] 3. ESLint, Prettier and TypeScript tooling
  - Scope: add root dev dependencies (`eslint`, `eslint-config-expo`, `prettier`). Create `eslint.config.js` (flat config based on `eslint-config-expo/flat`, ignores for `dist`, `.expo`, `ios`, `android`, `tools/boundaries/fixtures`, plus Node globals for `tools/**/*.mjs`). Add `no-restricted-imports` boundary patterns from design section 6.6. Add root scripts `lint`, `format`, `format:check`, `typecheck`. Run `format` once so existing files conform.
  - Depends on: 2
  - Requirements: 5.3, 6.1, 6.3, 6.4, 6.5, 9.1 (ESLint layer), 12.1
  - Acceptance:
    - `npm run lint`, `npm run format:check` and `npm run typecheck` all exit 0.
    - A temporary bad import (for example `apps/serve` importing `../../serve-hub/x`) makes `npm run lint` fail. The temporary file is removed afterwards.
    - TypeScript strict mode is confirmed active (a deliberate implicit `any` fails `typecheck`, then is removed).
  - Validate: `npm run lint`, `npm run format:check`, `npm run typecheck`
  - Result (16 Dec 2026): done. All three pass. A temporary file with a Hub import, a deep import and an implicit `any` was rejected by lint (`no-restricted-imports` twice) and by `tsc` (TS7006), then removed.

- [x] 4. Boundary matrix and checker core
  - Scope: create `tools/boundaries/boundaries.config.json` (matrix from design 6.5) and `tools/boundaries/check.mjs`: matrix validation, workspace discovery, AST-based import collection (static, re-export, type-only, import type nodes, `import x = require`, literal `import()` and `require()`, computed forms reported as `unsupported-import`), resolution of relative and alias specifiers with the TypeScript resolver, deep-import and app-name detection, `package.json` dependency checks, package-level cycle detection, readable output, exit codes. Support `--root` and `--config` options. Keep it to one small file. Report before adding any tooling if it grows far beyond about 300 lines.
  - Depends on: 3
  - Requirements: 6.x of the design is the reference. Requirements: 7.1 to 7.5, 8.1, 8.2, 8.4 to 8.8, 9.1, 9.2, 9.3a to 9.3d
  - Acceptance:
    - `node tools/boundaries/check.mjs` exits 0 on the real repository.
    - Every rule id in design 6.4 is implemented.
    - Matrix errors (unknown package, self-edge, cycle, malformed file) stop the run with `invalid-matrix`.
  - Validate: `node tools/boundaries/check.mjs`
  - Result (16 Dec 2026): done. `check.mjs` is 346 lines (Prettier-formatted, above the 300-line guide, still one readable file) with no new dependencies. It passes on the real repository. A temporary Hub import and a computed `import(m)` in `apps/serve` were each reported and exit code was 1, then removed. The checker also treats a path under a missing `apps/<x>` or `packages/<x>` as that workspace, so imports of the not-yet-created Hub are rejected.

- [x] 5. Boundary fixtures and verification
  - Scope: create `tools/boundaries/fixtures/` with all cases in design 6.7 (positive: app to package entry, within app with alias, package to lower package, within package, all syntax forms; negative: app isolation by relative, alias and package name, hub to serve, package to app by path and name, deep imports by subpath and relative path, wrong direction including `api-client` to `auth`, circular, undeclared dependency, per-syntax-form violations, computed imports, invalid matrix). Each case has `expected.json`. Create `verify-fixtures.mjs` comparing exact `(rule, file)` pairs, failing on missing, extra or unexpected results. Add root script `check:boundaries` (real check, then fixtures). Add `tools/boundaries/README.md` (short: how to run, how to add a case).
  - Depends on: 4
  - Requirements: 9.3, 9.3a, 9.3b, 9.3c, 9.4, 9.5, 9.6, 8.5
  - Acceptance:
    - `npm run check:boundaries` exits 0, and reports each fixture as passed with its expected result.
    - Temporarily removing a rule or breaking a positive fixture makes `verify-fixtures` exit non-zero (try one, then revert).
    - Fixtures are not matched by npm workspaces, are skipped by ESLint, Prettier and `tsc`, and nothing imports them. `npm ls --workspaces` lists only `@serve/app-serve`.
  - Validate: `npm run check:boundaries`, `npm run lint`, `npm run format:check`, `npm ls --workspaces`
  - Result (16 Dec 2026): done. 20/20 fixtures behaved as expected when this task was done (5 accept, 15 reject). Task 12 later added two negative fixtures and one positive case (22/22: 5 accept, 17 reject). Adding a violating file to a positive fixture made `verify-fixtures` exit 1, and removing it restored exit 0. Deviation: a package cycle always contains a direction violation, so `neg-circular` expects both (design 6.7 updated).

- [x] 6. Developer commands, Expo Doctor and bundling smoke check
  - Scope: finish the root scripts: `dev:serve`, `android:serve`, `ios:serve`, `bundle:serve`, `doctor:serve`, `validate` (lint, format check, typecheck, check:boundaries). Add pinned `expo-doctor` (version matching SDK 58, confirmed from npm metadata and doctor output) as a root dev dependency. Write `tools/run-expo-doctor.mjs`: run doctor, retry at most twice only when output matches confirmed transient network patterns, otherwise exit with the doctor's code. Confirm patterns against real output where possible. Run the Android export and the Metro server start.
  - Depends on: 2, 5
  - Requirements: 1.5, 1.7, 2.6, 12.1 to 12.5, 14.3, 14.3a, 17.1, 17.2
  - Acceptance:
    - `npm run validate` exits 0.
    - `npm run bundle:serve` exits 0 and produces a git-ignored `dist/` with an Android Hermes bundle, with no signing or paid service.
    - `npm run doctor:serve` exits 0, or any warnings are documented. An incompatibility makes it fail without retrying.
    - `npm run dev:serve` starts Metro (check output, then stop it). Result is recorded. No global Expo CLI is used.
    - If no custom Metro or Babel config was needed, none exists. If one was needed, the reason is documented.
  - Validate: `npm run validate`, `npm run bundle:serve`, `npm run doctor:serve`, `npm run dev:serve` (start, observe, stop)
  - Result (16 Dec 2026): done. `validate`, `bundle:serve` and `doctor:serve` (expo-doctor 1.21.9, 20/20 checks) pass. `dev:serve` starts Metro in Expo Go mode with a QR code and a LAN address. `expo install --check` flagged `expo` 58.1.3 and `expo-router` 58.1.0, which were updated with `expo install`. On re-verification (Batch 2) Expo Doctor failed on a further SDK 58 patch set (`expo` 58.1.4 -> ~58.1.5, `expo-linking` 58.0.17 -> ~58.0.18, `expo-router` 58.1.1 -> ~58.1.2). `npx expo install --fix` updated only those three ranges in `apps/serve/package.json`, plus transitive Expo patch versions in the lockfile. Afterwards `expo-doctor` 20/20, `expo install --check` "Dependencies are up to date", `validate` and `bundle:serve` all exit 0. `dev:serve` starts Metro with `--go --lan` (non-interactive run, so no QR code was captured). No Metro or Babel config was needed.

- [x] 7. Expo Go and development build verification
  - Scope: check whether Expo Go for SDK 58 is available on the Google Play Store and App Store (official Expo sources). Check that `expo run:android` prerequisites and commands are correct for SDK 58 (JDK version, Android SDK). Decide the README's default run path. Confirm nothing in the app is Expo-Go-only (no `expo-dev-client`, no native modules added).
  - Depends on: 6
  - Requirements: 4.5, 14.3b, 15.6, 15.7, 11.x not affected
  - Acceptance:
    - Findings with sources are written into the final report and `docs/development.md` input notes.
    - If Expo Go for SDK 58 is unavailable, the development-build path is the documented default, and no paid service is required.
  - Validate: manual review of sources. No automated command.
  - Result (16 Dec 2026): done. Expo Go on a physical Android phone from Windows is verified by the maintainer. Expo lists SDK 58 as the latest Expo Go version. `docs/development.md` records the Windows findings and the local native build approach. Local native builds, iOS, an Android emulator and GitHub Actions are not verified. The exact JDK version is not pinned in the docs. They point to Expo's environment setup guide for it.

- [x] 8. Documentation: placeholders and application docs
  - Scope: write `packages/{auth,api-client,theme,ui,types,utils}/README.md` (future responsibilities, "not implemented", allowed dependencies from the matrix, injected-interface principle for `api-client` and `auth`, `theme` states no invented palette), `apps/serve-hub/README.md`, and short READMEs under `apps/serve/src/*` and `assets` if not already done in task 2. Create `apps/serve/.env.example` content and environment notes (including that `EXPO_PUBLIC_*` values are bundled and public).
  - Depends on: 5
  - Requirements: 3.4, 3.5, 11.1 to 11.4, 15.8, 8.3, 8.6
  - Acceptance:
    - No `package.json` and no source file exists under `packages/*` or `apps/serve-hub`.
    - `npm ls --workspaces` still lists only `@serve/app-serve`.
    - `npm run format:check` passes.
  - Validate: `npm run format:check`, `npm ls --workspaces`

  - Result: done. READMEs only for `apps/serve-hub` and the six `packages/*` (purpose, responsibilities, allowed dependencies from the matrix, boundaries, intended use). No `package.json` or source file was added, and `npm ls --workspaces` lists only `@serve/app-serve`.
- [x] 9. Documentation: README, CONTRIBUTING, architecture and development guides
  - Scope: write `README.md` (replace the two-line stub, keep it short), `CONTRIBUTING.md`, `docs/architecture.md` (with Mermaid diagram, dependency matrix and rationale, independence and release strategy, affected-app table), and `docs/development.md` (setup, Node 24.3+, Android on Windows, macOS and Linux, iOS on macOS only, running the app, Expo Go versus development builds, physical Android device validation steps, environment conventions, troubleshooting, validation commands, manual checklist). State the Node 24 baseline and do not claim other majors.
  - Depends on: 6, 7, 8
  - Requirements: 11.1 to 11.4, 12.6, 15.1 to 15.7, 18.2 to 18.5
  - Acceptance:
    - Every item listed in Requirements 15.1 to 15.4 is present.
    - Commands in the docs match `package.json` scripts exactly.
    - The Mermaid diagram renders (checked with a Mermaid parser or the editor preview).
    - Licence section states MIT and links `LICENSE`.
  - Validate: `npm run format:check`; manual read of commands against `package.json`

  - Result: done. `README.md`, `CONTRIBUTING.md`, `docs/architecture.md` (Mermaid diagram parsed as valid `flowchart-v2` with the `mermaid` parser in a temporary directory outside the repo; not rendered in an editor) and `docs/development.md`. Every `npm run` command in the docs exists in a `package.json`. `npm run start -w @serve/app-serve` is a workspace script. The matrix in `docs/architecture.md` matches `boundaries.config.json`.
- [x] 10. Kiro steering documents
  - Scope: write `.kiro/steering/product.md`, `tech.md` and `structure.md` with `inclusion: always` front matter. Enduring content only: no milestone-specific exclusions and no future feature listed as forbidden. Reference the matrix file and the validation command.
  - Depends on: 5
  - Requirements: 16.1 to 16.6
  - Acceptance:
    - Three files exist with valid front matter.
    - A text search for "out of scope" and "do not implement" finds nothing in `.kiro/steering/`.
    - Content is consistent with the matrix and package names in the repo.
  - Validate: `npm run format:check`, search of `.kiro/steering`

  - Result: done. `product.md`, `tech.md` and `structure.md` with `inclusion: always`. A search for "out of scope" and "do not implement" finds nothing.
- [x] 11. GitHub Actions CI
  - Scope: write `.github/workflows/ci.yml`: triggers on pull requests and pushes to the default branch, `permissions: contents: read`, concurrency, `quality` job on Ubuntu (Node from `.nvmrc`, `npm ci`, lint, format check, typecheck, `check:boundaries`, `doctor:serve`, `bundle:serve`), and `validate-windows` job (`npm ci`, `npm run validate`). Verify current action versions and pin third-party actions to full commit SHAs with version comments. Lint the YAML.
  - Depends on: 6
  - Requirements: 14.1 to 14.6, 12.4
  - Acceptance:
    - The workflow parses as valid YAML and every `run` step matches a root script that exists.
    - No secrets, no store builds, no deployment steps.
    - All checks in the Ubuntu job are blocking. There is no `continue-on-error`.
    - The workflow is reported as "configured, not executed on GitHub" unless it has run.
  - Validate: `npx --no-install prettier --check .github/workflows/ci.yml`; run `actionlint` only if available locally (not added as a dependency); run each CI command locally

  - Result: done, **configured but not executed on GitHub**. `.github/workflows/ci.yml` parses as valid YAML (`js-yaml`), and every `run` step matches a root script. `actionlint` is not installed locally and was not run. `actions/checkout` v7.0.1 (`3d3c42e5aac5ba805825da76410c181273ba90b1`) and `actions/setup-node` v7.2.0 (`8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce`) are pinned, with SHAs resolved through the GitHub API and cross-checked against the commit endpoints. Permissions are `contents: read`. There are no secrets and no `continue-on-error`.
- [x] 12. Final verification and report
  - Scope: from a clean state (`git clean` is not used; instead delete `node_modules` and reinstall), run `npm ci`, `npm run validate`, `npm run bundle:serve`, `npm run doctor:serve` and start `npm run dev:serve`. Run the negative checks again (bad import fails lint and `check:boundaries`). Confirm no secrets and no hard-coded backend URLs (`grep` for `http`, `keycloak`, `token`). Confirm the dependency list matches the design and that `LICENSE` is unchanged. Review `git status` to list the changed files. Do not stage or commit.
  - Depends on: 9, 10, 11
  - Requirements: 17.1 to 17.5, 2.6, 10.3, 11.5, 13.1 to 13.3, all acceptance criteria in the brief
  - Acceptance:
    - Final report contains: summary of changes, final structure, selected versions and deviations with rationale, commands executed, validation results, boundary enforcement details, known limitations, pending manual validation steps and local run instructions.
    - Manual steps are listed as pending, not as passed: physical Android device validation, emulator and iOS checks, and the first GitHub Actions run.
    - Nothing is committed or pushed.
  - Validate: `npm ci`, `npm run validate`, `npm run bundle:serve`, `npm run doctor:serve`, `git status --short`, `git diff --stat -- LICENSE`

  - Result (Task 12 review and follow-up): done. Clean-state check in a copy of the repository without `node_modules` (`npm ci`: 774 packages, no forced flags, `npm ls --all` exit 0) passed `lint`, `format:check`, `typecheck`, `check:boundaries`, `validate`, `doctor:serve` (20/20) and `bundle:serve`. Dev server started (`/status` returned `packager-status:running`) and was stopped. Review findings fixed: missing documentation for environments, `NODE_ENV` and persona-free shared packages and version rationale (Req 11.1, 11.4, 8.3, 2.5); checker skipped folders named `ios`, `android`, `dist` or `.expo` at any depth, and did not detect `require.resolve` or `require.context` (now fixed, with fixtures `neg-skipped-dir-names` and `neg-require-forms` and a positive `require.resolve` case, 22/22 fixtures); CRLF line endings converted to LF in six new or changed files (`LICENSE` untouched); stale status headers updated. Re-run after the fixes: all commands above exit 0 in the working repository. `npm audit` reports 3 moderate findings (`expo` > `@expo/fingerprint` > `minimatch`, tooling only, no non-breaking fix) and was left unchanged. Still pending: physical Android check of the final build, iOS, Android emulator, native development builds, and the first GitHub Actions run.

## Dependency Overview

```text
1 → 2 → 3 → 4 → 5 ─┬→ 6 → 7 ─┐
                    ├→ 8 ─────┼→ 9 ─┐
                    └→ 10     │     ├→ 12
                      6 → 11 ─┘─────┘
```

Task 8 and task 10 can run in parallel after 5. Task 11 can run after 6. Task 9 needs 6, 7 and 8. Task 12 needs 9, 10 and 11.

## Requirement Coverage Check

| Area                                | Tasks          |
| ----------------------------------- | -------------- |
| Workspace and versions (Req 1, 2)   | 1, 2, 6        |
| Structure (Req 3)                   | 1, 2, 8        |
| App scaffold (Req 4)                | 2, 7           |
| TypeScript, lint, format (Req 5, 6) | 1, 2, 3        |
| Boundaries (Req 7, 8, 9)            | 3, 4, 5, 8     |
| Backend ownership (Req 10)          | 8, 9, 10, 12   |
| Environment and security (Req 11)   | 1, 2, 8, 9, 12 |
| Commands (Req 12)                   | 3, 6           |
| Out-of-scope guard (Req 13)         | 2, 12          |
| CI (Req 14)                         | 6, 11          |
| Documentation (Req 15)              | 8, 9           |
| Steering (Req 16)                   | 10             |
| Verification and reporting (Req 17) | 6, 12          |
| Independence (Req 18)               | 2, 9           |
