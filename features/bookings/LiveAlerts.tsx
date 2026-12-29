'use client';

import { useEffect } from 'react';
import { Button, Notice } from '@/components/ui';
import { useLiveAlerts, useSound } from './alerts';
import { usePendingCount } from './hooks';
import { fill, t } from '@/lib/i18n';

/** New bookings are signalled on every screen: notice, counter and sound (BO-01). */
export function LiveAlerts({ path }: { path?: string }) {
  const { live, latest } = useLiveAlerts();
  const sound = useSound();
  const total = usePendingCount();

  useEffect(() => {
    document.title = total ? `(${total}) ${t.alerts.title}` : t.alerts.title;
  }, [total, path]);

  return (
    <div className="mb-3 space-y-2">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <span className="text-sm text-muted">{live ? t.alerts.live : t.alerts.polling}</span>
        <Button variant="secondary" aria-pressed={sound.enabled} onClick={sound.toggle}>
          {sound.enabled ? t.alerts.soundOn : t.alerts.soundOff}
        </Button>
      </div>
      <div aria-live="polite">
        {latest && <Notice tone="success">{fill(t.alerts.newBooking, { number: latest })}</Notice>}
      </div>
    </div>
  );
}
