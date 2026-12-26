# @serve/theme

> **Not implemented.** This folder is a placeholder. It has no `package.json` and no code, so it is not an npm workspace yet. It becomes one when a reviewed change adds the first real code (see [CONTRIBUTING.md](../../CONTRIBUTING.md#adding-a-shared-package)).

## Purpose

Design tokens (colours, spacing, typography) shared by SERVE applications.

## Responsibilities

- Typed token definitions and theme access.
- **No brand palette has been invented.** Token values will come from the official SERVE brand sources when they are provided.

## Allowed dependencies

`@serve/types`

## Boundaries

Dependency rules are enforced by `npm run check:boundaries` using the matrix in [`tools/boundaries/boundaries.config.json`](../../tools/boundaries/boundaries.config.json). Import this package only through its exact name, never through internal paths. It must never import an application. It contains no volunteer-specific or agency-specific workflows. Those stay in the application that owns them.

## Intended use

Applications and `@serve/ui` read tokens from this package. The current SERVE screen is intentionally plain (black and white) until real tokens exist.
