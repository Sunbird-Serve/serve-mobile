import { theme } from '@serve/theme';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { Text } from '../Text/Text';

export interface ErrorStateProps {
  title: string;
  description?: string;
  /** Label of the retry button. Shown only when `onRetry` is provided. */
  retryLabel?: string;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Announced to screen readers as an alert. The word "Error" is shown, so colour is not the only cue. */
export function ErrorState({
  title,
  description,
  retryLabel = 'Try again',
  onRetry,
  style,
  testID,
}: ErrorStateProps) {
  return (
    <View accessible accessibilityRole="alert" testID={testID} style={[styles.container, style]}>
      <Badge label="Error" tone="error" />
      <Text variant="heading" color="error">
        {title}
      </Text>
      {description ? <Text variant="body">{description}</Text> : null}
      {onRetry ? (
        <Button label={retryLabel} variant="secondary" fullWidth={false} onPress={onRetry} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.sm,
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.surface.card,
    borderColor: theme.colors.border.error,
    borderWidth: theme.borderWidths.thin,
    borderRadius: theme.radii.lg,
  },
});
