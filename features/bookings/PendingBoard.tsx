'use client';

import { useEffect, useState } from 'react';
import { Button, Card, Empty, Failure, Loading, Notice } from '@/components/ui';
import { formatPrice } from '@/lib/format';
import { useLiveAlerts, useSound } from './alerts';
import { BookingLink, customer, expiresIn, PendingActions, When } from './components';
import { useBookings } from './hooks';

export function PendingBoard() {
  const pending = useBookings({ status: 'pending', per_page: 100 }, { background: true });
  const { live, latest } = useLiveAlerts();
  const sound = useSound();
  const [now, setNow] = useState(() => Date.now());
  const total = pending.data?.meta.total;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    document.title = total ? `(${total}) À traiter` : 'Backoffice';
  }, [total]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-bold">
          En attente de confirmation {total !== undefined && <span aria-label={`${total} à traiter`}>({total})</span>}
        </h1>
        <span className="text-sm text-muted">{live ? 'Temps réel actif' : 'Actualisation toutes les 30 s'}</span>
        <Button variant="secondary" aria-pressed={sound.enabled} onClick={sound.toggle}>
          Son : {sound.enabled ? 'activé' : 'coupé'}
        </Button>
      </div>
      <div aria-live="polite">{latest && <Notice tone="success">Nouvelle réservation {latest}</Notice>}</div>
      {pending.isPending && <Loading />}
      {pending.error && <Failure error={pending.error} retry={() => void pending.refetch()} />}
      {total === 0 && <Empty>Aucune demande à traiter.</Empty>}
      <ul className="space-y-3">
        {pending.data?.data.map((booking) => (
          <li key={booking.id}>
            <Card className="flex flex-wrap items-center gap-4">
              <div className="mr-auto">
                <p className="font-bold">
                  {customer(booking)} · {booking.resource.name}, {booking.party_size} pers.
                </p>
                <p>
                  <When booking={booking} />
                </p>
                <p className="text-sm text-muted">
                  <BookingLink booking={booking} /> · {formatPrice(booking.price)}
                  {booking.expires_at && <> · {expiresIn(booking.expires_at, now)}</>}
                </p>
              </div>
              <PendingActions booking={booking} />
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
