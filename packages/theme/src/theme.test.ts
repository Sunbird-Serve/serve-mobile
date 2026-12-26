import { describe, expect, it } from '@jest/globals';
import {
  colors,
  layout,
  palette,
  radii,
  spacing,
  states,
  textVariants,
  theme,
  typography,
} from './index';

/** WCAG 2.x relative luminance and contrast ratio. */
function luminance(hex: string): number {
  const value = parseInt(hex.slice(1), 16);
  const channel = (shift: number) => {
    const c = ((value >> shift) & 255) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0);
}
function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe('theme tokens', () => {
  it('exposes every token group from one object', () => {
    expect(Object.keys(theme).sort()).toEqual(
      [
        'borderWidths',
        'colors',
        'elevation',
        'layout',
        'palette',
        'radii',
        'spacing',
        'states',
        'typography',
      ].sort(),
    );
  });

  it('uses the four official logo colours as the brand palette', () => {
    expect(colors.brand).toEqual({
      blue: '#084783',
      orange: '#ed7900',
      amber: '#ffa500',
      brown: '#874200',
    });
  });

  it('uses the approved error colour as a semantic colour, separate from the brand palette', () => {
    expect(colors.text.error).toBe('#b42318');
    expect(colors.border.error).toBe('#b42318');
    expect(Object.values(colors.brand)).not.toContain(colors.text.error);
    expect(colors.text.error).not.toBe(colors.text.attention);
  });

  it('defines only valid hex colours', () => {
    for (const value of Object.values(palette)) expect(value).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('keeps semantic colours inside the palette', () => {
    const allowed = new Set<string>(Object.values(palette));
    const walk = (node: unknown): void => {
      if (typeof node === 'string') expect(allowed.has(node)).toBe(true);
      else if (node && typeof node === 'object') Object.values(node).forEach(walk);
    };
    walk(colors);
  });
});

describe('scales', () => {
  it('spacing is a 4-point scale in ascending order', () => {
    const values = Object.values(spacing);
    expect([...values].sort((a, b) => a - b)).toEqual(values);
    for (const value of values) expect(value % 4).toBe(0);
  });

  it('radii ascend', () => {
    const values = Object.values(radii);
    expect([...values].sort((a, b) => a - b)).toEqual(values);
  });

  it('text variants have a line height larger than the font size', () => {
    for (const variant of Object.values(textVariants))
      expect(variant.lineHeight).toBeGreaterThan(variant.fontSize);
  });

  it('keeps body text at 14 and allows system text scaling up to a bound', () => {
    expect(textVariants.body.fontSize).toBe(14);
    expect(typography.maxFontSizeMultiplier).toBeGreaterThanOrEqual(1.5);
  });

  it('meets the minimum touch target and keeps disabled content visible', () => {
    expect(layout.minTouchTarget).toBeGreaterThanOrEqual(44);
    expect(states.disabledOpacity).toBeGreaterThanOrEqual(0.4);
    expect(states.pressedOpacity).toBeLessThan(1);
  });
});

describe('colour contrast (WCAG AA)', () => {
  const textPairs: [string, string, string][] = [
    ['primary text on screen', colors.text.primary, colors.surface.screen],
    ['primary text on card', colors.text.primary, colors.surface.card],
    ['secondary text on screen', colors.text.secondary, colors.surface.screen],
    ['secondary text on card', colors.text.secondary, colors.surface.card],
    ['secondary text on tint', colors.text.secondary, colors.surface.tint],
    ['brand text on screen', colors.text.brand, colors.surface.screen],
    ['brand text on card', colors.text.brand, colors.surface.card],
    ['brand text on tint', colors.text.brand, colors.surface.tint],
    ['inverse text on brand', colors.text.inverse, colors.surface.brand],
    ['muted inverse text on brand', colors.text.inverseMuted, colors.surface.brand],
    ['primary button', colors.action.primary.text, colors.action.primary.background],
    ['secondary button', colors.action.secondary.text, colors.action.secondary.background],
    ['neutral badge', colors.status.neutral.text, colors.status.neutral.background],
    ['brand badge', colors.status.brand.text, colors.status.brand.background],
    ['attention badge', colors.status.attention.text, colors.status.attention.background],
    ['success badge', colors.status.success.text, colors.status.success.background],
    ['success text on screen', colors.text.success, colors.surface.screen],
    ['error text on screen', colors.text.error, colors.surface.screen],
    ['error text on card', colors.text.error, colors.surface.card],
    ['error text on tint', colors.text.error, colors.surface.tint],
    ['error badge', colors.status.error.text, colors.status.error.background],
  ];

  it.each(textPairs)('%s has at least 4.5:1', (_name, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });

  it('text input borders are visible (3:1 against the field)', () => {
    expect(contrast(colors.border.field, colors.surface.field)).toBeGreaterThanOrEqual(3);
  });
});
