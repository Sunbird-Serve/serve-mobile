# config

Application configuration for the SERVE app, such as settings read from `EXPO_PUBLIC_*` variables. Do not hardcode backend URLs here. Variables prefixed with `EXPO_PUBLIC_` are bundled into the app, so never store secrets in them.

`devPreview.ts` controls the development-only preview of the signed-in layout. It needs a development build and `EXPO_PUBLIC_SERVE_DEV_PREVIEW=true`, and it can never be enabled in a production bundle. It is not authentication.
