import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

const THEME_EVENT = 'hesabak-theme-change';

function subscribe(onStoreChange: () => void) {
  const subscription = Appearance.addChangeListener(onStoreChange);
  if (typeof window !== 'undefined') {
    window.addEventListener(THEME_EVENT, onStoreChange);
  }
  return () => {
    subscription.remove();
    if (typeof window !== 'undefined') {
      window.removeEventListener(THEME_EVENT, onStoreChange);
    }
  };
}

function getSnapshot() {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    const forced = root?.dataset?.theme ?? root?.getAttribute?.('data-theme');
    if (forced === 'dark' || forced === 'light') return forced;
  }
  return Appearance.getColorScheme();
}

export function useColorScheme() {
  // Match the server's fallback during hydration before reading the browser's color scheme.
  return useSyncExternalStore(subscribe, getSnapshot, () => 'light');
}
