import { theme } from '@serve/theme';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text, type TextColor } from '../Text/Text';

export type BadgeTone = keyof typeof theme.colors.status;

export interface BadgeProps {
  /** The status as words. Meaning is never carried by colour alone. */
  label: string;
  tone?: BadgeTone;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const { colors, radii, borderWidths, spacing } = theme;

const textColor: Record<BadgeTone, TextColor> = {
  neutral: 'primary',
  brand: 'inverse',
  attention: 'attention',
  success: 'success',
  error: 'error',
};

export function Badge({ label, tone = 'neutral', style, testID }: BadgeProps) {
  const look = colors.status[tone];
  const border = 'border' in look ? look.border : look.background;
  return (
    <View
      accessible
      accessibilityLabel={label}
      testID={testID}
      style={[styles.base, { backgroundColor: look.background, borderColor: border }, style]}
    >
      <Text variant="badge" color={textColor[tone]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.sm,
    borderWidth: borderWidths.thin,
  },
});
