import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useOptionalI18n } from '@/lib/i18n';
import { getGradients } from '@/theme/gradients';
import { resolveScheme } from '@/theme/native-colors';

/**
 * Static orbital backdrop in the theme's amethyst / indigo / rose accents.
 * Rendered once per screen inside a `BlurTargetView`; pointer events are off
 * and nothing animates, so Reduce Motion has nothing to disable. Orbs mirror
 * horizontally when the locale is RTL.
 */
export function AuroraBackdrop() {
  const scheme = resolveScheme(useColorScheme());
  const orbit = getGradients(scheme).orbit;
  const i18n = useOptionalI18n();
  const isRtl = i18n?.isRtl ?? false;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = (name: string) => `aurora-${name}-${uid}`;

  const isDark = scheme === 'dark';
  const amethystPeak = isDark ? 0.28 : 0.16;
  const indigoPeak = isDark ? 0.24 : 0.14;
  const rosePeak = isDark ? 0.2 : 0.12;

  const mirror = (percent: number) => `${isRtl ? 100 - percent : percent}%`;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" testID="aurora-backdrop">
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={id('amethyst')} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={orbit.amethyst} stopOpacity={amethystPeak} />
            <Stop offset="55%" stopColor={orbit.amethyst} stopOpacity={amethystPeak * 0.35} />
            <Stop offset="100%" stopColor={orbit.amethyst} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={id('indigo')} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={orbit.indigo} stopOpacity={indigoPeak} />
            <Stop offset="60%" stopColor={orbit.indigo} stopOpacity={indigoPeak * 0.3} />
            <Stop offset="100%" stopColor={orbit.indigo} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={id('rose')} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={orbit.rose} stopOpacity={rosePeak} />
            <Stop offset="60%" stopColor={orbit.rose} stopOpacity={rosePeak * 0.28} />
            <Stop offset="100%" stopColor={orbit.rose} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        {/* Top-start amethyst halo behind the hero area. */}
        <Ellipse cx={mirror(78)} cy="4%" rx="72%" ry="26%" fill={`url(#${id('amethyst')})`} />
        {/* Mid-start indigo wash. */}
        <Ellipse cx={mirror(8)} cy="42%" rx="62%" ry="24%" fill={`url(#${id('indigo')})`} />
        {/* Lower-end rose halo. */}
        <Ellipse cx={mirror(82)} cy="88%" rx="58%" ry="22%" fill={`url(#${id('rose')})`} />
      </Svg>
    </View>
  );
}
