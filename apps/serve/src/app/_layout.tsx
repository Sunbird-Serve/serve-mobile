import { theme } from '@serve/theme';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

/**
 * Root layout. Three route groups:
 *   (public)  welcome and guest exploration, no sign-in needed
 *   (auth)    sign-in and sign-up entry screens
 *   (app)     the signed-in area, protected by a gate (see (app)/_layout.tsx)
 * Light screens, so the status bar uses dark content.
 */
export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.surface.screen },
        }}
      />
    </>
  );
}
