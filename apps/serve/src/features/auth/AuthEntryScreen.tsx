import { Badge, Button, Card, Screen, Text } from '@serve/ui';
import { useRouter } from 'expo-router';
import { BackButton } from '@/components/BackButton';

export type AuthEntryMode = 'sign-in' | 'sign-up';

const copy = {
  'sign-up': {
    title: 'Become a Servean',
    subtitle: 'Create your account to start volunteering.',
    switchPrompt: 'Already a Servean?',
    switchLabel: 'Sign In',
    switchHref: '/sign-in',
  },
  'sign-in': {
    title: 'Sign In',
    subtitle: 'Welcome back to SERVE.',
    switchPrompt: 'New to SERVE?',
    switchLabel: 'Sign Up',
    switchHref: '/sign-up',
  },
} as const;

/**
 * Entry point for sign-in and sign-up. Live authentication (Keycloak with PKCE) is GitHub issue #7. This
 * screen collects nothing, stores nothing and cannot sign anyone in. It only says so and offers other
 * ways to continue.
 */
export function AuthEntryScreen({ mode }: { mode: AuthEntryMode }) {
  const router = useRouter();
  const text = copy[mode];

  return (
    <Screen edges={['left', 'right', 'bottom']} testID={`${mode}-screen`}>
      <BackButton />
      <Text variant="title">{text.title}</Text>
      <Text variant="caption" color="secondary">
        {text.subtitle}
      </Text>

      <Card accessibilityRole="summary">
        <Badge label="Not available yet" tone="attention" />
        <Text variant="heading">Sign-in is not connected yet</Text>
        <Text>
          Secure sign-in with your SERVE account will be added in a future release. Nothing is
          collected or stored on this screen.
        </Text>
      </Card>

      <Button
        label="Continue with SERVE account"
        disabled
        accessibilityHint="Not available yet. Secure sign-in is coming in a future release."
      />
      <Button
        label="Explore opportunities"
        variant="secondary"
        onPress={() => router.push('/explore')}
      />

      <Text variant="caption" color="secondary">
        {text.switchPrompt}
      </Text>
      <Button
        label={text.switchLabel}
        variant="text"
        fullWidth={false}
        onPress={() => router.replace(text.switchHref)}
      />
    </Screen>
  );
}
