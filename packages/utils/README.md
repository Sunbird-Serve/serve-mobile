# @serve/utils

> **Not implemented.** This folder is a placeholder. It has no `package.json` and no code, so it is not an npm workspace yet. It becomes one when a reviewed change adds the first real code (see [CONTRIBUTING.md](../../CONTRIBUTING.md#adding-a-shared-package)).

## Purpose

Small, generic helpers with no knowledge of SERVE business rules (for example date, string or collection helpers).

## Responsibilities

- Pure, well-tested helper functions.
- Nothing that decides who can do what, which need is eligible, or how a workflow moves. Business rules live in the SERVE backend.

## Allowed dependencies

`@serve/types`

## Boundaries

Dependency rules are enforced by `npm run check:boundaries` using the matrix in [`tools/boundaries/boundaries.config.json`](../../tools/boundaries/boundaries.config.json). Import this package only through its exact name, never through internal paths. It must never import an application. It contains no volunteer-specific or agency-specific workflows. Those stay in the application that owns them.

## Intended use

```ts
import { formatDate } from '@serve/utils';
```

(Illustrative only. No such function exists yet.)
