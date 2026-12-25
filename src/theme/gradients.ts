/**
 * Gradient tokens for "Nocturne Glass" / "Daylight Glass".
 *
 * expo-linear-gradient accepts colour strings directly, so gradients live in
 * TS rather than CSS variables. Components must consume these tokens through
 * `GradientFill` instead of writing raw stop arrays.
 */

import type { ColorSchemeName } from 'react-native';

import { resolveScheme, type ThemeScheme } from './native-colors';

export type GradientStops = readonly [string, string, ...string[]];

export type GradientPoint = { x: number; y: number };

export type GradientSpec = {
  colors: GradientStops;
  locations?: readonly [number, number, ...number[]];
  start: GradientPoint;
  end: GradientPoint;
};

export type OrbitColors = {
  amethyst: string;
  indigo: string;
  rose: string;
  baseGlow: string;
};

export type ThemeGradients = {
  /** Primary actions and active states. White text passes on every stop. */
  primary: GradientSpec;
  /** Destructive actions. White text passes on every stop. */
  destructive: GradientSpec;
  /** Decorative wash for hero glass cards. */
  heroSheen: GradientSpec;
  /** Subtle top-start highlight for smaller glass cards. */
  cardSheen: GradientSpec;
  /** Top specular edge on glass panels. */
  edgeHighlight: GradientSpec;
  /** SVG radial glow colours for the orbital backdrop. */
  orbit: OrbitColors;
};

const HORIZONTAL_START: GradientPoint = { x: 0, y: 0.5 };
const HORIZONTAL_END: GradientPoint = { x: 1, y: 0.5 };

export const gradients: Record<ThemeScheme, ThemeGradients> = {
  light: {
    primary: {
      colors: ['#7C3AED', '#5B4BE8', '#4F46E5'],
      locations: [0, 0.5, 1],
      start: HORIZONTAL_START,
      end: HORIZONTAL_END,
    },
    destructive: {
      colors: ['#BE185D', '#BE123C'],
      locations: [0, 1],
      start: HORIZONTAL_START,
      end: HORIZONTAL_END,
    },
    heroSheen: {
      colors: ['rgba(124, 58, 237, 0.18)', 'rgba(79, 70, 229, 0.1)', 'rgba(124, 58, 237, 0)'],
      locations: [0, 0.55, 1],
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
    cardSheen: {
      colors: ['rgba(255, 255, 255, 0.46)', 'rgba(255, 255, 255, 0.08)', 'rgba(255, 255, 255, 0)'],
      locations: [0, 0.55, 1],
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
    edgeHighlight: {
      colors: ['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0.9)', 'rgba(255, 255, 255, 0)'],
      locations: [0, 0.5, 1],
      start: HORIZONTAL_START,
      end: HORIZONTAL_END,
    },
    orbit: {
      amethyst: '#8B5CF6',
      indigo: '#6366F1',
      rose: '#EC4899',
      baseGlow: '#FFFFFF',
    },
  },
  dark: {
    primary: {
      colors: ['#7C3AED', '#5B4BE8', '#4F46E5'],
      locations: [0, 0.5, 1],
      start: HORIZONTAL_START,
      end: HORIZONTAL_END,
    },
    destructive: {
      colors: ['#BE185D', '#BE123C'],
      locations: [0, 1],
      start: HORIZONTAL_START,
      end: HORIZONTAL_END,
    },
    heroSheen: {
      colors: ['rgba(124, 58, 237, 0.18)', 'rgba(79, 70, 229, 0.1)', 'rgba(11, 11, 18, 0)'],
      locations: [0, 0.55, 1],
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
    cardSheen: {
      colors: ['rgba(255, 255, 255, 0.08)', 'rgba(255, 255, 255, 0.02)', 'rgba(255, 255, 255, 0)'],
      locations: [0, 0.55, 1],
      start: { x: 0, y: 0 },
      end: { x: 1, y: 1 },
    },
    edgeHighlight: {
      colors: ['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0.38)', 'rgba(255, 255, 255, 0)'],
      locations: [0, 0.5, 1],
      start: HORIZONTAL_START,
      end: HORIZONTAL_END,
    },
    orbit: {
      amethyst: '#8B5CF6',
      indigo: '#6366F1',
      rose: '#EC4899',
      baseGlow: '#7C3AED',
    },
  },
};

export function getGradients(scheme: ColorSchemeName | null | undefined): ThemeGradients {
  return gradients[resolveScheme(scheme)];
}

/**
 * Returns the gradient's start/end points mirrored for right-to-left reading
 * direction. Only the horizontal axis is flipped; vertical stops stay put.
 */
export function directionAwarePoints(
  start: GradientPoint,
  end: GradientPoint,
  isRtl: boolean
): { start: GradientPoint; end: GradientPoint } {
  if (!isRtl) return { start, end };
  return {
    start: { x: 1 - start.x, y: start.y },
    end: { x: 1 - end.x, y: end.y },
  };
}
