/** 4-point spacing scale. Prototype values of 5, 7, 9 and 13 map to the nearest step. */
export const spacing = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export type Spacing = keyof typeof spacing;
