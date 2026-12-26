/**
 * Typography. The prototype uses Arial 14px. No brand font file has been provided and Arial is not
 * available on Android, so the platform system font is used (fontFamily is left undefined).
 */
export const fontWeights = {
  regular: '400',
  bold: '700',
} as const;

export const fontSizes = {
  tab: 10,
  badge: 11,
  caption: 12,
  body: 14,
  heading: 15,
  title: 23,
} as const;

export interface TextVariantStyle {
  fontSize: number;
  lineHeight: number;
  fontWeight: (typeof fontWeights)[keyof typeof fontWeights];
}

export const textVariants = {
  title: { fontSize: fontSizes.title, lineHeight: 28, fontWeight: fontWeights.bold },
  heading: { fontSize: fontSizes.heading, lineHeight: 22, fontWeight: fontWeights.bold },
  body: { fontSize: fontSizes.body, lineHeight: 21, fontWeight: fontWeights.regular },
  caption: { fontSize: fontSizes.caption, lineHeight: 18, fontWeight: fontWeights.regular },
  label: { fontSize: fontSizes.caption, lineHeight: 16, fontWeight: fontWeights.bold },
  overline: { fontSize: fontSizes.caption, lineHeight: 16, fontWeight: fontWeights.bold },
  button: { fontSize: fontSizes.body, lineHeight: 20, fontWeight: fontWeights.bold },
  badge: { fontSize: fontSizes.badge, lineHeight: 14, fontWeight: fontWeights.bold },
  tab: { fontSize: fontSizes.tab, lineHeight: 14, fontWeight: fontWeights.regular },
} as const satisfies Record<string, TextVariantStyle>;

export type TextVariant = keyof typeof textVariants;

export const typography = {
  fontWeights,
  fontSizes,
  variants: textVariants,
  /** Upper bound for system text scaling, so layouts stay usable at the largest accessibility sizes. */
  maxFontSizeMultiplier: 2,
} as const;
