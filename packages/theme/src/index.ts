import { colors, palette } from './colors';
import { layout, states } from './layout';
import { borderWidths, elevation, radii } from './shape';
import { spacing } from './spacing';
import { typography } from './typography';

export { colors, palette } from './colors';
export type { Colors } from './colors';
export { layout, states } from './layout';
export { borderWidths, elevation, radii } from './shape';
export { spacing } from './spacing';
export type { Spacing } from './spacing';
export { fontSizes, fontWeights, textVariants, typography } from './typography';
export type { TextVariant, TextVariantStyle } from './typography';

/** All design tokens in one object. */
export const theme = {
  colors,
  palette,
  typography,
  spacing,
  radii,
  borderWidths,
  elevation,
  layout,
  states,
} as const;

export type Theme = typeof theme;
