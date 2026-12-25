import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from './app-text';

export type ToastTone = 'default' | 'success' | 'error';

export type ToastOptions = {
  tone?: ToastTone;
  durationMs?: number;
};

type ToastMessage = {
  id: number;
  message: string;
  tone: ToastTone;
  durationMs?: number;
};

type ToastContextValue = {
  showToast: (message: string, options?: ToastOptions) => void;
  hideToast: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const DEFAULT_DURATION_MS = 3200;

export function ToastProvider({ children }: PropsWithChildren) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const nextId = useRef(0);
  const insets = useSafeAreaInsets();

  const hideToast = useCallback(() => setToast(null), []);

  const showToast = useCallback((message: string, options?: ToastOptions) => {
    nextId.current += 1;
    setToast({
      id: nextId.current,
      message,
      tone: options?.tone ?? 'default',
      ...(options?.durationMs ? { durationMs: options.durationMs } : {}),
    });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(hideToast, toast.durationMs ?? DEFAULT_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast, hideToast]);

  const value = useMemo<ToastContextValue>(() => ({ showToast, hideToast }), [showToast, hideToast]);

  const toneClass =
    toast?.tone === 'success'
      ? 'border-income bg-surface-raised'
      : toast?.tone === 'error'
        ? 'border-expense bg-surface-raised'
        : 'border-border-strong bg-surface-raised';
  const messageTone =
    toast?.tone === 'success'
      ? 'income'
      : toast?.tone === 'error'
        ? 'expense'
        : 'default';

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <View
          pointerEvents="box-none"
          style={{ paddingBottom: Math.max(insets.bottom, 16) + 56 }}
          className="absolute inset-x-0 bottom-0 items-center px-4">
          <Animated.View
            key={toast.id}
            entering={FadeInDown.duration(200)}
            exiting={FadeOutDown.duration(120)}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            className={['w-full max-w-md rounded-control border px-4 py-3 shadow-raised', toneClass].join(' ')}>
            <AppText role="label" tone={messageTone}>
              {toast.message}
            </AppText>
          </Animated.View>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const value = useContext(ToastContext);
  if (!value) {
    throw new Error('useToast must be used inside a <ToastProvider />');
  }
  return value;
}
