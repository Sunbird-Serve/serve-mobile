# @serve/theme

SERVE design tokens, shared by SERVE applications and `@serve/ui`.

## What it contains

| Export                  | Contents                                                                           |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `palette`               | Brand and neutral colour primitives. Components should not use these directly.     |
| `colors`                | Semantic colours: `brand`, `text`, `surface`, `border`, `action`, `status`.        |
| `typography`            | Font sizes, weights, text variants and the maximum font scale.                     |
| `spacing`               | 4-point spacing scale.                                                             |
| `radii`, `borderWidths` | Corner radii and border widths.                                                    |
| `elevation`             | Flat by default, `raised` for floating elements.                                   |
| `layout`, `states`      | Touch target, screen padding, header and logo sizes, pressed and disabled opacity. |
| `theme`                 | All of the above in one object.                                                    |

Values come from the official SERVE logo and the approved prototype v0.2. Sources and deviations are listed in [`docs/design/README.md`](../../docs/design/README.md). No colours have been invented. The two adjusted values (muted text and text field outline) were changed only to meet WCAG AA.

```ts
import { theme } from '@serve/theme';

const style = { color: theme.colors.text.secondary, padding: theme.spacing.lg };
```

Tokens are plain typed constants. There is no provider and no global state.

## Allowed dependencies

`@serve/types` only (not currently used). It must never import an application or any other `@serve` package. Rules are enforced by `npm run check:boundaries` using [`tools/boundaries/boundaries.config.json`](../../tools/boundaries/boundaries.config.json). Import it by its exact name only.

It contains no volunteer-specific or agency-specific workflows.

## Tests

`npm run test -w @serve/theme` checks the token contract and the WCAG AA contrast of every text and background pair.
