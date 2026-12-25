import { createContext, useContext, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

/** Mirrors the ref type expo-blur expects for a `BlurTargetView`. */
export type BlurTargetRef = RefObject<ComponentRef<typeof View> | null>;

export type GlassCanvasContextValue = {
  /** Ref to the Android BlurTargetView wrapping the screen backdrop. */
  blurTargetRef: BlurTargetRef;
  hasBackdrop: boolean;
  /** True after the target view has mounted; triggers Android blur attach. */
  blurReady: boolean;
};

export const GlassCanvasContext = createContext<GlassCanvasContextValue | null>(null);

export function useGlassCanvas(): GlassCanvasContextValue | null {
  return useContext(GlassCanvasContext);
}
