import { Button } from '@serve/ui';
import { useRouter } from 'expo-router';

/**
 * "Back" link used at the top of screens, as in the prototype. It goes back when there is a screen to
 * return to and otherwise goes to the welcome screen. The Android system back button is handled by
 * Expo Router and does not depend on this component.
 */
export function BackButton() {
  const router = useRouter();
  return (
    <Button
      label="‹ Back"
      accessibilityLabel="Go back"
      variant="text"
      fullWidth={false}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
    />
  );
}
