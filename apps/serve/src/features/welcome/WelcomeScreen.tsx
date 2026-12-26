import { theme } from '@serve/theme';
import { Button, Card, Logo, Screen, Text } from '@serve/ui';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { isDevPreviewEnabled } from '@/config/devPreview';

/**
 * Welcome screen (prototype v0.2): logo, the tagline, and three entry points. It makes no assumption
 * about how the volunteer first met SERVE. Sign Up and Sign In lead to entry screens that say live
 * sign-in is not connected yet (GitHub issue #7).
 */
export function WelcomeScreen() {
  const router = useRouter();

  return (
    <Screen testID="welcome-screen">
      <View style={styles.logo}>
        <Logo height={theme.layout.welcomeLogoHeight} />
      </View>

      <Card variant="brand">
        <Text variant="overline" color="inverseMuted">
          WELCOME TO SERVE
        </Text>
        <Text variant="title" color="inverse">
          Translating Intent to Impact
        </Text>
        <Text color="inverse">Find meaningful ways to contribute to communities.</Text>
      </Card>

      <Button label="Sign Up" onPress={() => router.push('/sign-up')} />
      <Button label="Sign In" variant="secondary" onPress={() => router.push('/sign-in')} />
      <Button
        label="Explore opportunities"
        variant="secondary"
        onPress={() => router.push('/explore')}
      />

      {isDevPreviewEnabled() ? (
        <Button
          label="Preview signed-in layout (development only)"
          variant="text"
          onPress={() => router.push('/home')}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  logo: { alignItems: 'center', paddingVertical: theme.spacing.md },
});
