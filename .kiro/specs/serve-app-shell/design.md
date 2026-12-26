# Design: SERVE Visual Foundation and Application Shell

Related: [requirements.md](./requirements.md), [tasks.md](./tasks.md), [foundation design](../monorepo-foundation/design.md).

## 1. Decisions and deviations

| #   | Decision                                                                                                                  | Reason                                                                                                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Sign Up and Sign In open "not yet integrated" entry screens. The prototype's mobile-number and OTP screens are not built. | The prototype's OTP flow is a simulation. Production sign-in is Keycloak (issue #7). Building it would be fake authentication, which is excluded. |
| D2  | The prototype's "WhatsApp campaign" scenarios are ignored.                                                                | The brief requires a channel-independent welcome experience.                                                                                      |
| D3  | Authenticated layout is reviewable only through a `__DEV__` plus environment-flag preview.                                | Lets reviewers see the tabs without any fake sign-in. Cannot exist in production.                                                                 |
| D4  | Prototype fonts (Arial) become the platform system font.                                                                  | No brand font file was provided. Arial is not available on Android.                                                                               |
| D5  | Icons come from Ionicons (`@expo/vector-icons`). The prototype uses text glyphs.                                          | Glyph rendering differs by device and is not accessible. The prototype glyphs are placeholders.                                                   |
| D6  | Spacing is normalised to a 4-point scale. Odd values (5, 7, 9, 13) map to the nearest step.                               | Consistent tokens. Visual difference is at most 1 point.                                                                                          |
| D7  | The error/attention state uses the prototype's attention colours (`#fff2e2` on `#874200`).                                | The prototype defines no error or destructive colour. None is invented. Reported as a missing reference.                                          |
| D8  | Sample opportunities use "Example ..." organisation names, not real ones.                                                 | The data is not real, so it must not suggest real organisations.                                                                                  |
| D9  | The tab "Deliver" opens a screen titled "My Volunteering". Profile is a header action and under More.                     | Matches the prototype. Issue #4's list of destinations is a summary, the prototype is the reference.                                              |
| D10 | The logo path data is simplified losslessly within 0.03 units (viewBox 740 by 1064).                                      | The traced SVG is 274 KB. Removing collinear points keeps the artwork and cuts bundle size. The source SVG stays in `docs/design`.                |
| D11 | Welcome action reads "Explore opportunities", as in the prototype.                                                        | The issue names it "Explore Opportunities". The prototype wording is used.                                                                        |
| D12 | `npm run test` is added to `validate` and CI.                                                                             | Tests are only useful if enforced.                                                                                                                |

None of these changes the approved architecture.

## 2. Packages

```text
packages/theme   @serve/theme   no @serve dependencies. exports: theme, colors, typography, spacing, radii, borderWidths, elevation, layout
packages/ui      @serve/ui      depends on @serve/theme. peers: react, react-native, react-native-safe-area-context, react-native-svg
```

Both use `"main": "src/index.ts"` (TypeScript source, consumed by Metro). Imports from the app use the package name only. Both have `typecheck` and `test` scripts and a `tsconfig.json`.

## 3. Tokens (summary)

Full values and sources are in `docs/design/README.md`.

- `colors.brand`: blue `#084783`, orange `#ed7900`, amber `#ffa500`, brown `#874200` (logo palette).
- `colors` semantic groups: `text`, `surface`, `border`, `action`, `status`, `overlay`.
- `typography.variants`: `title` 23/bold, `heading` 15/bold, `body` 14/21, `caption` 12/18, `label` 12/bold, `overline` 12/bold uppercase, `button` 14/bold, `tab` 10.
- `spacing`: 0, 4, 8, 12, 16, 24, 32. `radii`: sm 6, md 9, lg 13, xl 16, full 999. `layout`: touch target 48, screen padding 16, header height 54, logo heights 44 and 112.

## 4. UI components

All take `testID` and accessibility props. Pressable components use `Pressable` with a pressed style and `hitSlop` where the visual size is below 48.

| Component          | Notes                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| `Text`             | `variant`, `color`. Title and heading default to the header role. `maxFontSizeMultiplier` 2.                 |
| `Button`           | `variant` primary, secondary, text. `loading`, `disabled`, `fullWidth`. Exposes `disabled` and `busy` state. |
| `TextField`        | Label, helper and error text. Error shown as text with a marker, not colour alone.                           |
| `Card`             | `variant` default or brand. With `onPress` it becomes a button.                                              |
| `Badge`            | Text label with a tone: neutral, brand, attention, success.                                                  |
| `Screen`           | Safe-area aware container. Optional scroll, keyboard avoiding, padding and `edges`.                          |
| `Divider`          | Hairline, hidden from screen readers.                                                                        |
| `LoadingIndicator` | Spinner with a spoken label.                                                                                 |
| `EmptyState`       | Title, description, optional action.                                                                         |
| `ErrorState`       | Alert role, title, description, optional retry.                                                              |
| `IconButton`       | Requires `accessibilityLabel`. Icon passed as children. 48-point target.                                     |
| `Logo`             | Vector logo through `react-native-svg`. Label "SERVE".                                                       |

## 5. App structure

```text
apps/serve/src/
  app/
    _layout.tsx                 root Stack, status bar
    +not-found.tsx
    (public)/_layout.tsx        Stack with the app header
    (public)/index.tsx          Welcome   /
    (public)/explore/index.tsx  Guest list   /explore
    (public)/explore/[id].tsx   Guest detail   /explore/:id
    (auth)/_layout.tsx
    (auth)/sign-in.tsx, sign-up.tsx
    (app)/_layout.tsx           authentication gate, signed-in header, dev banner
    (app)/(tabs)/_layout.tsx    tabs: home, discover, sessions, deliver, more
    (app)/profile.tsx, notifications.tsx, assistant.tsx, coming-soon/[feature].tsx
  features/
    welcome/  auth/  explore/  shell/
  dev-fixtures/sample-opportunities.ts      sample data (never shown without a notice)
  components/                               app-wide: AppHeader, BackButton, PlaceholderScreen, SampleDataNotice
  config/                                   devPreview.ts
```

Route files stay thin and re-export or render a feature screen.

## 6. Authentication boundary

`features/auth/session.ts` exposes `useSession()` returning `{ status: 'signed-out' }` today, or `{ status: 'dev-preview' }` when `isDevPreviewEnabled()` is true. `isDevPreviewEnabled()` is `__DEV__ && process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW === 'true'`. The `(app)` layout allows `signed-in` and `dev-preview` and redirects everything else to `/`. Issue #7 replaces `useSession` with a Keycloak-backed provider. The preview stays separate, development-only, and shows a banner.

## 7. Testing

Jest with `jest-expo` and React Native Testing Library, run per workspace (`packages/theme`, `packages/ui`, `apps/serve`). Router behaviour is tested with `expo-router/testing-library` against the real route files. Tests import from `@jest/globals`.

## 8. Risks

| Risk                                                       | Mitigation                                                                                     |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| New packages hit boundary or ESLint rules.                 | Run `check:boundaries` and lint early. Add fixtures only if a real gap appears.                |
| `react-native-svg` or vector icons are missing in Expo Go. | Both are included in Expo Go for SDK 58 (Expo-managed versions). Verify through `expo-doctor`. |
| Jest and Metro resolve workspace TypeScript source.        | Packages are symlinked and transformed. Verified by the first tests.                           |
| Ionicons font load flicker.                                | Acceptable for this milestone. Not blocking.                                                   |
