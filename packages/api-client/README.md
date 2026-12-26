# @serve/api-client

> **Not implemented.** This folder is a placeholder. It has no `package.json` and no code, so it is not an npm workspace yet. It becomes one when a reviewed change adds the first real code (see [CONTRIBUTING.md](../../CONTRIBUTING.md#adding-a-shared-package)).

## Purpose

A typed client for the existing SERVE backend.

## Responsibilities

- Request building, response parsing and error mapping for the backend's APIs, once those contracts are agreed. No API contract is invented here.
- Receives access tokens through an **injected token-provider interface**, not by importing `@serve/auth`. The application creates the client and passes in the provider. This keeps `api-client` and `auth` independent.
- Presents backend results. It does not decide business outcomes. The backend is authoritative.
- Takes its base URL as configuration. No backend URL is hard-coded.

## Allowed dependencies

`@serve/types`, `@serve/utils`

It must not depend on `@serve/auth`, `@serve/ui` or `@serve/theme`.

## Boundaries

Dependency rules are enforced by `npm run check:boundaries` using the matrix in [`tools/boundaries/boundaries.config.json`](../../tools/boundaries/boundaries.config.json). Import this package only through its exact name, never through internal paths. It must never import an application. It contains no volunteer-specific or agency-specific workflows. Those stay in the application that owns them.

## Intended use

The application wires `@serve/auth` into `@serve/api-client` at startup and passes the client to its features.
