import { Redirect, Stack } from 'expo-router';
import { AppHeader } from '@/components/AppHeader';
import { DevPreviewBanner } from '@/components/DevPreviewBanner';
import { canEnterSignedInArea, useSession } from '@/features/auth/session';

/**
 * Authentication boundary for the signed-in area. Every route under (app) goes through this gate.
 * Without a session it sends the visitor to the welcome screen. No session can be created yet
 * (GitHub issue #7), so in a normal build this area is unreachable. The development preview is the
 * only way in, and it shows a banner.
 *
 * The banner is passed into the header so that it sits below the status bar, inside the area the
 * header has already inset. Rendering it above the navigator would place it under the status bar.
 */
export default function SignedInLayout() {
  const session = useSession();

  if (!canEnterSignedInArea(session)) {
    return <Redirect href="/" />;
  }

  const banner = session.status === 'dev-preview' ? <DevPreviewBanner /> : null;

  return (
    <Stack screenOptions={{ header: () => <AppHeader mode="signed-in" banner={banner} /> }}>
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
