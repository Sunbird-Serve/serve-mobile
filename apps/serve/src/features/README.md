# features

Feature modules for the SERVE volunteer app. Each feature lives in `src/features/<feature>/` and owns its screens, components, hooks and services. Persona-specific workflows belong here, not in `packages/`.

| Feature   | Contents                                                                                                 |
| --------- | -------------------------------------------------------------------------------------------------------- |
| `welcome` | Welcome screen                                                                                           |
| `auth`    | Sign-in and sign-up entry screens, and the session boundary (`session.ts`) that GitHub issue #7 replaces |
| `explore` | Guest exploration with sample data                                                                       |
| `shell`   | Signed-in shell screens, such as More                                                                    |

Route files in `src/app/` stay thin and render a screen from here. How to build screens is described in [`docs/design-system.md`](../../../../docs/design-system.md).
