'use client';

import { useEffect } from 'react';
import { Notice } from '@/components/ui';
import { useLiveAlerts, useSound } from './alerts';
import { usePendingCount } from './hooks';
import { fill, t } from '@/lib/i18n';

/** New bookings are signalled on every screen: notice, counter and sound (BO-01). */
export function LiveAlerts({ path }: { path?: string }) {
  const { live, latest } = useLiveAlerts();
  const sound = useSound();
  const total = usePendingCount();

  useEffect(() => {
    const title = document.title.replace(/^\(\d+\) /, '') || t.alerts.title;
    document.title = total ? `(${total}) ${title}` : title;
  }, [total, path]);

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-white/75 max-lg:sr-only">{live ? t.alerts.live : t.alerts.polling}</span>
      <button
        type="button"
        aria-pressed={sound.enabled}
        onClick={sound.toggle}
        className="min-h-9 rounded-full border border-white/40 px-3 text-sm whitespace-nowrap hover:bg-white/10"
      >
        {sound.enabled ? t.alerts.soundOn : t.alerts.soundOff}
      </button>
      {/* Over the page, so that a new booking does not push it down. */}
      <div aria-live="polite" className="fixed right-4 bottom-4 z-30 text-text">
        {latest && <Notice tone="success">{fill(t.alerts.newBooking, { number: latest })}</Notice>}
      </div>
    </div>
  );
}
