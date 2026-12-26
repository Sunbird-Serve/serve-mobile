# Development Guide

## Prerequisites

- **Node.js 24.3.0 or newer 24.x.** Node 24 LTS is the baseline for development and CI. Other major versions are not validated. `.nvmrc` contains `24`.
- **npm 11 or newer** (ships with Node 24).
- **Git.**
- No global Expo CLI. All commands use the locally installed one.

Install from the repository root:

```bash
npm install
```

Do not use `--force` or `--legacy-peer-deps`. CI uses `npm ci`.

### Setup by operating system

| System  | Notes                                                                                                                                                                                  |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Windows | Use **PowerShell or Command Prompt** to run the dev server. Install Node 24 with the installer or a version manager such as nvm-windows. Android development is supported. iOS is not. |
| macOS   | Install Node 24 (for example with nvm). Android and iOS development are both supported.                                                                                                |
| Linux   | Install Node 24 (for example with nvm). Android development is supported. iOS is not.                                                                                                  |

### Android prerequisites

- **Expo Go on a physical phone:** only the Expo Go app (SDK 58) and the same Wi-Fi network. No Android SDK needed.
- **`adb`, emulators and local development builds:** Android Studio, the Android SDK and a JDK, set up as described in Expo's [environment setup guide](https://docs.expo.dev/get-started/set-up-your-environment/) (Android, development build, local). Use the JDK version that guide names. Set `ANDROID_HOME` and add `platform-tools` to `PATH`.

### iOS prerequisites

iOS simulators and local iOS builds **require macOS and Xcode**. On Windows and Linux, iOS is not available locally. Running on a physical iPhone with Expo Go needs only the Expo Go app and the same network, but this has not been verified in this repository.

## Running the app

All commands run from the repository root.

| Command                 | Purpose                                                                    |
| ----------------------- | -------------------------------------------------------------------------- |
| `npm run dev:serve`     | Start the SERVE dev server for Expo Go on the local network (`--go --lan`) |
| `npm run android:serve` | Start the dev server and open the app on an Android device or emulator     |
| `npm run ios:serve`     | Start the dev server and open the app on an iOS simulator (macOS only)     |

`npm run dev:serve` runs `npm run start -w @serve/app-serve -- --go --lan`.

## Verified workflow: Windows and a physical Android phone with Expo Go

Verified by the maintainer on a physical Android phone from a Windows machine, using Expo Go with SDK 58.

1. Install **Expo Go** from the Google Play Store. It must support SDK 58 (Expo lists SDK 58 as the latest Expo Go version at <https://expo.dev/go>). If the store version is older, use the SDK 58 build from that page, or a local development build.
2. Put the phone and the computer on the same Wi-Fi network.
3. Open **Windows PowerShell** in the repository root and run:

   ```powershell
   npm run dev:serve
   ```

   This is equivalent to the command that was verified: `npm run start -w @serve/app-serve -- --go --lan`.

4. Scan the QR code in the terminal with Expo Go.
5. Check the welcome screen: the SERVE logo, "Translating Intent to Impact", and the buttons Sign Up, Sign In and Explore opportunities, with nothing hidden by the status bar or navigation bar. Then follow the checklist in "Reviewing the app on a device" below.

### Windows findings

- The development server starts on Windows.
- **Git Bash: the QR code was not displayed.**
- **Windows PowerShell with explicit Expo Go and LAN options resolved it.** The root command `npm run dev:serve` passes `--go --lan`, so no extra options are needed. Use PowerShell or Command Prompt on Windows.

## Physical Android device without Expo Go's QR code (USB and adb)

This route needs no paid service. It follows Expo's documentation and has **not** been verified in this repository.

1. On the phone, open **Settings > About phone** and tap **Build number** seven times to enable Developer options.
2. Open **Developer options** and enable **USB debugging**.
3. Connect the phone with a USB cable and accept the debugging prompt on the phone.
4. Check that the device is listed: `adb devices` (it must show `device`, not `unauthorized`).
5. Run `npm run android:serve`. Expo opens the app on the connected device.
6. Check that the welcome screen renders correctly (logo, tagline and the three buttons), with nothing hidden by the status bar or navigation bar.

## Expo Go and development builds

|                     | Expo Go                                                        | Local development build                                                                           |
| ------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Use for             | The current foundation: JavaScript only, Expo SDK modules only | Native integrations that Expo Go does not include (for example authentication or voice libraries) |
| Needs               | Expo Go app supporting SDK 58, same network                    | Android SDK (any OS) or Xcode (macOS only), plus a device or emulator                             |
| Paid service needed | No                                                             | No (EAS is optional and not configured)                                                           |
| Command             | `npm run dev:serve`                                            | `npx expo run:android` or `npx expo run:ios`, run in `apps/serve`                                 |
| Status              | **Verified** on a physical Android phone                       | **Not yet verified.** Documented from Expo documentation only                                     |

Use Expo Go for SDK 58 while the app uses only JavaScript and Expo SDK modules. Switch to a development build when a feature needs native code that Expo Go does not contain.

### Local native development build

Not needed yet, and not verified in this repository.

1. Set up the Android toolchain (see Android prerequisites).
2. Connect a device with USB debugging, or start an emulator.
3. In `apps/serve`, run `npx expo run:android` (add `--device` to choose a device). Expo generates the git-ignored `android/` folder, builds a debug app, installs it and starts Metro.
4. After the first build, JavaScript-only work needs only the dev server. Press `s` to switch between Expo Go and the development build. Rebuild with `npx expo run:android` when native dependencies or config plugins change.
5. When the first native module is added, install `expo-dev-client` (`npx expo install expo-dev-client`). It is not installed now because nothing needs it.
6. iOS simulators and local iOS builds need macOS and Xcode (`npx expo run:ios`).

`android/` and `ios/` are generated, git-ignored, and never edited by hand. The identifier `org.sunbird.serve.dev` and scheme `serve-dev` are development-only placeholders. Production identifiers need approval.

## Reviewing the app on a device

After `npm run dev:serve` and opening the app in Expo Go:

1. **Welcome:** the logo, "WELCOME TO SERVE", "Translating Intent to Impact", and Sign Up, Sign In and Explore opportunities.
2. **Sign Up and Sign In:** each opens an entry screen that says "Sign-in is not connected yet". Nothing can be entered. "‹ Back" and the Android back button return to the welcome screen.
3. **Explore opportunities:** a "Sample data" notice, four sample cards each marked "Sample", search (try "tree"), and a detail screen with "Register to nominate" and "Sign in to nominate".
4. **Text size:** set a large font size in Android settings and check that text wraps and nothing is cut off.
5. **Screen reader:** with TalkBack on, buttons are announced by name, headings as headings, and the logo as "SERVE".

### The floating "Tools" button

Expo Go and development builds show a floating **Tools** button (a gear) that opens the Expo developer menu. It belongs to Expo's development tooling, not to SERVE, and it does not exist in production builds. Expo SDK 58 can hide it for one launch with the `__expo_disable_fab=1` launch parameter, or for all launch URLs and QR codes with `EXPO_NO_DEV_MENU=1` ([SDK 58 changelog](https://expo.dev/changelog/sdk-58)).

### Previewing the signed-in layout (development only)

The signed-in tabs are behind an authentication gate, and sign-in is not connected yet. To review the layout, add `EXPO_PUBLIC_SERVE_DEV_PREVIEW=true` to `apps/serve/.env.local` and restart `npm run dev:serve` (with `--clear` if needed). A "Preview signed-in layout (development only)" button appears on the welcome screen, and a banner says you are not signed in. The tabs are Home, Discover, Sessions, Deliver and More, and the header has Assistant, Notifications and Profile. All are placeholders.

The preview only works in development builds. It is removed from production bundles and is not a way to sign in. Remove the line from `.env.local` when you are done.

### Quick recheck after the device-review corrections

1. With the preview enabled, open the signed-in layout. The yellow "Development preview" banner sits fully below the status bar, directly above the logo row, with no empty band between them.
2. The header logo is slightly larger, and there is little space above and below it.
3. Open **More**. Every card shows a right chevron. Scroll to the bottom: "Settings & support" can be scrolled fully above the tab bar.
4. Open a sample opportunity in Explore. It says it is a sample and cannot be nominated for. "Register to nominate" and "Sign in to nominate" only open the sign-in entry screens.

## Environment configuration

- `apps/serve/.env.example` lists variable names with safe placeholder values. Copy it to `apps/serve/.env.local` for local settings.
- `.env` and `.env.*` are git-ignored. `.env.example` is committed.
- **Every `EXPO_PUBLIC_*` variable is inlined into the app bundle and is readable by anyone who has the app.** Never put secrets, tokens or credentials in one.
- Backend and Keycloak locations must come from configuration, never from hard-coded values. None are defined yet.
- `EXPO_PUBLIC_SERVE_DEV_PREVIEW` enables the development-only signed-in preview (see above). It has no effect in production bundles.

### Environments and how they are selected

| Environment     | Status                  | How it is selected                                                                                                            |
| --------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Development** | In use                  | Local `expo start` (`npm run dev:serve`). `NODE_ENV` is `development`. `EXPO_PUBLIC_SERVE_ENV=development` in `.env.example`. |
| **Staging**     | Planned, not configured | A production-mode build with `EXPO_PUBLIC_SERVE_ENV=staging` and the matching backend values, set as shell or CI variables.   |
| **Production**  | Planned, not configured | A production-mode build with `EXPO_PUBLIC_SERVE_ENV=production` and the matching backend values, set as CI variables.         |

- **`NODE_ENV` in SDK 58:** Expo sets `NODE_ENV` from the command. `expo start` uses `development`. Export and build commands such as `expo export` (and so `npm run bundle:serve`) use `production`. It only ever takes these two values, and it decides which `.env.*` file Expo loads (for example `.env.development` or `.env.production`, together with `.env` and `.env.local`).
- **A third environment:** because `NODE_ENV` has only two values, staging is selected by a variable (`EXPO_PUBLIC_SERVE_ENV`), not by a `.env.staging` file.
- Real values go in `.env.local` (git-ignored) or in shell or CI variables. Staging and production settings are not defined in this repository yet. They will be added when the first backend setting exists.

## Validation commands

| Command                    | Purpose                                                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `npm run validate`         | Non-mutating quality gate: lint, format check, type check, boundary checks, tests. Run before every pull request |
| `npm run test`             | Jest unit and component tests in every workspace. `npm run test -w @serve/ui` runs one workspace                 |
| `npm run lint`             | ESLint, including import restrictions                                                                            |
| `npm run format`           | Format all files with Prettier (modifies files)                                                                  |
| `npm run format:check`     | Check formatting without changing files                                                                          |
| `npm run typecheck`        | Strict TypeScript check of all workspaces                                                                        |
| `npm run check:boundaries` | Architectural boundary check, then fixture verification                                                          |
| `npm run doctor:serve`     | Pinned `expo-doctor` for the SERVE app. Retries only on confirmed network errors                                 |
| `npm run bundle:serve`     | Android bundling smoke check (`expo export --platform android`). Writes a git-ignored `dist/` folder             |

`validate` does not run `doctor:serve` or `bundle:serve`. CI runs both on Ubuntu.

Tests use Jest with `jest-expo` and React Native Testing Library. Component tests live in `packages/ui/src/__tests__`, token tests in `packages/theme/src`, and route tests in `apps/serve/src/__tests__` (they render the real Expo Router routes with `expo-router/testing-library`).

### Manual checklist for app changes

- [ ] `npm run validate` passes.
- [ ] `npm run bundle:serve` and `npm run doctor:serve` pass.
- [ ] The app opens in Expo Go on a physical Android phone and the screen renders correctly.
- [ ] No secrets or hard-coded backend URLs were added.

## Troubleshooting

| Problem                                         | What to try                                                                                                                                                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| No QR code on Windows in Git Bash               | Use PowerShell or Command Prompt and run `npm run dev:serve`.                                                                                                                                          |
| Phone cannot connect to the dev server          | Same Wi-Fi network. Allow Node.js through Windows Firewall on private networks and set the network profile to Private. Some guest or office Wi-Fi blocks device-to-device traffic.                     |
| Still cannot connect                            | Connect by USB, run `adb reverse tcp:8081 tcp:8081`, and open `exp://127.0.0.1:8081` in Expo Go. Or run `npx expo start --tunnel` in `apps/serve` (needs a free Expo account).                         |
| Expo Go says the project needs a different SDK  | Install an Expo Go that supports SDK 58 (<https://expo.dev/go>), or use a development build.                                                                                                           |
| Expo Doctor reports version mismatches          | Expo publishes SDK 58 patch releases often. In `apps/serve` run `npx expo install --check`, then `npx expo install --fix`, then `npm run validate`, `npm run doctor:serve` and `npm run bundle:serve`. |
| Port 8081 is in use                             | Stop the other Metro server, or accept the prompt to use another port.                                                                                                                                 |
| Stale JavaScript after changing config          | Restart with `npx expo start --clear` in `apps/serve`.                                                                                                                                                 |
| `npm install` reports peer dependency conflicts | Do not force it. Check versions with `npx expo install --check` and fix the conflict.                                                                                                                  |
| Boundary check fails                            | Read the reported rule and file. See [`tools/boundaries/README.md`](../tools/boundaries/README.md) and [architecture.md](architecture.md).                                                             |

## Not yet verified

iOS, Android emulator, local native development builds, and GitHub Actions execution.
