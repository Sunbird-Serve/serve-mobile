import { theme } from '@serve/theme';
import { Text } from '@serve/ui';
import { StyleSheet, View } from 'react-native';

/** Always shown while the development-only signed-in preview is active. See `config/devPreview.ts`. */
export function DevPreviewBanner() {
  return (
    <View accessibilityRole="summary" testID="dev-preview-banner" style={styles.banner}>
      <Text variant="caption" color="attention">
        Development preview. You are not signed in. This layout is not available in production.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: theme.colors.surface.attention,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
  },
});
