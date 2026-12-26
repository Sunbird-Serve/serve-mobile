# Requirements Document: SERVE Mobile Monorepo Foundation

## Introduction

SERVE is an open-source digital volunteering platform. This feature sets up the `serve-mobile` repository as an npm-workspaces monorepo and scaffolds the SERVE volunteer app (`apps/serve`) with Expo, React Native and TypeScript. It also establishes shared conventions: tooling, architectural boundary enforcement, CI, documentation and Kiro steering files.

The SERVE Hub app, the shared packages and all business functionality are out of scope. They are documented as placeholders only.

Architecture reference: https://serve.sunbird.org/explore/architecture/serve-app-architecture

## Findings From Pre-Implementation Review

These findings were verified on 16 December 2026 and are inputs to the requirements below.

| Topic                  | Finding                                                                                                                                                                                                                                                                                                  | Source                                                                            |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Existing repo          | Contains only `README.md` (two lines), `LICENSE` (MIT) and a generic Node `.gitignore`. It already ignores `.env` and `.env.*` but keeps `.env.example`.                                                                                                                                                 | Local inspection                                                                  |
| Expo SDK               | SDK 58 is confirmed stable. The changelog dates it 16 Oct 2026, and the npm `latest` tag for `expo` is 58.1.3. The `next` tag (59.0.2) and `canary` tag are prereleases and are not used. SDK 58 ships React Native 0.88.2 and React 19.3.0.                                                             | https://expo.dev/changelog/sdk-58, `npm view expo dist-tags`                      |
| Node.js                | SDK 58 tooling requires Node 22.13 or newer on the 22 line, 24.3 or newer on the 24 line, or Node 26 and later. Odd-numbered releases are not supported.                                                                                                                                                 | https://expo.dev/changelog/sdk-58                                                 |
| TypeScript             | SDK 58 recommends TypeScript 6.0.x. TypeScript 7.0 reportedly breaks typescript-eslint. React Native 0.87 and later make the Strict TypeScript API the default, so deep imports from `react-native/Libraries/*` are type errors.                                                                         | https://github.com/vercel/turborepo/pull/14884, https://expo.dev/changelog/sdk-58 |
| ESLint                 | `eslint-config-expo@58` pins a specific `typescript-eslint` version. The ESLint config must follow `eslint-config-expo`.                                                                                                                                                                                 | https://github.com/WUnified/wunified/pull/57                                      |
| Expo Router            | Server output is now the default for `web.output`. This project targets Android and iOS only, so web is not enabled. `expo-symbols` and `@expo/ui` are optional peer dependencies.                                                                                                                       | https://expo.dev/changelog/sdk-58                                                 |
| Expo Go                | Expo Go for SDK 58 is only published to the stores some weeks after the SDK release. `create-expo-app` may still default to SDK 57 until then. The design must verify Expo Go availability for SDK 58 and fall back to development builds if it is not available.                                        | https://expo.dev/changelog/sdk-58                                                 |
| iOS 27                 | SDK 58 targets iOS 27 and the UIScene life cycle. Local iOS builds need a current Xcode on macOS.                                                                                                                                                                                                        | https://expo.dev/changelog/sdk-58                                                 |
| Architecture reference | Two apps (Serve App, Serve Hub App) on a common foundation. They share API clients, auth libraries, reusable components and a design system. Keycloak provides common identity. The apps reuse backend capabilities and must not duplicate backend business logic. Apps have independent release cycles. | Architecture page                                                                 |

The exact patch versions are selected during design using `npx expo install` and `expo-doctor`. They are not guessed here.

## Approved Decisions

The requirements were approved with these decisions. They supersede the proposals in the next section where they differ.

1. **SDK.** Use SDK 58 (confirmed stable). Do not use beta, preview, canary or experimental versions.
2. **Package placeholders.** README-only. No stub packages.
3. **Boundary validation.** Fixtures cover both valid (accepted) and invalid (rejected) cases.
4. **Hub.** README only. No scaffold.
5. **Section numbering.** Nothing is missing.
6. **Expo Go and development builds.** Document both where supported. Keep the first-run path simple. Local development builds must work without mandatory paid EAS services.
7. **Identifiers.** `org.sunbird.serve.dev` for both Android and iOS, documented as non-production. Use a development-specific URL scheme.
8. **Boundary tooling.** Simplest reliable option with minimal new dependencies. It must cover relative imports, aliases, workspace references, package internals and circular dependencies.

## Concerns and Proposed Deviations (Original Proposals)

1. **SDK 59.** One secondary source mentions an SDK 59. I found no official Expo changelog for it. I propose SDK 58 and will re-check before implementation. If SDK 59 is officially stable by then, I will stop and ask.
2. **Shared packages without `package.json`.** Section 4 says to create documentation placeholders and no empty npm packages. A folder without `package.json` is not an npm workspace. So `@serve/*` consumption cannot be exercised yet, and the import rules for packages can only be tested with fixtures. I propose placeholders containing only `README.md`, with `workspaces: ["apps/*", "packages/*"]`. Each real package gets a `package.json` when it is implemented. No package is created now.
3. **Boundary demonstration without real packages.** Because the packages do not exist, "prohibited imports are rejected" is shown with fixture files that violate the rules. A test script confirms the checker reports them. The fixtures live outside normal lint and typecheck globs.
4. **Hub app has no `package.json`.** It is a README-only folder, as specified. Application isolation rules are enforced by path, so they hold when the Hub is added later.
5. **Section numbering.** The brief jumps from section 10 to section 12. I assume nothing is missing. Please say if section 11 existed.
6. **Expo Go versus development build.** The default run path depends on whether Expo Go for SDK 58 is available. I will document both paths. Physical Android validation will use whichever is available, without any paid EAS service.
7. **Identifiers.** Development-only identifiers (for example `org.sunbird.serve.dev`) are used for `android.package` and `ios.bundleIdentifier`. They are marked as placeholders pending your approval of production values.
8. **Boundary tooling choice.** ESLint's built-in `no-restricted-imports` or `eslint-plugin-boundaries` are candidates for import rules. A small Node script that checks `package.json` dependency directions and circular package dependencies is also needed. The design will compare them and prefer the option with the fewest new dependencies.

## Glossary

- **Monorepo**: the single `serve-mobile` repository containing all apps and packages.
- **Workspace**: a directory with a `package.json` registered under the root `workspaces` field.
- **SERVE App**: the volunteer application in `apps/serve`.
- **SERVE Hub App**: the agency administrator and coordinator application in `apps/serve-hub`. It is a README-only placeholder in this task.
- **Shared Package**: a library under `packages/` consumed by apps through its public entry point.
- **Public Interface**: the package entry point declared in the package's `package.json` `exports` or `main` field.
- **Boundary Check**: the automated validation of import and dependency rules.
- **Validation Suite**: `npm run validate`.

## Requirements

### Requirement 1: Monorepo workspace configuration

**User Story:** As a contributor, I want one install from the repository root to set up everything, so that I can start developing without per-package setup.

#### Acceptance Criteria

1. THE root `package.json` SHALL be marked `"private": true` and SHALL declare npm workspaces covering `apps/*` and `packages/*`.
2. WHEN `npm install` is run at the repository root, THE Monorepo SHALL install all workspace dependencies and maintain exactly one `package-lock.json` at the root.
3. THE Monorepo SHALL keep application-specific dependencies in `apps/serve/package.json`. The root `package.json` SHALL contain only repository-wide tooling.
4. THE Monorepo SHALL name internal packages under the `@serve` scope (for example `@serve/theme`) and SHALL resolve them through workspace links without npm publication.
5. THE Monorepo SHALL NOT require a globally installed Expo CLI. All Expo commands SHALL run through the locally installed `expo` package.
6. THE Monorepo SHALL NOT introduce Nx, Turborepo, Lerna or any other monorepo orchestration tool.
7. THE Monorepo SHALL use Expo's supported monorepo configuration, and SHALL add custom Metro or Babel configuration only where `expo-doctor` or the Expo monorepo guide shows it is required, with the reason documented.
8. THE SERVE App SHALL be buildable, versionable and releasable without building or releasing any other application.
9. EACH application SHALL own its `app.json` (or app config), `package.json` dependency declarations, version number, build workflow and release workflow. No application configuration SHALL live in a shared location.

### Requirement 2: Technology versions and compatibility

**User Story:** As a maintainer, I want mutually compatible, documented versions, so that installs are reproducible and upgrades are deliberate.

#### Acceptance Criteria

1. THE SERVE App SHALL use the latest stable Expo SDK verified against official Expo documentation at implementation time, expected to be SDK 58.
2. THE SERVE App SHALL use exactly the React Native, React and companion package versions that `npx expo install` selects for that SDK, and SHALL NOT upgrade React Native independently.
3. THE Monorepo SHALL enable TypeScript strict mode and SHALL use the TypeScript version recommended by the selected SDK.
4. THE Monorepo SHALL standardise development and CI on Node.js 24 LTS. `.nvmrc` SHALL name Node 24, and the root `package.json` `engines` field SHALL require `>=24.3.0 <25` (the minimum Node 24 that Expo SDK 58 tooling supports) with a matching npm range. THE documentation SHALL NOT claim support for other Node major versions unless they have been validated.
   4a. THE implementation SHALL NOT use `--force` or `--legacy-peer-deps` to install. IF a peer-dependency conflict occurs, THEN it SHALL be resolved by selecting compatible versions, and any material deviation from the versions in the design SHALL be reported.
5. THE Documentation SHALL state the required Node.js and npm versions, the selected SDK, and the rationale for each major version choice.
6. WHEN `npx expo-doctor` is run for `apps/serve`, THE SERVE App SHALL report no dependency-compatibility errors. Any accepted warnings SHALL be documented.
7. THE Monorepo SHALL avoid dependencies that are not needed for this scope (see Requirement 13).

### Requirement 3: Repository structure

**User Story:** As a contributor, I want a predictable structure that reflects the architecture, so that I know where code belongs.

#### Acceptance Criteria

1. THE Monorepo SHALL contain the directories and files listed in the structure in section 4 of the brief, including `apps/serve`, `apps/serve-hub/README.md`, `packages/{auth,api-client,theme,ui,types,utils}`, `docs/`, `.github/workflows/ci.yml` and `.kiro/steering/`.
2. THE Monorepo SHALL contain at the root: `.gitignore`, `.editorconfig`, `.prettierrc`, `.prettierignore`, `.nvmrc`, `eslint.config.js`, `tsconfig.base.json`, `package.json`, `package-lock.json`, `README.md`, `CONTRIBUTING.md` and `LICENSE`.
3. THE SERVE App SHALL contain `src/app`, `src/features`, `src/components`, `src/hooks`, `src/config`, `assets/`, `app.json`, `tsconfig.json` and `package.json`. Directories that have no code yet SHALL contain a short `README.md` explaining their purpose.
4. EACH not-yet-implemented package directory under `packages/` SHALL contain only a `README.md` that states its intended responsibilities and boundaries. It SHALL NOT contain a `package.json`, source code or stub exports.
5. THE `apps/serve-hub` directory SHALL contain only a `README.md` that describes the future scope. It SHALL NOT contain an Expo application.
6. THE existing MIT `LICENSE` SHALL be preserved unmodified.
7. THE existing `.gitignore` SHALL be extended, not replaced, to cover Expo and React Native artifacts (for example `.expo/`, `ios/`, `android/`, native build output, signing material). It SHALL keep `.env.example` tracked.

### Requirement 4: SERVE App scaffold

**User Story:** As a volunteer-app developer, I want a minimal, runnable app, so that I can build features on a clean base.

#### Acceptance Criteria

1. THE SERVE App SHALL be an Expo application using Expo Router with routes in `apps/serve/src/app`.
2. THE SERVE App SHALL have a minimal root layout and one initial screen, and SHALL contain no template sample screens, sample assets or boilerplate.
3. THE initial screen SHALL display, in this order, the text "SERVE", "Translating Intent to Impact" and "Application Foundation".
4. THE initial screen SHALL use safe-area-aware layout so that content is not obscured by notches, status bars or system navigation on Android and iOS.
5. THE SERVE App SHALL support Android and iOS. Web SHALL NOT be a supported target.
6. THE SERVE App SHALL NOT use third-party UI libraries and SHALL NOT use mock business data.
7. THE SERVE App SHALL NOT implement sign-up, sign-in, onboarding, opportunity discovery, Volunteer Discussion, nomination, session management, credential wallet or agentic AI features.
8. THE `app.json` SHALL use clearly marked development-only values for `android.package` and `ios.bundleIdentifier`, documented as placeholders pending approval. The URL scheme SHALL also be a documented placeholder.
9. THE `app.json` SHALL contain no secrets, signing keys or backend URLs.

### Requirement 5: TypeScript configuration

**User Story:** As a contributor, I want one strict TypeScript baseline, so that type safety is consistent across the repo.

#### Acceptance Criteria

1. THE Monorepo SHALL provide `tsconfig.base.json` at the root with `strict: true`.
2. THE `apps/serve/tsconfig.json` SHALL extend the shared base and SHALL include the Expo-required settings for the selected SDK.
3. WHEN `npm run typecheck` is run from the repository root, THE Monorepo SHALL type-check all workspaces that contain TypeScript and SHALL exit non-zero on any type error.
4. THE configuration SHALL comply with the React Native Strict TypeScript API. It SHALL NOT use the `react-native-legacy-deep-imports` opt-out.

### Requirement 6: Linting, formatting and editor conventions

**User Story:** As a contributor, I want automated style and static checks, so that reviews focus on substance.

#### Acceptance Criteria

1. THE Monorepo SHALL provide a root `eslint.config.js` (flat config) compatible with the selected Expo SDK, based on `eslint-config-expo`.
2. THE Monorepo SHALL provide Prettier configuration (`.prettierrc`, `.prettierignore`) and an `.editorconfig` with consistent indentation, line endings and final-newline rules.
3. WHEN `npm run lint` is run, THE Monorepo SHALL lint all workspace source files and SHALL exit non-zero on any error.
4. WHEN `npm run format:check` is run, THE Monorepo SHALL report unformatted files without modifying them and SHALL exit non-zero if any exist.
5. WHEN `npm run format` is run, THE Monorepo SHALL rewrite files into the Prettier style.
6. THE configuration SHALL give consistent results on Windows, macOS and Linux. Line endings SHALL be normalized through `.editorconfig` and a `.gitattributes` rule if needed.

### Requirement 7: Application isolation boundaries

**User Story:** As an architect, I want apps to stay independent, so that they can be released separately and persona logic never leaks across.

#### Acceptance Criteria

1. THE SERVE App SHALL NOT import from `apps/serve-hub` by relative path, path alias, package name or workspace reference.
2. THE SERVE Hub App SHALL NOT import from `apps/serve` by any of the same means. This rule SHALL be enforced by path now, before the Hub app exists.
3. THE SERVE App SHALL own its routes, screens, feature modules, configuration and persona-specific workflows. These SHALL NOT be placed in `packages/`.
4. THE SERVE App SHALL NOT declare a dependency on any other application in its `package.json`.
5. IF code in one application attempts to import another application's files, THEN THE Boundary Check SHALL report an error that names the file, the import and the violated rule.

### Requirement 8: Shared package boundaries

**User Story:** As an architect, I want shared packages to remain generic and layered, so that they can serve both apps safely.

#### Acceptance Criteria

1. THE Shared Packages SHALL NOT import from, or declare a dependency on, anything under `apps/`.
2. THE Boundary Check SHALL treat each package's declared public entry point as its only importable surface. Imports that reach into another package's internals (for example `@serve/ui/src/...` or relative paths into `packages/*/src`) SHALL be rejected.
3. THE Shared Packages SHALL NOT contain volunteer-specific or agency-specific workflows. This SHALL be stated in each package README and in `CONTRIBUTING.md`.
4. THE Monorepo SHALL define an explicit package dependency matrix in one machine-readable file used by the Boundary Check, and SHALL document it with a rationale for each allowed and each prohibited edge. Apps depend on packages, and packages depend on lower-level packages only.
5. THE Boundary Check SHALL detect circular dependencies between workspace packages and SHALL fail when one exists.
6. THE dependency matrix SHALL avoid rules that force architectural workarounds. Capabilities that cross packages SHALL be expressed through interfaces that the consuming app or a lower-level package defines, and that the app injects at composition time. For example, `@serve/api-client` SHALL obtain tokens through an injected token-provider interface and SHALL NOT import `@serve/auth`.
7. THE design SHALL document these dependency principles only. THE Monorepo SHALL NOT implement any such interface or package in this milestone.
8. THE matrix file SHALL be changed only through a reviewed pull request, and the change SHALL state the reason. The matrix is expected to evolve as packages mature.

### Requirement 9: Automated boundary enforcement and demonstration

**User Story:** As a maintainer, I want violations to fail automatically and visibly, so that the rules do not depend on reviewers noticing.

#### Acceptance Criteria

1. THE Monorepo SHALL provide `npm run check:boundaries`. It SHALL run a dependency-free checker that resolves every import (relative, alias, workspace package name, package subpath) to the file and workspace that owns it, validates `package.json` dependency declarations against the dependency matrix, and detects circular package dependencies. It SHALL then run the fixture verification described below. ESLint import restrictions SHALL provide early editor feedback through `npm run lint`.
2. WHEN a prohibited import or dependency is found, THE `check:boundaries` command SHALL exit non-zero and SHALL name the file, the import and the violated rule.
3. THE Monorepo SHALL include fixtures with both positive and negative cases. Positive cases (expected: no violations): application to shared package through the public entry point; import within an application, including relative imports and the app's own alias; shared package to an allowed lower-level package through its public entry point; import within the same package. Negative cases (expected: specific violations): application to another application by relative path, by alias and by package or workspace reference; shared package to application; deep import into package internals by subpath and by relative path; prohibited package dependency direction; circular package dependency.
   3a. THE Boundary Check SHALL recognise static imports, re-exports, type-only imports, `import type()` expressions, dynamic `import()` with a literal specifier, CommonJS `require()` with a literal specifier, TypeScript path aliases, relative imports, `package.json` dependency declarations and circular dependencies. Fixtures SHALL cover each.
   3b. IF an import or `require` uses a computed (non-literal) specifier, THEN THE Boundary Check SHALL report an `unsupported-import` violation and SHALL NOT silently skip it. Third-party computed imports in apps and packages SHALL be reported the same way until a reviewed exemption exists.
   3c. THE Boundary Check SHALL validate the dependency matrix itself and SHALL fail on unknown package names, self-dependencies, edges to or from applications, malformed entries, and cycles in the matrix.
   3d. THE custom checker SHALL remain small and maintainable. IF it becomes disproportionately complex, THEN the implementer SHALL report the concern before adding tooling.
4. WHEN the fixture verification runs, IT SHALL compare actual results with each fixture's expected result, and SHALL fail if a positive case reports a violation, a negative case reports no violation, or a negative case reports a different rule than expected.
5. THE fixtures SHALL NOT be part of the application bundle or of npm workspaces. THEY SHALL be excluded from `lint`, `typecheck` and `format:check`, and no application code SHALL import them.
6. THE Validation Suite and the CI workflow SHALL run `check:boundaries`, including fixture verification.

### Requirement 10: Backend ownership

**User Story:** As a product owner, I want the mobile apps to stay thin clients of the existing backend, so that business rules have a single source of truth.

#### Acceptance Criteria

1. THE SERVE App SHALL NOT implement identity, roles, permissions, volunteer eligibility, onboarding state, workflow transitions, recommendation and selection, nomination and assignment, session lifecycle, consent, claims or credentials logic.
2. THE Documentation and steering files SHALL state that the backend is authoritative for the items above and that the apps are presentation and interaction layers.
3. THE SERVE App SHALL NOT hardcode SERVE backend URLs or Keycloak endpoints.
4. THE Monorepo SHALL NOT invent backend API contracts, brand palettes or authentication flows in this task.

### Requirement 11: Environment configuration and security

**User Story:** As a contributor, I want clear environment conventions that cannot leak secrets, so that the public repository stays safe.

#### Acceptance Criteria

1. THE Monorepo SHALL document the intended development, staging and production environments and how each is selected.
2. THE Monorepo SHALL provide an `apps/serve/.env.example` that lists variable names with empty or placeholder values and no real endpoints. Real `.env*` files SHALL stay git-ignored.
3. THE Documentation SHALL state that `EXPO_PUBLIC_*` variables are inlined into the app bundle, are visible to anyone with the app, and must never contain secrets.
4. THE Documentation SHALL record that SDK 58 sets `NODE_ENV` from the Expo command (development or production), which affects which `.env` file loads.
5. THE repository SHALL NOT contain secrets, credentials, signing keys or authentication tokens. The `.gitignore` SHALL cover keystores, provisioning profiles and certificates.
6. THE Monorepo SHALL NOT add an environment-management dependency beyond Expo's built-in `.env` support.

### Requirement 12: Developer commands

**User Story:** As a contributor, I want the same short commands on every OS, so that onboarding is easy.

#### Acceptance Criteria

1. THE root `package.json` SHALL define these scripts: `dev:serve`, `android:serve`, `ios:serve`, `lint`, `format`, `format:check`, `typecheck`, `check:boundaries` and `validate`.
2. WHEN run from the repository root, EACH script SHALL work without changing directory, using local binaries only.
3. THE `validate` script SHALL run only non-mutating checks: lint, format check, typecheck and boundary checks including the demonstration. It SHALL exit non-zero if any step fails.
4. THE scripts SHALL work on Windows, macOS and Linux without shell-specific syntax. Any needed helper SHALL be a Node script rather than a bash script.
5. THE `dev:serve` command SHALL start the Expo development server for the SERVE App. THE `android:serve` and `ios:serve` commands SHALL launch it on Android and iOS respectively.
6. THE Documentation SHALL note that `ios:serve` for local builds or simulators requires macOS.

### Requirement 13: Dependency minimalism and out-of-scope guard

**User Story:** As a maintainer, I want a lean foundation, so that later work is not constrained by unnecessary choices.

#### Acceptance Criteria

1. THE Monorepo SHALL NOT include Keycloak or auth libraries, HTTP or API client libraries, state-management libraries (including Zustand and TanStack Query), push notification, voice SDK, AI SDK, or UI component libraries.
2. THE Monorepo SHALL NOT include app store release configuration or production deployment pipelines, and SHALL NOT require paid EAS services.
3. THE dependency list SHALL be limited to what Expo Router, the Expo SDK, TypeScript, ESLint, Prettier and the boundary checks need. Each non-Expo-managed dependency SHALL be justified in the design.
4. THE Monorepo SHALL NOT add automated tests unless required to demonstrate the boundary checks (Requirement 9).

### Requirement 14: Continuous integration

**User Story:** As a maintainer, I want CI to enforce the quality gate on every change, so that regressions and boundary violations are caught before merge.

#### Acceptance Criteria

1. THE repository SHALL contain `.github/workflows/ci.yml` that runs on pull requests and on pushes to the default branch.
2. THE CI workflow SHALL use the Node version from `.nvmrc` (Node 24), install with `npm ci` from the root, and cache npm dependencies.
3. THE CI workflow SHALL run lint, format check, typecheck, boundary checks (including fixture verification), `expo-doctor`, and an Android JavaScript bundling smoke check using the selected SDK's supported export command. The smoke check SHALL be mandatory and SHALL NOT need signing credentials, production builds, paid services or deployment.
   3a. THE CI workflow SHALL run a pinned `expo-doctor` version recorded in the lockfile. Dependency incompatibilities and invalid Expo configuration SHALL be blocking failures. A limited retry (at most two retries) MAY apply only when the output shows a confirmed transient network failure. All other failures SHALL fail immediately.
   3b. THE application SHALL stay compatible with future Expo development builds (no features that only work in Expo Go), without adding native integrations or their dependencies in this milestone.
4. IF any CI step fails, THEN THE CI workflow SHALL fail.
5. THE CI workflow SHALL use least-privilege `permissions` (read-only contents), SHALL NOT require repository secrets, and SHALL NOT produce store builds or deployments.
6. THE final report SHALL NOT claim the CI workflow has passed unless it has actually run on GitHub. A local run of the same commands SHALL be reported as local only.

### Requirement 15: Documentation

**User Story:** As a new contributor, I want complete documentation, so that I can set up, run and contribute without asking.

#### Acceptance Criteria

1. THE `README.md` SHALL include: SERVE Mobile overview; SERVE and SERVE Hub responsibilities; technology stack; monorepo overview; prerequisites; installation; commands to run the volunteer app; validation commands; architecture reference link; contribution information; and MIT licence information.
2. THE `CONTRIBUTING.md` SHALL include: local setup; branch naming; commit message conventions; pull request process; review expectations; validation requirements; boundary rules; guidance on adding dependencies; and guidance on adding shared packages.
3. THE `docs/architecture.md` SHALL cover: monorepo architecture; application isolation; shared package responsibilities; allowed dependency directions; backend ownership; independent build and release strategy; rationale for React Native with Expo; rationale for a monorepo; and a Mermaid architecture diagram.
4. THE `docs/development.md` SHALL cover: environment setup; Android and iOS prerequisites; running the app; physical-device testing; environment configuration conventions; troubleshooting; and validation commands.
5. THE documentation SHALL describe Android development on Windows, macOS and Linux, and SHALL state that iOS simulators and local native builds require macOS.
6. THE documentation SHALL explain Expo Go versus development builds, including which to use for SDK 58 and why.
7. THE documentation SHALL provide step-by-step physical Android device validation instructions that need no paid service: enable developer options and USB debugging, connect through `adb`, run the app, and check that the initial screen renders correctly.
8. EACH placeholder package README SHALL state the future responsibilities listed in section 7 of the brief, and SHALL state that nothing is implemented yet. `@serve/theme` SHALL state that no brand palette is invented and that tokens will come from the official SERVE brand sources.

### Requirement 16: Kiro steering documents

**User Story:** As a maintainer using AI-assisted development, I want persistent project guidance, so that generated code follows the architecture.

#### Acceptance Criteria

1. THE repository SHALL contain `.kiro/steering/product.md`, `.kiro/steering/tech.md` and `.kiro/steering/structure.md`.
2. THE `product.md` SHALL describe the SERVE ecosystem, both apps' purposes, the current scope and the community-driven model.
3. THE `tech.md` SHALL describe the approved stack, dependency conventions, backend integration principles, security requirements and testing and validation expectations.
4. THE `structure.md` SHALL describe the repository layout, application isolation, package responsibilities, allowed dependency directions, feature-based organisation of app code and how boundaries are enforced.
5. THE steering files SHALL use Kiro front matter. The default always-included mode SHALL be used for all three, since they are short and apply to every task.
6. THE steering files SHALL contain enduring content only: architectural principles, technology conventions, security requirements and development standards. THEY SHALL NOT list milestone-specific out-of-scope items, and SHALL NOT describe authentication, API integration, onboarding, notifications or other future features as forbidden. THEY SHALL state that new capabilities are added through approved specs and within the architectural boundaries. Milestone-specific restrictions SHALL live in this feature's requirements and design documents only.

### Requirement 17: Verification and reporting

**User Story:** As the approver, I want an honest, complete report, so that I know what was verified and what remains.

#### Acceptance Criteria

1. THE implementation SHALL run these locally and report real results: `npm install` (or `npm ci`), `lint`, `format:check`, `typecheck`, `check:boundaries`, the boundary demonstration and `validate`.
2. THE implementation SHALL attempt to start the Expo dev server from the root, and SHALL report the outcome of that attempt (for example Metro bundling successfully for Android).
3. THE final report SHALL include: summary of changes; final repository structure; selected versions with rationale; commands executed; validation results; boundary enforcement details; known limitations; pending manual validation steps; and local run instructions.
4. THE final report SHALL NOT claim that device testing or CI execution succeeded unless it actually happened. Physical Android validation SHALL be listed as a pending manual step.
5. THE implementation SHALL NOT commit, push, merge or open a pull request without explicit approval.

### Requirement 18: Application independence and affected-application validation

**User Story:** As a release owner, I want each app to be built and released on its own, so that a volunteer-only change never forces a Hub build.

#### Acceptance Criteria

1. THE design SHALL support independent configuration, dependency declarations, versioning, build workflows and release cycles for the SERVE App and the future SERVE Hub App.
2. THE design SHALL define how CI determines affected applications: a change limited to one application's directory affects only that application; a change to a shared package or to repository-wide configuration affects all applications.
3. THE design SHALL define a per-application tag convention for releases (for example `serve/v<version>`) and SHALL state that shared packages are private, internal, and not published.
4. THE design SHALL describe how adding the Hub App later needs no change to the SERVE App's configuration or release workflow.
5. THE affected-application mechanism SHALL be documented in this milestone. IT SHALL be implemented only to the extent needed by the single existing application.

## Milestone Scope (Out of Scope for This Milestone Only)

These restrictions apply to this milestone's implementation. They are not permanent architectural prohibitions and SHALL NOT be copied into steering files.

Keycloak authentication, backend API integration, volunteer onboarding, Volunteer Discussion, voice SDK, agentic AI, state management libraries, TanStack Query, Zustand, push notifications, consent management, claims and credentials, a production design system, the SERVE Hub application, app store release configuration, and production deployment pipelines.
