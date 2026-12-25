import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { nativeColors, type AppColors } from '../native-colors';

const CSS_PATH = join(__dirname, '..', '..', 'global.css');

type Rgb = [number, number, number];

function parseCssVariables(block: string): Record<string, string> {
  const vars: Record<string, string> = {};
  const pattern = /--([a-z0-9-]+)\s*:\s*([^;]+);/g;
  let match = pattern.exec(block);
  while (match) {
    vars[match[1]] = match[2].trim();
    match = pattern.exec(block);
  }
  return vars;
}

function loadCssThemes(): { light: Record<string, string>; dark: Record<string, string> } {
  const css = readFileSync(CSS_PATH, 'utf8');
  const lightMatch = css.match(/:root\s*\{([^}]*)\}/);
  const darkMatch = css.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([^}]*)\}/);
  if (!lightMatch || !darkMatch) {
    throw new Error('Could not locate light/dark :root token blocks in src/global.css');
  }
  return {
    light: parseCssVariables(lightMatch[1]),
    dark: parseCssVariables(darkMatch[1]),
  };
}

function rgbToHex([r, g, b]: Rgb): string {
  return `#${[r, g, b]
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}

function channels(value: string, name: string): Rgb {
  const parts = value.split(/\s+/).map((part) => Number(part));
  if (parts.length !== 3 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    throw new Error(`Invalid RGB channel triple for --${name}: "${value}"`);
  }
  return parts as Rgb;
}

function hexToRgb(hex: string): Rgb {
  const match = hex.match(/^#([0-9a-f]{6})$/i);
  if (!match) throw new Error(`Invalid hex colour: ${hex}`);
  const value = match[1];
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ];
}

function rgbaToTuple(value: string): [number, number, number, number] {
  const match = value.match(/^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)$/);
  if (!match) throw new Error(`Invalid rgba colour: ${value}`);
  return [Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4])];
}

type SolidKey = Exclude<
  keyof AppColors,
  'primarySoft' | 'incomeSoft' | 'expenseSoft' | 'warningSoft' | 'chart'
>;

const SOLID_TOKENS: { key: SolidKey; cssVar: string }[] = [
  { key: 'background', cssVar: 'background' },
  { key: 'surface', cssVar: 'surface' },
  { key: 'surfaceRaised', cssVar: 'surface-raised' },
  { key: 'surfaceSunken', cssVar: 'surface-sunken' },
  { key: 'border', cssVar: 'border' },
  { key: 'borderStrong', cssVar: 'border-strong' },
  { key: 'text', cssVar: 'text' },
  { key: 'textMuted', cssVar: 'text-muted' },
  { key: 'primary', cssVar: 'primary' },
  { key: 'primaryForeground', cssVar: 'primary-foreground' },
  { key: 'income', cssVar: 'income' },
  { key: 'expense', cssVar: 'expense' },
  { key: 'transfer', cssVar: 'transfer' },
  { key: 'warning', cssVar: 'warning' },
  { key: 'overBudget', cssVar: 'over-budget' },
  { key: 'incomeAccent', cssVar: 'income-accent' },
  { key: 'expenseAccent', cssVar: 'expense-accent' },
  { key: 'warningAccent', cssVar: 'warning-accent' },
];

const SOFT_TOKENS: {
  key: keyof Pick<AppColors, 'primarySoft' | 'incomeSoft' | 'expenseSoft' | 'warningSoft'>;
  base: SolidKey;
}[] = [
  { key: 'primarySoft', base: 'primary' },
  { key: 'incomeSoft', base: 'income' },
  { key: 'expenseSoft', base: 'expense' },
  { key: 'warningSoft', base: 'warning' },
];

const CHART_CSS_COUNT = 6;

function luminance(hex: string): number {
  const channels = hexToRgb(hex).map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(foreground: string, background: string): number {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('design tokens', () => {
  it('keeps src/global.css and native-colors.ts in parity for light and dark', () => {
    const cssThemes = loadCssThemes();

    for (const scheme of ['light', 'dark'] as const) {
      const css = cssThemes[scheme];
      const ts = nativeColors[scheme];

      for (const { key, cssVar } of SOLID_TOKENS) {
        expect({
          scheme,
          key,
          css: rgbToHex(channels(css[cssVar], cssVar)),
        }).toEqual({ scheme, key, css: ts[key] });
      }

      expect(ts.chart).toHaveLength(CHART_CSS_COUNT);
      ts.chart.forEach((expected, index) => {
        const cssVar = `chart-${index + 1}`;
        expect({
          scheme,
          cssVar,
          css: rgbToHex(channels(css[cssVar], cssVar)),
        }).toEqual({ scheme, cssVar, css: expected });
      });

      for (const { key, base } of SOFT_TOKENS) {
        const baseRgb = hexToRgb(ts[base]);
        expect({ scheme, key, ts: rgbaToTuple(ts[key]) }).toEqual({
          scheme,
          key,
          ts: [...baseRgb, 0.12],
        });
      }

      // Every colour channel variable in CSS must be mirrored in TS.
      const expectedCssVars = [
        ...SOLID_TOKENS.map((token) => token.cssVar),
        ...Array.from({ length: CHART_CSS_COUNT }, (_, index) => `chart-${index + 1}`),
      ].sort();
      expect(Object.keys(css).sort()).toEqual(expectedCssVars);
    }
  });

  it('defines @theme inline colour mappings for every semantic token', () => {
    const css = readFileSync(CSS_PATH, 'utf8');
    const themeInline = css.match(/@theme inline\s*\{([\s\S]*?)\n\}/);
    expect(themeInline).not.toBeNull();
    const vars = parseCssVariables(themeInline![1]);

    const expected: Record<string, string> = {
      'color-background': 'rgb(var(--background))',
      'color-surface': 'rgb(var(--surface))',
      'color-surface-raised': 'rgb(var(--surface-raised))',
      'color-surface-sunken': 'rgb(var(--surface-sunken))',
      'color-border': 'rgb(var(--border))',
      'color-border-strong': 'rgb(var(--border-strong))',
      'color-text': 'rgb(var(--text))',
      'color-text-muted': 'rgb(var(--text-muted))',
      'color-primary': 'rgb(var(--primary))',
      'color-primary-foreground': 'rgb(var(--primary-foreground))',
      'color-income': 'rgb(var(--income))',
      'color-expense': 'rgb(var(--expense))',
      'color-transfer': 'rgb(var(--transfer))',
      'color-warning': 'rgb(var(--warning))',
      'color-over-budget': 'rgb(var(--over-budget))',
      'color-primary-soft': 'rgb(var(--primary) / 0.12)',
      'color-income-soft': 'rgb(var(--income) / 0.12)',
      'color-expense-soft': 'rgb(var(--expense) / 0.12)',
      'color-warning-soft': 'rgb(var(--warning) / 0.12)',
      'color-income-accent': 'rgb(var(--income-accent))',
      'color-expense-accent': 'rgb(var(--expense-accent))',
      'color-warning-accent': 'rgb(var(--warning-accent))',
    };

    for (const [name, value] of Object.entries(expected)) {
      expect({ name, value: vars[name] }).toEqual({ name, value });
    }
  });
});

type SolidColorKey = SolidKey;

describe('contrast ratios (WCAG 2.2)', () => {
  const surfaces: { key: SolidColorKey; label: string }[] = [
    { key: 'background', label: 'background' },
    { key: 'surface', label: 'surface' },
    { key: 'surfaceRaised', label: 'surface-raised' },
    { key: 'surfaceSunken', label: 'surface-sunken' },
  ];

  for (const scheme of ['light', 'dark'] as const) {
    const palette = nativeColors[scheme];

    it(`${scheme}: ink tokens are at least 4.5:1 on every surface`, () => {
      for (const token of ['text', 'textMuted', 'primary'] as const) {
        for (const surface of surfaces) {
          const ratio = contrast(palette[token], palette[surface.key]);
          expect({
            scheme,
            token,
            surface: surface.label,
            passes: ratio >= 4.5,
          }).toEqual({ scheme, token, surface: surface.label, passes: true });
        }
      }
    });

    it(`${scheme}: money and state tokens are at least 4.5:1 on canvas/surface and 3:1 on sunken tracks`, () => {
      const semanticTokens: SolidColorKey[] = [
        'income',
        'expense',
        'transfer',
        'warning',
        'overBudget',
      ];
      for (const token of semanticTokens) {
        for (const surface of surfaces) {
          const isSunken = surface.key === 'surfaceSunken';
          const minimum = isSunken ? 3 : 4.5;
          const ratio = contrast(palette[token], palette[surface.key]);
          expect({
            scheme,
            token,
            surface: surface.label,
            passes: ratio >= minimum,
          }).toEqual({ scheme, token, surface: surface.label, passes: true });
        }
      }
    });

    it(`${scheme}: primary foreground is at least 4.5:1 on primary`, () => {
      expect(contrast(palette.primaryForeground, palette.primary)).toBeGreaterThanOrEqual(4.5);
    });

    it(`${scheme}: functional borders are at least 3:1 on every surface`, () => {
      for (const surface of surfaces) {
        const ratio = contrast(palette.borderStrong, palette[surface.key]);
        expect({
          scheme,
          surface: surface.label,
          passes: ratio >= 3,
        }).toEqual({ scheme, surface: surface.label, passes: true });
      }
    });

    it(`${scheme}: chart palette colours are at least 3.2:1 on surface`, () => {
      for (const [index, colour] of palette.chart.entries()) {
        const ratio = contrast(colour, palette.surface);
        expect({
          scheme,
          chart: index + 1,
          passes: ratio >= 3.2,
        }).toEqual({ scheme, chart: index + 1, passes: true });
      }
    });
  }
});
