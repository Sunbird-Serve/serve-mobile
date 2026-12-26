# SERVE Hub

> **Not started.** This folder is a placeholder. There is no Expo project, `package.json` or code here, and it is not an npm workspace.

## Purpose

The future mobile application for SERVE Hub users, for example coordinators who register and onboard volunteers, raise needs, select volunteers and follow fulfilment (Register, Onboard, Raise, Select, Fulfil). Scope will be defined by an approved spec before any code is added.

## Independence

- A separate Expo application with its own `package.json`, `app.json`, application identifier, version and release cycle.
- It must not import from `apps/serve`, and `apps/serve` must not import from it.
- It may use shared packages through their exact names, within the matrix in [`tools/boundaries/boundaries.config.json`](../../tools/boundaries/boundaries.config.json).
- Shared packages never hold Hub-specific workflows. Those stay in this application. Business rules stay in the SERVE backend.

## Adding it

See [CONTRIBUTING.md](../../CONTRIBUTING.md). A Hub change validates the Hub, and a change to `packages/**` validates every application (see [docs/architecture.md](../../docs/architecture.md#independent-build-and-release)).
