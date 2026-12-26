import { theme } from '@serve/theme';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

export interface CardProps extends ViewProps {
  /** `brand` is the filled hero card from the prototype. */
  variant?: 'default' | 'brand';
  /** Makes the whole card a button. Provide `accessibilityLabel` if the content is not enough. */
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

const { colors, radii, borderWidths, spacing, states } = theme;

export function Card({ variant = 'default', onPress, style, children, ...rest }: CardProps) {
  const base = [styles.base, variant === 'brand' ? styles.brand : styles.default, style];

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [base, pressed && { opacity: states.pressedOpacity }]}
        {...rest}
      >
        {children}
      </Pressable>
    );
  }
  return (
    <View style={base} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { gap: spacing.xs },
  default: {
    backgroundColor: colors.surface.card,
    borderColor: colors.border.card,
    borderWidth: borderWidths.thin,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  brand: {
    backgroundColor: colors.surface.brand,
    borderRadius: radii.xl,
    padding: spacing.lg,
  },
});
