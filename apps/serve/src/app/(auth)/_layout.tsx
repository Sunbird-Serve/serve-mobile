import { Stack } from 'expo-router';
import { AppHeader } from '@/components/AppHeader';

/** Sign-in and sign-up entry routes. Live authentication is GitHub issue #7. */
export default function AuthLayout() {
  return <Stack screenOptions={{ header: () => <AppHeader mode="public" /> }} />;
}
