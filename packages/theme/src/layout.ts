/**
 * Common layout dimensions. The prototype header is 54 high with a 44-high logo. After the physical-device
 * review the header logo was enlarged to 52 and the space around it reduced to 4 above and below.
 */
export const layout = {
  /** Minimum touch target (Android guideline is 48dp, iOS 44pt). */
  minTouchTarget: 48,
  screenPadding: 16,
  headerHeight: 60,
  headerLogoHeight: 52,
  welcomeLogoHeight: 112,
  iconSize: 22,
  /** Keeps content readable on tablets and landscape. */
  maxContentWidth: 560,
} as const;

/** Visual feedback conventions for interactive elements. */
export const states = {
  disabledOpacity: 0.5,
  pressedOpacity: 0.85,
} as const;
