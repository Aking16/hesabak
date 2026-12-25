import {
  ANDROID_BLUR_MIN_API_LEVEL,
  ANDROID_BLUR_REDUCTION_FACTOR,
  getGlassTokens,
  glassTokens,
  shouldUseBlur,
} from '../glass';

describe('glass tokens', () => {
  it.each(['light', 'dark'] as const)(
    '%s: blur intensities are valid and ordered by elevation tier',
    (scheme) => {
      const tokens = glassTokens[scheme];
      expect(tokens.blurTint).toBe(scheme);
      for (const intensity of Object.values(tokens.blurIntensity)) {
        expect(Number.isInteger(intensity)).toBe(true);
        expect(intensity).toBeGreaterThan(0);
        expect(intensity).toBeLessThanOrEqual(100);
      }
      expect(tokens.blurIntensity.chrome).toBeGreaterThan(
        tokens.blurIntensity.hero
      );
      expect(tokens.blurIntensity.hero).toBeGreaterThan(
        tokens.blurIntensity.card
      );
      expect(tokens.fallbackTint).toMatch(/^rgba\(\d+, \d+, \d+, [\d.]+\)$/);
    }
  );

  it('resolves colour schemes with light as the fallback', () => {
    expect(getGlassTokens(null)).toBe(glassTokens.light);
    expect(getGlassTokens(undefined)).toBe(glassTokens.light);
    expect(getGlassTokens('light')).toBe(glassTokens.light);
    expect(getGlassTokens('dark')).toBe(glassTokens.dark);
  });

  it('matches expo-blur Android reduction density', () => {
    expect(ANDROID_BLUR_REDUCTION_FACTOR).toBeGreaterThan(1);
  });
});

describe('shouldUseBlur', () => {
  it('always refuses blur when Reduce Transparency is on', () => {
    for (const platform of ['ios', 'android', 'web']) {
      for (const hasTarget of [true, false]) {
        expect(
          shouldUseBlur({ platform, hasTarget, reduceTransparency: true })
        ).toBe(false);
      }
    }
  });

  it('allows blur on iOS and web with or without an explicit target', () => {
    for (const platform of ['ios', 'web']) {
      for (const hasTarget of [true, false]) {
        expect(
          shouldUseBlur({ platform, hasTarget, reduceTransparency: false })
        ).toBe(true);
      }
    }
  });

  it('requires Android API 31+ and a mounted BlurTargetView on Android', () => {
    expect(
      shouldUseBlur({
        platform: 'android',
        hasTarget: true,
        reduceTransparency: false,
        androidApiLevel: ANDROID_BLUR_MIN_API_LEVEL,
      })
    ).toBe(true);
    expect(
      shouldUseBlur({
        platform: 'android',
        hasTarget: true,
        reduceTransparency: false,
        androidApiLevel: ANDROID_BLUR_MIN_API_LEVEL - 1,
      })
    ).toBe(false);
    expect(
      shouldUseBlur({
        platform: 'android',
        hasTarget: false,
        reduceTransparency: false,
        androidApiLevel: ANDROID_BLUR_MIN_API_LEVEL,
      })
    ).toBe(false);
    expect(
      shouldUseBlur({
        platform: 'android',
        hasTarget: true,
        reduceTransparency: false,
      })
    ).toBe(false);
  });
});
