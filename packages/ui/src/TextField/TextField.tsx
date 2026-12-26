import { theme } from '@serve/theme';
import { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { Text } from '../Text/Text';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  /** Visible label. Also the accessible name unless `accessibilityLabel` is set. */
  label: string;
  helperText?: string;
  /** Error message. Shown as text with an "Error:" prefix, so it does not depend on colour. */
  error?: string;
  style?: StyleProp<ViewStyle>;
}

const { colors, radii, borderWidths, layout, spacing } = theme;

export function TextField({
  label,
  helperText,
  error,
  style,
  accessibilityLabel,
  onFocus,
  onBlur,
  editable = true,
  ...rest
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const borderColor = error
    ? colors.border.error
    : focused
      ? colors.border.focus
      : colors.border.field;
  const message = error ? `Error: ${error}` : helperText;

  return (
    <View style={[styles.container, style]}>
      <Text variant="label" color="secondary">
        {label}
      </Text>
      <TextInput
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={message}
        accessibilityState={{ disabled: !editable }}
        editable={editable}
        maxFontSizeMultiplier={theme.typography.maxFontSizeMultiplier}
        placeholderTextColor={colors.text.secondary}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          styles.input,
          { borderColor, borderWidth: focused || error ? borderWidths.thick : borderWidths.thin },
          !editable && { opacity: theme.states.disabledOpacity },
        ]}
        {...rest}
      />
      {message ? (
        <Text
          variant="caption"
          color={error ? 'error' : 'secondary'}
          accessibilityLiveRegion="polite"
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  input: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surface.field,
    color: colors.text.primary,
    fontSize: theme.typography.variants.body.fontSize,
  },
});
