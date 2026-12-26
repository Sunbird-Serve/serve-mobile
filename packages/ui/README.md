# @serve/ui

Shared, presentational React Native components for SERVE applications, built on `@serve/theme`.

Components: `Badge`, `Button`, `Card`, `Divider`, `EmptyState`, `ErrorState`, `IconButton`, `LoadingIndicator`, `Logo`, `Screen`, `Text`, `TextField`.

How to use them to build a screen is described in [`docs/design-system.md`](../../docs/design-system.md).

```tsx
import { Button, Screen, Text } from '@serve/ui';
```

## Responsibilities

- Reusable, accessible building blocks that receive everything through props.
- No data fetching, no identity, and no persona-specific workflow. A composition used by only one application stays in that application's `src/components` or `src/features`.
- No icon library. `IconButton` takes the icon as children, so each application chooses its icons.

## Dependencies

- `@serve/theme` (allowed by the matrix, which also allows `@serve/types` and `@serve/utils`). It must not depend on `@serve/api-client`, `@serve/auth` or any application. Rules are enforced by `npm run check:boundaries`.
- Peer dependencies supplied by the application: `react`, `react-native`, `react-native-safe-area-context`, `react-native-svg` (installed with `npx expo install` so versions match the Expo SDK).

## Logo

`src/Logo/logoData.ts` is generated from `docs/design/serve-logo-vector.svg`. Regenerate it with `npm run generate:logo -w @serve/ui`. Do not edit it by hand.

## Tests

`npm run test -w @serve/ui` covers rendering, pressed, disabled and loading states, and accessibility properties.
