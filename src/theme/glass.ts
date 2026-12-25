/**
 * Glass rendering tokens shared by `GlassSurface`, `GlassCanvas` and chrome.
 * Blur intensity is a 1–100 value consumed by expo-blur's `BlurView`.
 */

import type { BlurTint } from 'expo-blur';

import { resolveScheme, type ThemeScheme } from './native-colors';

export type GlassTier = 'card' | 'hero' | 'chrome';

export type GlassSchemeTokens = {
  blurIntensity: Record<GlassTier, number>;
  blurTint: BlurTint;
  /** Opaque-ish tint used when blur is unavailable (old Android, no target). */
  fallbackTint: string;
};

export const glassTokens: Record<ThemeScheme, GlassSchemeTokens> = {
  light: {
    blurIntensity: { card: 46, hero: 60, chrome: 78 },
    blurTint: 'light',
    fallbackTint: 'rgba(255, 255, 255, 0.88)',
  },
  dark: {
    blurIntensity: { card: 54, hero: 68, chrome: 82 },
    blurTint: 'dark',
    fallbackTint: 'rgba(11, 11, 18, 0.82)',
  },
};

/** expo-blur divides Android intensity by this value to match iOS density. */
export const ANDROID_BLUR_REDUCTION_FACTOR = 3.5;

/** Android blur target support starts at Android 12 (API 31). */
export const ANDROID_BLUR_MIN_API_LEVEL = 31;

export function getGlassTokens(scheme: Parameters<typeof resolveScheme>[0]): GlassSchemeTokens {
  return glassTokens[resolveScheme(scheme)];
}

export type BlurAvailabilityInput = {
  platform: string;
  hasTarget: boolean;
  reduceTransparency: boolean;
  /** Android API level; older releases use the translucent fallback tint. */
  androidApiLevel?: number;
};

/**
 * Web and iOS can blur without an explicit target (CSS backdrop-filter / native
 * blur). Android only blurs on API 31+ when a `BlurTargetView` ref exists;
 * otherwise it uses the translucent fallback tint. Reduce Transparency always
 * wins.
 */
export function shouldUseBlur({
  platform,
  hasTarget,
  reduceTransparency,
  androidApiLevel = 0,
}: BlurAvailabilityInput): boolean {
  if (reduceTransparency) return false;
  if (platform === 'android') {
    return hasTarget && androidApiLevel >= ANDROID_BLUR_MIN_API_LEVEL;
  }
  return true;
}
