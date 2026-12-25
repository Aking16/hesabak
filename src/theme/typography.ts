/**
 * Typography scale mirror of the `@theme` text-* keys in `src/global.css`
 * (DESIGN_SYSTEM.md §2.3). `AppText` and form inputs apply these numeric
 * metrics × the app font-size multiplier; React Native then composes the OS
 * font scale on top (unless the user disabled it at OS level).
 *
 * Parity with `src/global.css` is checked by `tokens-test.ts`.
 */

import type { Locale } from '@/lib/i18n/types';
import type { FontScale } from '@/lib/settings/types';

export const TYPOGRAPHY_ROLES = {
  display: { fontSize: 34, lineHeight: 44 },
  hero: { fontSize: 40, lineHeight: 52 },
  'hero-unit': { fontSize: 24, lineHeight: 32 },
  title: { fontSize: 24, lineHeight: 34 },
  heading: { fontSize: 18, lineHeight: 28 },
  body: { fontSize: 16, lineHeight: 24 },
  'row-title': { fontSize: 15, lineHeight: 22 },
  label: { fontSize: 14, lineHeight: 22 },
  meta: { fontSize: 13, lineHeight: 20 },
  caption: { fontSize: 12, lineHeight: 18 },
  'money-row': { fontSize: 16, lineHeight: 24 },
} as const;

export type TypographyRole = keyof typeof TYPOGRAPHY_ROLES;

/** Persian body copy uses a taller line box (26) than Latin (24). */
export const BODY_LINE_HEIGHT_FA = 26;

export const FONT_SCALE_MULTIPLIERS: Record<FontScale, number> = {
  small: 0.9,
  medium: 1,
  large: 1.15,
};

export type TypographyMetrics = {
  fontSize: number;
  lineHeight: number;
};

function roundToHundredth(value: number): number {
  return Math.round(value * 100) / 100;
}

export function fontScaleMultiplier(fontScale: FontScale): number {
  return FONT_SCALE_MULTIPLIERS[fontScale];
}

export function typographyMetrics(
  role: TypographyRole,
  fontScale: FontScale = 'medium',
  locale: Locale = 'en'
): TypographyMetrics {
  const base = TYPOGRAPHY_ROLES[role];
  const multiplier = fontScaleMultiplier(fontScale);
  const baseLineHeight =
    role === 'body' && locale === 'fa' ? BODY_LINE_HEIGHT_FA : base.lineHeight;

  return {
    fontSize: roundToHundredth(base.fontSize * multiplier),
    lineHeight: roundToHundredth(baseLineHeight * multiplier),
  };
}
