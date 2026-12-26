# @serve/auth

> **Not implemented.** This folder is a placeholder. It has no `package.json` and no code, so it is not an npm workspace yet. It becomes one when a reviewed change adds the first real code (see [CONTRIBUTING.md](../../CONTRIBUTING.md#adding-a-shared-package)).

## Purpose

Mobile identity and session mechanics for signing in through the existing SERVE identity provider (Keycloak).

## Responsibilities

- Sign-in and sign-out flow, secure token storage, token refresh, and session state for the app.
- Exposes a token provider that the application passes to other packages. It never imports `@serve/api-client`.
- Mechanics only. Roles, permissions, eligibility and consent are decided by the backend. No authentication flow or identity endpoint is defined in this repository yet, and none is hard-coded.

## Allowed dependencies

`@serve/types`, `@serve/utils`

It must not depend on `@serve/api-client`, `@serve/ui` or `@serve/theme`.

## Boundaries

Dependency rules are enforced by `npm run check:boundaries` using the matrix in [`tools/boundaries/boundaries.config.json`](../../tools/boundaries/boundaries.config.json). Import this package only through its exact name, never through internal paths. It must never import an application. It contains no volunteer-specific or agency-specific workflows. Those stay in the application that owns them.

## Intended use

Native authentication or secure storage may need a development build instead of Expo Go. See [docs/development.md](../../docs/development.md#expo-go-and-development-builds).
