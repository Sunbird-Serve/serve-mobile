# Building screens with the SERVE design system

The SERVE app is built from two shared packages:

- **`@serve/theme`**: design tokens (colours, typography, spacing, radii, borders, elevation, layout). No components.
- **`@serve/ui`**: presentational React Native components built on those tokens.

Where the values come from, and where they differ from the prototype, is recorded in [`docs/design/README.md`](design/README.md).

## Rules

- Use `@serve/ui` components first. Use plain React Native primitives only for layout (`View`, `StyleSheet`).
- Take every colour, size and spacing value from `@serve/theme`. Do not hard-code hex values or pixel sizes.
- Use semantic colours (`theme.colors.text.secondary`, `theme.colors.surface.card`) rather than brand primitives.
- Import packages by name only: `import { Button } from '@serve/ui'`. Never import their internal files.
- Shared components are presentational. Data loading, volunteer rules and screen compositions stay in `apps/serve`.
- Every new shared component needs tests, including accessibility properties.

## A new screen

1. Create the screen in `apps/serve/src/features/<feature>/`.
2. Add a thin route file in `apps/serve/src/app/` that renders it.
3. Wrap the content in `Screen`. Under a navigator header, leave out the top edge: `edges={['left', 'right', 'bottom']}`. Inside the tabs, also leave out the bottom edge, because the tab bar handles it: `edges={['left', 'right']}`. The header (`AppHeader`) owns the top inset. Anything that must appear above the logo row, such as a banner, goes into its `banner` prop, never above the navigator.

```tsx
import { Button, Card, Screen, Text } from '@serve/ui';
import { useRouter } from 'expo-router';

export function ExampleScreen() {
  const router = useRouter();
  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <Text variant="title">Discover opportunities</Text>
      <Text variant="caption" color="secondary">
        Find a cause you care about.
      </Text>
      <Card>
        <Text variant="heading">A card heading</Text>
        <Text>Body text.</Text>
      </Card>
      <Button label="Continue" onPress={() => router.push('/explore')} />
      <Button label="Not now" variant="secondary" onPress={() => router.back()} />
    </Screen>
  );
}
```

## Components

| Component          | Use for                                                   | Key props                                                                         |
| ------------------ | --------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `Screen`           | Every screen: background, safe areas, scrolling, keyboard | `scroll`, `padded`, `edges`, `keyboardAvoiding`                                   |
| `Text`             | All text                                                  | `variant` (title, heading, body, caption, label, overline), `color`               |
| `Button`           | Actions                                                   | `label`, `variant` (primary, secondary, text), `loading`, `disabled`, `fullWidth` |
| `IconButton`       | Icon-only actions                                         | `accessibilityLabel` (required), icon as children                                 |
| `TextField`        | Text input                                                | `label`, `helperText`, `error`                                                    |
| `Card`             | Grouped content. `variant="brand"` is the hero card       | `variant`, `onPress`                                                              |
| `Badge`            | A short status in words                                   | `label`, `tone` (neutral, brand, attention, success, error)                       |
| `Divider`          | A decorative separator                                    |                                                                                   |
| `LoadingIndicator` | Waiting for content                                       | `label`, `showLabel`                                                              |
| `EmptyState`       | Nothing to show yet                                       | `title`, `description`, `actionLabel`, `onAction`                                 |
| `ErrorState`       | Something failed                                          | `title`, `description`, `onRetry`                                                 |
| `Logo`             | The official SERVE logo                                   | `height`                                                                          |

In `apps/serve`, use `NavigationCard` (title, description and a right chevron) for cards that open another screen.

## Accessibility

- Buttons and icon buttons are at least 48 points tall. `IconButton` needs an `accessibilityLabel`.
- `title` and `heading` text is announced as a header.
- States are reported to screen readers (`disabled`, `busy`, `selected`) and are never shown by colour alone. Errors use the semantic error colour (`theme.colors.text.error`, `#b42318`) and also say "Error" in words. Use the attention colours for notices such as "Sample data", not for errors.
- Text follows the system font size, up to twice the default (`theme.typography.maxFontSizeMultiplier`). Check layouts at large text sizes.
- Text colour pairs meet WCAG AA (4.5:1). `packages/theme/src/theme.test.ts` enforces this. Add any new pair to that test.

## The logo

`Logo` draws the official vector logo with `react-native-svg`. To update it, replace `docs/design/serve-logo-vector.svg` and run:

```bash
npm run generate:logo -w @serve/ui
```

The script keeps the paths, colours and view box, and removes points that lie within 0.03 units of a straight line. Do not edit `logoData.ts` by hand.
