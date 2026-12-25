import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { useOptionalI18n } from '@/lib/i18n';
import {
  directionAwarePoints,
  getGradients,
  type GradientSpec,
} from '@/theme/gradients';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { resolveScheme } from '@/theme/native-colors';

export type GradientTone = 'primary' | 'destructive' | 'heroSheen' | 'cardSheen' | 'edgeHighlight';

export type GradientFillProps = {
  tone: GradientTone;
  /** Overrides the token gradient (used for one-off chart/icon gradients). */
  spec?: GradientSpec;
  children?: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
  pointerEvents?: 'auto' | 'none' | 'box-none' | 'box-only';
  testID?: string;
};

/**
 * Renders a token gradient through expo-linear-gradient. Horizontal gradients
 * mirror in RTL so the visual direction follows the reading direction.
 */
export function GradientFill({
  tone,
  spec,
  children,
  className,
  style,
  pointerEvents,
  testID,
}: GradientFillProps) {
  const scheme = resolveScheme(useColorScheme());
  const i18n = useOptionalI18n();
  const isRtl = i18n?.isRtl ?? false;
  const source = spec ?? getGradients(scheme)[tone];
  const points = directionAwarePoints(source.start, source.end, isRtl);

  return (
    <LinearGradient
      testID={testID}
      colors={source.colors}
      locations={source.locations}
      start={points.start}
      end={points.end}
      pointerEvents={pointerEvents}
      className={className}
      style={style}>
      {children}
    </LinearGradient>
  );
}

/**
 * Primary action fill used behind text/icons. Exposed as a view so Pressables
 * can absolutely position it behind their content.
 */
export function GradientFillAbsolute({
  tone,
  style,
}: {
  tone: 'primary' | 'destructive';
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <GradientFill
      tone={tone}
      pointerEvents="none"
      style={[{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }, style]}
    />
  );
}
