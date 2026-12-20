import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  BODY_LINE_HEIGHT_FA,
  FONT_SCALE_MULTIPLIERS,
  TYPOGRAPHY_ROLES,
  typographyMetrics,
  type TypographyRole,
} from '../typography';

const CSS_PATH = join(__dirname, '..', '..', 'global.css');

function cssTypographyTokens(): Record<string, string> {
  const css = readFileSync(CSS_PATH, 'utf8');
  const themeBlock = css.match(/@theme\s*\{([\s\S]*?)\n\}/);
  if (!themeBlock) throw new Error('Could not locate @theme block in src/global.css');

  const vars: Record<string, string> = {};
  const pattern = /--text-([a-z-]+)(--line-height)?\s*:\s*([^;]+);/g;
  let match = pattern.exec(themeBlock[1]);
  while (match) {
    vars[`${match[1]}${match[2] ?? ''}`] = match[3].trim();
    match = pattern.exec(themeBlock[1]);
  }
  return vars;
}

function remToPx(value: string): number {
  const match = value.match(/^([\d.]+)rem$/);
  if (!match) throw new Error(`Expected rem value, got "${value}"`);
  return Number(match[1]) * 16;
}

describe('typography tokens', () => {
  it('AC-3: mirrors every text role in src/global.css', () => {
    const css = cssTypographyTokens();

    for (const [role, metrics] of Object.entries(TYPOGRAPHY_ROLES) as [
      TypographyRole,
      { fontSize: number; lineHeight: number },
    ][]) {
      expect({
        role,
        fontSize: remToPx(css[role]),
        lineHeight: remToPx(css[`${role}--line-height`]),
      }).toEqual({
        role,
        fontSize: metrics.fontSize,
        lineHeight: metrics.lineHeight,
      });
    }
  });

  it('AC-3: uses the 0.9 / 1.0 / 1.15 font-size multipliers', () => {
    expect(FONT_SCALE_MULTIPLIERS).toEqual({
      small: 0.9,
      medium: 1,
      large: 1.15,
    });
  });

  it('AC-3: scales font size and line height per role, locale and setting', () => {
    expect(typographyMetrics('body', 'medium', 'en')).toEqual({
      fontSize: 16,
      lineHeight: 24,
    });
    expect(typographyMetrics('body', 'medium', 'fa')).toEqual({
      fontSize: 16,
      lineHeight: BODY_LINE_HEIGHT_FA,
    });
    expect(typographyMetrics('body', 'large', 'en')).toEqual({
      fontSize: 18.4,
      lineHeight: 27.6,
    });
    expect(typographyMetrics('label', 'large', 'en')).toEqual({
      fontSize: 16.1,
      lineHeight: 25.3,
    });
    expect(typographyMetrics('body', 'small', 'en')).toEqual({
      fontSize: 14.4,
      lineHeight: 21.6,
    });
    expect(typographyMetrics('title', 'large', 'en')).toEqual({
      fontSize: 27.6,
      lineHeight: 39.1,
    });
    expect(typographyMetrics('heading', 'small', 'fa')).toEqual({
      fontSize: 16.2,
      lineHeight: 25.2,
    });
    // Defaults to medium / English metrics when omitted.
    expect(typographyMetrics('money-row')).toEqual({
      fontSize: 16,
      lineHeight: 24,
    });
  });

  it('AC-3: composes the app multiplier on top of the unscaled base so OS scaling still applies', () => {
    const medium = typographyMetrics('body', 'medium', 'en');
    const large = typographyMetrics('body', 'large', 'en');
    expect(large.fontSize).toBeCloseTo(medium.fontSize * 1.15, 5);
    expect(large.lineHeight).toBeCloseTo(medium.lineHeight * 1.15, 5);
  });
});
