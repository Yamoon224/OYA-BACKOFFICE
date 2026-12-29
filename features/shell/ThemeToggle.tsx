'use client';

import { useState } from 'react';
import { t } from '@/lib/i18n';

export function ThemeToggle({ initialDark, className }: { initialDark: boolean; className: string }) {
  const [dark, setDark] = useState(initialDark);

  const toggle = () => {
    const theme = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    // Read by the server, so that the next page is painted with the right colours at once.
    document.cookie = `backoffice_theme=${theme}; path=/; max-age=31536000; samesite=lax`;
    setDark(!dark);
  };

  return (
    <button type="button" aria-pressed={dark} className={className} onClick={toggle}>
      {t.theme.dark}
    </button>
  );
}
