/**
 * Development-only preview of the signed-in layout.
 *
 * It lets reviewers see the tabs and header before real sign-in exists (GitHub issue #7). It needs both
 * the development build flag (`__DEV__`) and an explicit environment variable, and it never stores
 * anything. In a production bundle `__DEV__` is false, so this always returns false and the preview
 * code is removed. It is not authentication and must not be used as a substitute for it.
 *
 * To turn it on locally, add `EXPO_PUBLIC_SERVE_DEV_PREVIEW=true` to `apps/serve/.env.local` and restart
 * the dev server.
 */
export function isDevPreviewEnabled(): boolean {
  return __DEV__ && process.env.EXPO_PUBLIC_SERVE_DEV_PREVIEW === 'true';
}
