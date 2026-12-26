import { theme } from '@serve/theme';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Button } from '../Button/Button';
import { Text } from '../Text/Text';

export interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Shown when there is nothing to display yet. */
export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  style,
  testID,
}: EmptyStateProps) {
  return (
    <View testID={testID} style={[styles.container, style]}>
      <Text variant="heading" style={styles.centered}>
        {title}
      </Text>
      {description ? (
        <Text variant="body" color="secondary" style={styles.centered}>
          {description}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} variant="secondary" fullWidth={false} onPress={onAction} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: theme.spacing.sm, padding: theme.spacing.xl },
  centered: { textAlign: 'center' },
});
