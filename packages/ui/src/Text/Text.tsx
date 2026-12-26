import { theme, type TextVariant } from '@serve/theme';
import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';

export type TextColor = keyof typeof theme.colors.text;

export interface TextProps extends NativeTextProps {
  /** Typography variant. Defaults to `body`. */
  variant?: TextVariant;
  /** Semantic text colour. Defaults to `primary`. */
  color?: TextColor;
}

/** Text with SERVE typography. Title and heading are announced as headers by screen readers. */
export function Text({
  variant = 'body',
  color = 'primary',
  style,
  accessibilityRole,
  ...rest
}: TextProps) {
  const { fontSize, lineHeight, fontWeight } = theme.typography.variants[variant];
  const role =
    accessibilityRole ?? (variant === 'title' || variant === 'heading' ? 'header' : undefined);
  return (
    <NativeText
      accessibilityRole={role}
      maxFontSizeMultiplier={theme.typography.maxFontSizeMultiplier}
      style={[{ fontSize, lineHeight, fontWeight, color: theme.colors.text[color] }, style]}
      {...rest}
    />
  );
}
