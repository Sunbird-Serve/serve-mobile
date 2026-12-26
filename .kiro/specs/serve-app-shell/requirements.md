# Requirements: SERVE Visual Foundation and Application Shell

Status: **Approved for implementation.** Covers GitHub issues #3 (Design System), #4 (Application Shell and Navigation) and #5 (Welcome Screen and Guest Experience), milestone "SERVE Volunteer App — MVP v0.1".

Builds on the [Monorepo Foundation spec](../monorepo-foundation/requirements.md). Its architecture, dependency matrix, validation commands and security rules still apply and are not repeated here.

## Design references

- `docs/design/Serve-prototype-v0.2.html`: approved prototype v0.2. It is an HTML review aid. The app is built with native React Native components. The prototype is never embedded in a WebView.
- `docs/design/serve-logo-vector.svg`: the official SERVE logo (vector).
- Extracted values are recorded in `docs/design/README.md`.
- Where the prototype has no value (for example an error colour or a brand font), the gap is reported and nothing is invented.

## R1. Theme package (`@serve/theme`, issue #3)

1. `packages/theme` SHALL become an npm workspace (`@serve/theme`, private, one public entry point, no dependency on any application or other `@serve` package that the matrix does not allow).
2. It SHALL export design tokens: brand colour primitives, semantic colours, typography (sizes, weights, line heights, variants), spacing scale, radii, border widths, elevation, and layout dimensions.
3. Token values SHALL come from the prototype and the logo. Each deviation (for example normalising spacing to a 4-point scale) SHALL be listed in `docs/design/README.md`.
4. Semantic colour pairs used for text SHALL meet WCAG AA contrast (4.5:1 normal text, 3:1 large text). A test SHALL assert this.
5. Tokens SHALL be plain typed constants. No provider or global state.

## R2. UI package (`@serve/ui`, issue #3)

1. `packages/ui` SHALL become an npm workspace (`@serve/ui`) depending only on `@serve/theme` (and peer dependencies on React, React Native and Expo-managed libraries).
2. It SHALL provide: `Button` (primary, secondary, text), `Text` (typography variants), `TextField`, `Card`, `Badge`, `Screen`, `Divider`, `LoadingIndicator`, `EmptyState`, `ErrorState`, `IconButton` and the `Logo`.
3. Components SHALL read all colours, sizes and spacing from `@serve/theme` tokens, with no hard-coded values.
4. Components SHALL support disabled, pressed, loading and error states where relevant, and SHALL NOT contain volunteer-specific or other business logic.
5. Accessibility: accessible labels and roles, minimum 48-point touch targets, state exposed through accessibility state (not by colour alone), dynamic text sizing (with a bounded multiplier), and screen-reader friendly structure.
6. The official logo SHALL be rendered natively (vector). The app SHALL NOT use a WebView.

## R3. Application shell (issue #4)

1. Routes SHALL use Expo Router with three groups: `(public)`, `(auth)` and `(app)` (authenticated). Paths: `/` (welcome), `/explore`, `/explore/[id]`, `/sign-in`, `/sign-up`, `/home`, `/discover`, `/sessions`, `/deliver`, `/more`, plus placeholders for profile, notifications and assistant.
2. The authenticated tabs SHALL follow the prototype: Home, Discover, Sessions, Deliver, More. Profile, Notifications and Assistant are header actions, as in the prototype.
3. The root layout SHALL configure the status bar and safe areas. Screens SHALL use the shared `Screen` container.
4. Unknown routes SHALL show a "not found" screen with a way back, so there are no broken routes.
5. The `(app)` group SHALL be protected by an authentication gate that redirects to the welcome screen unless a session allows access. No session can currently be created. Real authentication is issue #7.
6. A development-only preview of the authenticated layout MAY exist. It SHALL require both `__DEV__` and an explicit environment flag, SHALL show a visible banner, SHALL NOT persist state, and SHALL be compiled out of production bundles.
7. The Android system back button SHALL work through Expo Router. Back navigation SHALL be available on every non-root screen.
8. Authenticated screens SHALL be placeholders. No business data or logic.

## R4. Welcome screen and guest experience (issue #5)

1. The welcome screen SHALL show the official logo, the text "Translating Intent to Impact", and the actions Sign Up, Sign In and Explore opportunities, using the prototype's hierarchy and wording.
2. Sign Up and Sign In SHALL navigate to entry screens that clearly say live sign-in is not integrated yet. They SHALL NOT collect credentials, verify codes, store anything, or simulate success.
3. Explore opportunities SHALL show a guest list and a detail screen with search, using clearly labelled sample fixtures kept in a dedicated development-fixtures folder. Every sample card and notice SHALL say that the data is sample data. The screens SHALL NOT implement nomination or eligibility logic.
4. The welcome and guest screens SHALL NOT mention WhatsApp or any channel-specific onboarding.
5. The guest experience SHALL NOT expose protected information. "Register to nominate" and "Sign in to nominate" only navigate to the entry screens.

## R5. Constraints

1. Follow the dependency matrix. `npm run check:boundaries` SHALL pass, and the checker SHALL not be weakened.
2. No SERVE Hub, API client, authentication, state-management library or other out-of-scope feature (see issues #6 to #27).
3. New dependencies SHALL be minimal and justified: `react-native-svg` (vector logo), `@expo/vector-icons` (icons), and test tooling (Jest, `jest-expo`, React Native Testing Library).
4. All fixtures and assets SHALL be tracked by Git. Validation SHALL also run from a clean snapshot of tracked files.

## R6. Testing and validation

1. Tests SHALL cover: token contracts and contrast, each shared component (including pressed, disabled, loading and accessibility properties), the welcome screen, navigation entry points, and public versus protected route separation.
2. `npm run test` SHALL run all tests, and it SHALL be part of `npm run validate` and CI.
3. `lint`, `format:check`, `typecheck`, `check:boundaries`, `validate`, `doctor:serve` and `bundle:serve` SHALL pass.
4. Physical-device or iOS verification SHALL NOT be claimed unless performed.

## R7. Documentation

Update the README, development guide, architecture guide, contributing guide, package READMEs and steering (enduring guidance only). Add a design-system guide that explains how to build a screen with the shared components, and `docs/design/README.md` with the extracted design values and deviations.
