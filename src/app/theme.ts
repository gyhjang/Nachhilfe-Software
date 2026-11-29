import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect } from 'react';
import { repo } from '../data/repo';

export const THEMES = ['system', 'hell', 'dunkel'] as const;
export type Theme = (typeof THEMES)[number];
export const THEME_SETTING = 'theme';

/** Applies the chosen colour mode by toggling the `dark` class on <html>. */
export function useApplyTheme(): void {
  const theme = useLiveQuery(() => repo.getSetting<Theme>(THEME_SETTING, 'system'), [], 'system');
  useEffect(() => {
    const media =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;
    const apply = () => {
      const dark = theme === 'dunkel' || (theme === 'system' && media?.matches === true);
      document.documentElement.classList.toggle('dark', dark);
    };
    apply();
    media?.addEventListener('change', apply);
    return () => media?.removeEventListener('change', apply);
  }, [theme]);
}

/** Asks the browser not to evict the data once there is something to lose. */
export function useRequestPersistence(): void {
  const count = useLiveQuery(() => repo.countChildren(), [], 0);
  useEffect(() => {
    if (count > 0) {
      void navigator.storage?.persist?.();
    }
  }, [count]);
}
