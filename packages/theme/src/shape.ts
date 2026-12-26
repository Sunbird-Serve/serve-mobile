/** Corner radii. Prototype: pill 6, button and input 9, card 13, hero 16, progress bar 8. */
export const radii = {
  sm: 6,
  md: 9,
  lg: 13,
  xl: 16,
  full: 999,
} as const;

export const borderWidths = {
  none: 0,
  thin: 1,
  thick: 2,
} as const;

/**
 * Elevation. Cards and fields are flat with a border, as in the prototype. `raised` is for
 * elements that float above content (for example menus). Android uses `elevation`, iOS uses shadow.
 */
export const elevation = {
  none: {},
  raised: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
} as const;
