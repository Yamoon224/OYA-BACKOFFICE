'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { listenForAlerts } from '@/lib/api/realtime';
import { useEstablishments } from '@/features/catalog/hooks';

const SOUND = 'alert-sound';
const listeners = new Set<() => void>();

export function useSound() {
  const enabled = useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    () => localStorage.getItem(SOUND) !== 'off',
    () => true,
  );
  const toggle = useCallback(() => {
    localStorage.setItem(SOUND, enabled ? 'off' : 'on');
    listeners.forEach((notify) => notify());
  }, [enabled]);
  return { enabled, toggle };
}

function beep() {
  const audio = new AudioContext();
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  gain.gain.value = 0.1;
  oscillator.frequency.value = 880;
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + 0.25);
  oscillator.onended = () => void audio.close();
}

/** Reloads the lists and signals new bookings as they arrive (BO-01). */
export function useLiveAlerts() {
  const client = useQueryClient();
  const establishments = useEstablishments();
  const { enabled } = useSound();
  const [live, setLive] = useState(false);
  const [latest, setLatest] = useState<string | null>(null);
  const ids = establishments.data?.map((e) => e.id).join(',') ?? '';

  useEffect(
    () =>
      listenForAlerts(
        ids ? ids.split(',').map(Number) : [],
        (alert) => {
          void client.invalidateQueries({ queryKey: ['bookings'] });
          if (alert.type === 'created') {
            setLatest(alert.number);
            if (localStorage.getItem(SOUND) !== 'off') beep();
          }
        },
        setLive,
      ),
    [ids, client],
  );

  return { live, latest, sound: enabled };
}
