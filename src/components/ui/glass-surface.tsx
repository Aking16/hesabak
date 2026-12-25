import { BlurView } from 'expo-blur';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useReduceTransparency } from '@/hooks/use-reduce-transparency';
import { resolveScheme } from '@/theme/native-colors';
import {
  ANDROID_BLUR_REDUCTION_FACTOR,
  getGlassTokens,
  shouldUseBlur,
  type GlassTier,
} from '@/theme/glass';

import { GradientFill } from './gradient-fill';
import { useGlassCanvas } from './glass-context';

export type GlassSurfaceRadius = 'chip' | 'control' | 'card' | 'hero' | 'sheet' | 'pill' | 'none';

const RADIUS_CLASS: Record<GlassSurfaceRadius, string> = {
  chip: 'rounded-chip',
  control: 'rounded-control',
  card: 'rounded-card',
  hero: 'rounded-hero',
  sheet: 'rounded-sheet',
  pill: 'rounded-pill',
  none: '',
};

const TINT_CLASS = {
  glass: 'bg-glass',
  raised: 'bg-glass-raised',
  sunken: 'bg-glass-sunken',
} as const;

const SOLID_CLASS = {
  glass: 'bg-surface',
  raised: 'bg-surface-raised',
  sunken: 'bg-surface-sunken',
} as const;

export type GlassSurfaceProps = ViewProps & {
  tier?: GlassTier;
  variant?: keyof typeof TINT_CLASS;
  radius?: GlassSurfaceRadius;
  /** Decorative gradient wash. Defaults on for hero cards and raised panels. */
  sheen?: boolean;
  className?: string;
};

/**
 * Translucent frosted-glass container with a hairline border and optional
 * top-sheen wash. On Android API 31+ it blurs the screen's `GlassCanvas`
 * backdrop via the context target ref; elsewhere it uses a translucent tint.
 * Reduce Transparency swaps in an opaque solid surface.
 */
export function GlassSurface({
  tier = 'card',
  variant = 'glass',
  radius = 'card',
  sheen,
  className,
  style,
  children,
  ...rest
}: GlassSurfaceProps) {
  const scheme = resolveScheme(useColorScheme());
  const canvas = useGlassCanvas();
  const reduceTransparency = useReduceTransparency();
  const tokens = getGlassTokens(scheme);
  // Android needs API 31+ and a mounted BlurTargetView; iOS and web blur without one.
  const hasTarget = Platform.OS === 'android' ? canvas?.blurReady === true : true;
  const androidApiLevel =
    Platform.OS === 'android' ? Number(Platform.Version) : undefined;
  const useBlur = shouldUseBlur({
    platform: Platform.OS,
    hasTarget,
    reduceTransparency,
    androidApiLevel,
  });
  const showSheen =
    !reduceTransparency &&
    (sheen ?? (tier === 'hero' || (tier === 'chrome' && variant === 'raised')));

  return (
    <View
      {...rest}
      className={[
        'relative overflow-hidden border',
        reduceTransparency ? 'border-border' : 'border-hairline',
        RADIUS_CLASS[radius],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={[{ borderCurve: 'continuous' }, style]}>
      {useBlur ? (
        <BlurView
          pointerEvents="none"
          tint={tokens.blurTint}
          intensity={tokens.blurIntensity[tier]}
          blurTarget={Platform.OS === 'android' && hasTarget ? canvas?.blurTargetRef : undefined}
          blurMethod="dimezisBlurViewSdk31Plus"
          blurReductionFactor={ANDROID_BLUR_REDUCTION_FACTOR}
          style={StyleSheet.absoluteFill}
          testID={`glass-blur-${tier}`}
        />
      ) : null}
      <View
        pointerEvents="none"
        testID="glass-tint"
        className={
          reduceTransparency
            ? SOLID_CLASS[variant]
            : useBlur
              ? TINT_CLASS[variant]
              : undefined
        }
        style={[
          StyleSheet.absoluteFill,
          !reduceTransparency && !useBlur ? { backgroundColor: tokens.fallbackTint } : null,
        ]}
      />
      {showSheen ? (
        <GradientFill
          pointerEvents="none"
          tone={tier === 'hero' ? 'heroSheen' : 'cardSheen'}
          style={StyleSheet.absoluteFill}
          testID="glass-sheen"
        />
      ) : null}
      {children}
    </View>
  );
}
