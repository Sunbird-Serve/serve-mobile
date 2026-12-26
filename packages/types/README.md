# @serve/types

> **Not implemented.** This folder is a placeholder. It has no `package.json` and no code, so it is not an npm workspace yet. It becomes one when a reviewed change adds the first real code (see [CONTRIBUTING.md](../../CONTRIBUTING.md#adding-a-shared-package)).

## Purpose

Shared TypeScript contracts: data shapes, enums and small interfaces that more than one package or application needs. This is the foundation layer. It contains types only, with no runtime behaviour.

## Responsibilities

- Types and interfaces shared across packages and applications.
- Small interfaces that let a lower package accept a capability from a higher one (for example a token provider), so packages do not import each other upwards.

Backend API shapes belong here only once the SERVE backend contract is agreed. No contract is invented in this repository.

## Allowed dependencies

None. Every other package may depend on `@serve/types`.

## Boundaries

Dependency rules are enforced by `npm run check:boundaries` using the matrix in [`tools/boundaries/boundaries.config.json`](../../tools/boundaries/boundaries.config.json). Import this package only through its exact name, never through internal paths. It must never import an application. It contains no volunteer-specific or agency-specific workflows. Those stay in the application that owns them.

## Intended use

```ts
import type { Something } from '@serve/types';
```
