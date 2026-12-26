import { EmptyState, Screen } from '@serve/ui';
import { useRouter } from 'expo-router';

/** Shown for any address that does not match a route, so there are no dead ends. */
export default function NotFound() {
  const router = useRouter();
  return (
    <Screen testID="not-found-screen">
      <EmptyState
        title="Page not found"
        description="This page does not exist."
        actionLabel="Go to the welcome screen"
        onAction={() => router.replace('/')}
      />
    </Screen>
  );
}
