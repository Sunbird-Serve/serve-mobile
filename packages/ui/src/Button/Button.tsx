import { theme } from '@serve/theme';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Text, type TextColor } from '../Text/Text';

export type ButtonVariant = 'primary' | 'secondary' | 'text';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: ButtonVariant;
  /** Shows a spinner, ignores presses and reports a busy state to assistive technology. */
  loading?: boolean;
  /** Stretches to the container width. Defaults to true, as in the prototype. */
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

const { colors, radii, borderWidths, layout, spacing, states } = theme;

const variantStyles: Record<
  ButtonVariant,
  { background: string; border: string; text: TextColor }
> = {
  primary: {
    background: colors.action.primary.background,
    border: colors.action.primary.background,
    text: 'inverse',
  },
  secondary: {
    background: colors.action.secondary.background,
    border: colors.action.secondary.border,
    text: 'brand',
  },
  text: { background: 'transparent', border: 'transparent', text: 'brand' },
};

export function Button({
  label,
  variant = 'primary',
  loading = false,
  fullWidth = true,
  disabled,
  onPress,
  style,
  accessibilityLabel,
  accessibilityState,
  ...rest
}: ButtonProps) {
  const inactive = Boolean(disabled) || loading;
  const look = variantStyles[variant];
  const spinnerColor = variant === 'primary' ? colors.text.inverse : colors.text.brand;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ ...accessibilityState, disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={inactive ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: look.background, borderColor: look.border },
        fullWidth ? styles.fullWidth : styles.hug,
        pressed && !inactive && { opacity: states.pressedOpacity },
        inactive && { opacity: states.disabledOpacity },
        style,
      ]}
      {...rest}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator
            size="small"
            color={spinnerColor}
            accessible={false}
            testID="button-spinner"
          />
        ) : null}
        <Text variant="button" color={look.text}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: borderWidths.thin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: { alignSelf: 'stretch' },
  hug: { alignSelf: 'flex-start' },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
