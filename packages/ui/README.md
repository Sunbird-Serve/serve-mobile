# @serve/ui

> **Not implemented.** This folder is a placeholder. It has no `package.json` and no code, so it is not an npm workspace yet. It becomes one when a reviewed change adds the first real code (see [CONTRIBUTING.md](../../CONTRIBUTING.md#adding-a-shared-package)).

## Purpose

Shared presentational components used by more than one application.

## Responsibilities

- Reusable, accessible UI building blocks that receive data through props.
- No data fetching, no identity, and no persona-specific workflow. A component used by only one application stays in that application's `src/components` or `src/features`.

## Allowed dependencies

`@serve/types`, `@serve/utils`, `@serve/theme`

It must not depend on `@serve/api-client` or `@serve/auth`.

## Boundaries

Dependency rules are enforced by `npm run check:boundaries` using the matrix in [`tools/boundaries/boundaries.config.json`](../../tools/boundaries/boundaries.config.json). Import this package only through its exact name, never through internal paths. It must never import an application. It contains no volunteer-specific or agency-specific workflows. Those stay in the application that owns them.

## Intended use

```tsx
import { Button } from '@serve/ui';
```

(Illustrative only. No such component exists yet.)
