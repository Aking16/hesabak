import { BlurTargetView } from 'expo-blur';
import { useEffect, useMemo, useRef, useState, type ComponentRef, type PropsWithChildren } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { AuroraBackdrop } from '@/components/shell/aurora-backdrop';
import { GlassCanvasContext } from '@/components/ui/glass-context';

export type GlassCanvasProps = PropsWithChildren<
  Omit<ViewProps, 'children'> & {
    /** Hide the orbital backdrop (e.g. inside a native modal host). */
    plain?: boolean;
    className?: string;
  }
>;

/**
 * Screen-level scaffold: deep charcoal canvas + static orbital glows wrapped
 * in one `BlurTargetView` per screen. Glass surfaces read the target ref from
 * context and blur the backdrop behind them on Android API 31+.
 */
export function GlassCanvas({
  children,
  plain = false,
  className,
  style,
  ...rest
}: GlassCanvasProps) {
  const blurTargetRef = useRef<ComponentRef<typeof View>>(null);
  const [blurReady, setBlurReady] = useState(false);

  // Re-run once after commit so Android BlurViews attach to the mounted target.
  useEffect(() => {
    if (blurTargetRef.current != null) {
      setBlurReady(true);
    }
  }, []);

  const value = useMemo(
    () => ({ blurTargetRef, hasBackdrop: !plain, blurReady: !plain && blurReady }),
    [plain, blurReady]
  );

  return (
    <GlassCanvasContext.Provider value={value}>
      <View
        {...rest}
        className={['flex-1 bg-background', className].filter(Boolean).join(' ')}
        style={style}>
        {plain ? null : (
          <BlurTargetView
            ref={blurTargetRef}
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: 'transparent' }]}
            collapsable={false}>
            <AuroraBackdrop />
          </BlurTargetView>
        )}
        {children}
      </View>
    </GlassCanvasContext.Provider>
  );
}
