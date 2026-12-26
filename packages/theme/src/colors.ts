/**
 * Brand and neutral colour primitives, then semantic colours built from them.
 * Sources: docs/design/Serve-prototype-v0.2.html and docs/design/serve-logo-vector.svg.
 * See docs/design/README.md for where each value comes from and where it differs.
 */

/** Primitives. Use semantic colours in components, not these directly. */
export const palette = {
  // Brand (the four colours of the official logo)
  blue: '#084783',
  orange: '#ed7900',
  amber: '#ffa500',
  brown: '#874200',
  // Neutrals and tints (from the prototype)
  white: '#ffffff',
  ink: '#1c2938',
  /** Prototype value is #64748b. Darkened to meet WCAG AA on the screen and tint backgrounds. */
  slate: '#5b6b80',
  mist: '#f7f8fa',
  tint: '#eaf1f8',
  line: '#dce3ea',
  lineSoft: '#e1e6ed',
  lineStrong: '#b5c9dc',
  /** Not in the prototype. Input outlines at #dce3ea are only 1.3:1, so fields use this (3.4:1 on white). */
  steel: '#7b8ca1',
  ice: '#dce9f7',
  sand: '#fff2e2',
  green: '#237a50',
  /** Error. Specified by the maintainer after the device review (not in the prototype). Not a brand colour. */
  red: '#b42318',
} as const;

export const colors = {
  brand: {
    blue: palette.blue,
    orange: palette.orange,
    amber: palette.amber,
    brown: palette.brown,
  },
  text: {
    primary: palette.ink,
    secondary: palette.slate,
    brand: palette.blue,
    inverse: palette.white,
    inverseMuted: palette.ice,
    attention: palette.brown,
    success: palette.green,
    error: palette.red,
  },
  surface: {
    screen: palette.mist,
    card: palette.white,
    tint: palette.tint,
    brand: palette.blue,
    attention: palette.sand,
    field: palette.white,
  },
  border: {
    default: palette.line,
    card: palette.lineSoft,
    outline: palette.lineStrong,
    field: palette.steel,
    focus: palette.blue,
    success: palette.green,
    attention: palette.brown,
    error: palette.red,
  },
  action: {
    primary: { background: palette.blue, text: palette.white },
    secondary: { background: palette.white, text: palette.blue, border: palette.lineStrong },
    text: { text: palette.blue },
  },
  status: {
    neutral: { background: palette.tint, text: palette.ink },
    brand: { background: palette.blue, text: palette.white },
    attention: { background: palette.sand, text: palette.brown },
    success: { background: palette.white, text: palette.green, border: palette.green },
    error: { background: palette.white, text: palette.red, border: palette.red },
  },
} as const;

export type Colors = typeof colors;
