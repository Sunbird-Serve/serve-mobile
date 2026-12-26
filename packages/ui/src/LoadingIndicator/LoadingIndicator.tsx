import { theme } from '@serve/theme';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from '../Text/Text';

export interface LoadingIndicatorProps {
  /** Spoken to screen-reader users. Also shown as text when `showLabel` is true. */
  label?: string;
  showLabel?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function LoadingIndicator({
  label = 'Loading',
  showLabel = false,
  style,
  testID,
}: LoadingIndicatorProps) {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      accessibilityLiveRegion="polite"
      testID={testID}
      style={[styles.container, style]}
    >
      <ActivityIndicator size="large" color={theme.colors.brand.blue} />
      {showLabel ? (
        <Text variant="caption" color="secondary">
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    padding: theme.spacing.xl,
  },
});
