import { isDevPreviewEnabled } from '@/config/devPreview';

/**
 * Authentication boundary for the signed-in area.
 *
 * Live sign-in (Keycloak, PKCE) is not integrated yet and is tracked in GitHub issue #7. Until then no
 * session can be created, so `useSession` reports `signed-out`. The `signed-in` status is part of the
 * type so that issue #7 can replace this hook without changing the route layouts. Nothing in this
 * app produces it today, and nothing is stored.
 *
 * `dev-preview` is the development-only layout preview from `config/devPreview.ts`. It is never
 * produced in a production bundle.
 */
export type SessionState =
  { status: 'signed-out' } | { status: 'signed-in' } | { status: 'dev-preview' };

export function useSession(): SessionState {
  return isDevPreviewEnabled() ? { status: 'dev-preview' } : { status: 'signed-out' };
}

export function canEnterSignedInArea(session: SessionState): boolean {
  return session.status === 'signed-in' || session.status === 'dev-preview';
}
