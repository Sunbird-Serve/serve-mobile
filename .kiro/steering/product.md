---
inclusion: always
---

# Product

## Purpose

SERVE connects individuals and organisations to translate intent into impact. Tagline: "Translating Intent to Impact". This repository (`serve-mobile`) is the open-source mobile ecosystem for SERVE.

## Applications

- **SERVE** (`apps/serve`): the mobile application for volunteers.
- **SERVE Hub** (`apps/serve-hub`): a separate mobile application for SERVE Hub users, covering the Register, Onboard, Raise, Select and Fulfil activities.

The two applications are independent products. They have their own Expo projects, identifiers, versions and releases, and they never import from each other.

## Existing SERVE ecosystem

The SERVE backend and the identity provider (Keycloak) already exist and live outside this repository. The backend is authoritative for business logic: identity, roles, permissions, volunteer eligibility, onboarding state, workflow transitions, recommendation and selection, nomination and assignment, session lifecycle, consent, claims and credentials. The mobile apps are presentation and interaction layers over it. Do not re-implement these rules in the apps, and do not invent backend contracts, endpoints or authentication flows. Take them from the backend's documented contracts.

## Product principles

- Accessibility and clear, simple screens for volunteers with varied devices and connectivity.
- Visual identity (palette, typography) comes from the official SERVE brand sources. Do not invent it.
- New capabilities, including authentication, API integration, onboarding and notifications, are added through approved specs (requirements, design, tasks) and within the architectural boundaries.

## Community

The project is community-driven and open source (MIT). Work is tracked in GitHub issues, changes arrive through reviewed pull requests, and documentation must let a new contributor set up and contribute unaided. See `CONTRIBUTING.md`.
