'use client';

import { useEffect, useState } from 'react';
import { Card, Empty, Failure, Loading } from '@/components/ui';
import { formatPrice } from '@/lib/format';
import { BookingLink, customer, expiresIn, PendingActions, When } from './components';
import { useBookings } from './hooks';
import { fill, t } from '@/lib/i18n';

export function PendingBoard() {
  const pending = useBookings({ status: 'pending', per_page: '100' }, { background: true });
  const [now, setNow] = useState(() => Date.now());
  const total = pending.data?.meta.total;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-3">
      <h2 className="title-rule text-lg font-bold">
        {t.pending.title}{' '}
        {total !== undefined && <span aria-label={fill(t.alerts.toProcess, { count: total })}>({total})</span>}
      </h2>
      {pending.isPending && <Loading />}
      {pending.error && <Failure error={pending.error} retry={() => void pending.refetch()} />}
      {total === 0 && <Empty>{t.pending.empty}</Empty>}
      <ul className="space-y-3">
        {pending.data?.data.map((booking) => (
          <li key={booking.id}>
            <Card className="flex flex-wrap items-center gap-4">
              <div className="mr-auto">
                <p className="font-bold">
                  {customer(booking)} · {booking.resource.name}, {booking.party_size} {t.common.persons}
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
