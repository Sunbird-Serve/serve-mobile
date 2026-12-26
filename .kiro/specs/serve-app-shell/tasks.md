# Implementation Plan: SERVE Visual Foundation and Application Shell

Status: **Approved.** Visual design approved on a physical Android device by the maintainer, subject to the corrections in task 7.
Branch: `feat/serve-app-shell`. Issues: #3, #4, #5.

- [x] 1. Design reference analysis and theme package
  - Extract values from the prototype and logo into `docs/design/README.md`. Install `react-native-svg` and `@expo/vector-icons` (`npx expo install`) and test tooling. Activate `packages/theme` (`package.json`, `tsconfig.json`, tokens, tests).
  - Requirements: R1, R5
  - Validate: `npm run typecheck`, `npm run check:boundaries`, theme tests
  - Result: done. Values extracted to `docs/design/README.md`. `@serve/theme` active (27 tests, WCAG AA contrast enforced). `react-native-svg` 15.16.0 and `@expo/vector-icons` ^15.0.2 installed with `npx expo install`.
- [x] 2. Shared UI components
  - Activate `packages/ui`. Build `Text`, `Button`, `TextField`, `Card`, `Badge`, `Screen`, `Divider`, `LoadingIndicator`, `EmptyState`, `ErrorState`, `IconButton`, `Logo` with tests.
  - Depends on: 1. Requirements: R2
  - Validate: UI tests, `npm run check:boundaries`
  - Result: done. `@serve/ui` active with 12 components (32 tests). The logo is generated from the official SVG (18,260 to 8,439 points, max deviation 0.03 units).
- [x] 3. Application shell and route structure
  - Route groups, root layout, not-found, authentication gate, development preview, tabs, header, placeholders.
  - Depends on: 2. Requirements: R3
  - Validate: `npm run typecheck`, `npm run lint`
  - Result: done. Route groups `(public)`, `(auth)`, `(app)` with a session gate, prototype tabs and header actions, not-found route, and a `__DEV__`-only preview.
- [x] 4. Welcome screen and guest experience
  - Welcome, auth entry screens, guest list and detail, sample fixtures and notices.
  - Depends on: 3. Requirements: R4
  - Validate: app tests
  - Result: done. Welcome, sign-in and sign-up entry screens (no credentials collected), guest list and detail with labelled sample fixtures.
- [x] 5. Component tests and integration checks
  - Router tests for public and protected separation, entry points and accessibility. Add `test` to `validate` and CI.
  - Depends on: 2, 3, 4. Requirements: R6
  - Validate: `npm run test`, `npm run validate`
  - Result: done. 33 app tests (router and session). `npm run test` added to `validate` and to the Ubuntu CI job. App test timeout raised to 30 s after three router tests timed out on a cold cache.
- [x] 6. Documentation and final validation
  - Update README, docs, package READMEs, steering. Run `npm ci`, all validation commands, Android bundle, and the same checks from a clean snapshot of tracked files.
  - Depends on: 1 to 5. Requirements: R6, R7
  - Validate: all commands in R6
  - Result: done. All commands pass in the working tree and in a clean snapshot of the tree that would be committed (`npm ci`, cleared Jest cache). Physical-device review by the maintainer is pending.

- [x] 7. Physical-device review corrections
  - Scope: banner overlapping the Android status bar, single top safe-area inset, larger header logo with less space around it, chevrons on More cards, scrolling above the tab bar, sample-opportunity safeguards, semantic error colour `#b42318`, tracking `.kiro/` and `docs/design/`, dependency advisory review.
  - Depends on: 6. Requirements: R1, R2, R3, R4, R5, R7
  - Result: done. The preview banner is rendered inside `AppHeader` below the status bar inset (previously above the navigator, under the status bar, with the header adding the inset again). Logo 52 high in a 60-high header (prototype 44 and 54). `NavigationCard` adds chevrons on More. Error colour added as a semantic token (6.6:1 on white). The approved prototype was restored byte-for-byte after an accidental Prettier reformat, and design files are now excluded from Prettier. Advisory review in `docs/security/dependency-audit.md`: no finding is reachable from the app bundle. One compatible fix applied (`babel-plugin-istanbul` 8.0.2). ESLint now blocks `react-native-svg/css`. Regression tests in `apps/serve/src/__tests__/device-review.test.tsx`.
