# Dependency audit

Reviewed during the visual foundation milestone (issues #3, #4, #5). Tracked until resolved in GitHub issue [#30](https://github.com/Sunbird-Serve/serve-mobile/issues/30), which must be completed before the pilot release (#26).

Run with `npm audit` (npm 11, Node 24) after a clean `npm ci` of the committed lockfile: **29 findings (22 moderate, 7 high) from 14 distinct advisories.** In an incrementally updated `node_modules` npm reports 28, because it does not also list `jest-expo` as the parent of the `parse5` advisory. The advisories are the same. npm counts 24 of them as runtime (`--omit=dev`). That count is misleading, because `expo-router` declares React Native Testing Library as an optional peer, which pulls Jest into npm's runtime graph. **None of the affected packages is part of the SERVE app bundle** (see "App bundle" below).

No forced fix was used and no Expo-managed package was changed. The only compatible fix, `npm audit fix` without `--force`, was applied. It updated Jest's nested `babel-plugin-istanbul` from 8.0.0 to 8.0.2 and removed one finding.

## Findings

| Advisory                                                                 | Severity | Package and affected range   | Installed | Reached through                                  | Exposure                                |
| ------------------------------------------------------------------------ | -------- | ---------------------------- | --------- | ------------------------------------------------ | --------------------------------------- |
| [GHSA-42h4-gpjh-8xhf](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) | high     | `domutils` >=1.3.0 <=4.0.2   | 3.2.2     | `react-native-svg` > `css-select`                | Not in the bundle (see below)           |
| [GHSA-67qx-9g9r-35qr](https://github.com/advisories/GHSA-67qx-9g9r-35qr) | high     | `domutils` >=2.8.0 <=4.0.2   | 3.2.2     | same                                             | Not in the bundle                       |
| [GHSA-qx47-vpjg-465w](https://github.com/advisories/GHSA-qx47-vpjg-465w) | moderate | `domutils` >=3.1.0 <=4.0.2   | 3.2.2     | same                                             | Not in the bundle                       |
| [GHSA-f3vc-4w2g-4762](https://github.com/advisories/GHSA-f3vc-4w2g-4762) | moderate | `domutils` >=1.1.0 <=4.0.2   | 3.2.2     | same                                             | Not in the bundle                       |
| [GHSA-5pwf-qwq7-cwxj](https://github.com/advisories/GHSA-5pwf-qwq7-cwxj) | moderate | `domutils` >=1.0.0 <=4.0.2   | 3.2.2     | same                                             | Not in the bundle                       |
| [GHSA-pvqx-4ghw-x6gp](https://github.com/advisories/GHSA-pvqx-4ghw-x6gp) | moderate | `domutils` >=1.5.0 <=4.0.2   | 3.2.2     | same                                             | Not in the bundle                       |
| [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4) | moderate | `css-what` >=3.0.0 <8.1.0    | 6.2.2     | `react-native-svg` > `css-select`                | Not in the bundle                       |
| [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942) | moderate | `css-what` >=2.0.0 <8.1.0    | 6.2.2     | same                                             | Not in the bundle                       |
| [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff) | moderate | `css-what` >=3.0.0 <8.1.0    | 6.2.2     | same                                             | Not in the bundle                       |
| [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | moderate | `minimatch` >=7.0.0 <11.0.1  | 10.2.6    | `expo` > `@expo/fingerprint`, and Jest           | Build and test tooling (Node)           |
| [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | moderate | `minimatch` >=7.4.0 <=11.0.7 | 10.2.6    | same                                             | Build and test tooling (Node)           |
| [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) | moderate | `glob` >=9.0.0 <13.0.7       | 10.5.0    | Jest (`test-exclude`, `jest-runtime` and others) | Test tooling (Node)                     |
| [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c) | moderate | `glob` >=13.0.5 <=14.0.5     | 13.0.7    | Jest (`@jest/reporters`)                         | Test tooling (Node)                     |
| [GHSA-wp8c-jm64-5g84](https://github.com/advisories/GHSA-wp8c-jm64-5g84) | high     | `parse5` >=7.0.0 <8.1.1      | 7.3.0     | `jest-expo` > `jest-environment-jsdom` > `jsdom` | Development only. Not used by our tests |

The other findings in the npm report are the parent packages that carry these advisories (`css-select`, `react-native-svg`, `expo`, `jest`, `jest-expo` and the Jest internals).

## App bundle and code paths

- **`css-select`, `css-what`, `domutils`.** `react-native-svg` imports these only in its CSS module (`react-native-svg/css`: `SvgCss`, `SvgCssUri`, `SvgWithCss`, `inlineStyles`). The package's main entry exports those names only as deprecated stubs that throw, so the real CSS module is loaded only through `react-native-svg/css`. SERVE imports `Svg` and `Path` from the main entry, in `packages/ui/src/Logo/Logo.tsx` only, and draws fixed path data generated from the official logo. No CSS or SVG markup from outside the app is ever parsed. The exported Android bundle contains the stub names but none of `css-select`'s strings. All of these advisories need attacker-controlled CSS or markup, which the app never handles.
- **`minimatch`, `glob`.** Node libraries used by Expo CLI (`@expo/fingerprint`, for `minimatch`) and by Jest (both), on developer and CI machines, on the repository's own files. They are not part of the app.
- **`parse5`.** Used by `jsdom`, which `jest-expo` installs for its web test environment. Our tests use `jest-expo`'s native environment (`jest-expo/src/preset/nativeEnvironment.js`), so it is never loaded. It is development-only and not part of the app.

## Remediation

| Package                                   | Compatible fix today | Why                                                                                                                                                                                                                                                               |
| ----------------------------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `css-what`, `domutils` (via `css-select`) | No                   | Fixed only in `css-what` 8.1 and `domutils` 4.1+. Only `css-select` 7 uses those, but `react-native-svg` 15.16.x (the SDK 58 version, and the latest 15.16.2) requires `css-select` ^5.1.0. npm's suggestion, `react-native-svg` 10, is incompatible with SDK 58. |
| `minimatch` (via `@expo/fingerprint`)     | No                   | Comes with the Expo SDK. npm's suggestion is to downgrade `expo` to 52, which is not acceptable.                                                                                                                                                                  |
| `glob`, `minimatch` (via Jest)            | Partial              | `npm audit fix` (no `--force`) moved `babel-plugin-istanbul` to 8.0.2. The rest needs newer Jest internals than `jest-expo` 58 allows.                                                                                                                            |
| `parse5` (via `jsdom`)                    | No                   | npm's suggestion is `jest-expo` 47, which is incompatible with SDK 58.                                                                                                                                                                                            |

Overriding transitive versions with npm `overrides` (for example forcing `css-select` 7 under `react-native-svg`) would mix major versions the libraries were not tested with, so it is not recommended.

## Mitigations in place

- ESLint blocks imports of `react-native-svg/css`, `css-select`, `css-what` and `domutils` everywhere in the repository (`eslint.config.js`), so the vulnerable code cannot enter the bundle by accident.
- The app renders only its own fixed SVG path data. Do not render SVG or CSS from the backend or other untrusted sources until this is resolved.
- CI runs on GitHub-hosted runners with read-only permissions and no secrets, which limits the impact of any tooling-side issue.

## Remaining risk

- Low for the app. No affected code is in the bundle, and the app processes no untrusted CSS or markup.
- Low for developers and CI. The tooling advisories are denial-of-service or matching issues that need crafted patterns or files, and the tooling runs only on the repository's own files.
- The audit report stays non-zero until Expo, `react-native-svg` and `jest-expo` adopt fixed versions. Re-check after every Expo SDK patch update (`npx expo install --check`) and before the pilot release.
