import { Stack } from 'expo-router';
import { AppHeader } from '@/components/AppHeader';

/** Public routes. The welcome screen has its own large logo, so it hides the header. */
export default function PublicLayout() {
  return (
    <Stack screenOptions={{ header: () => <AppHeader mode="public" /> }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}
