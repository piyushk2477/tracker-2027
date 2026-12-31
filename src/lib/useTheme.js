import { useEffect, useState } from 'react';

const KEY = 'tracker-2027-theme';

// 'light' or 'dark' once chosen; until then the device's own setting.
export function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      const t = localStorage.getItem(KEY);
      if (t === 'light' || t === 'dark') return t;
    } catch {
      /* storage is blocked */
    }
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return [
    theme,
    t => {
      setTheme(t);
      try {
        localStorage.setItem(KEY, t);
      } catch {
        /* storage is blocked */
      }
    },
  ];
}
