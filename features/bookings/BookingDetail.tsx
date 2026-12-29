'use client';

import { useState } from 'react';
import { Button, Card, Failure, Field, Loading, Notice } from '@/components/ui';
import type { Booking } from '@/lib/api/types';
import { formatPrice, today } from '@/lib/format';
import { useResources } from '@/features/catalog/hooks';
import { customer, PendingActions, ReasonForm, Status, When } from './components';
import { useBooking, useBookingAction, type Action } from './hooks';
import { PeriodPicker, type When as Period } from './PeriodPicker';
import { t } from '@/lib/i18n';

export function BookingDetail({ id }: { id: string }) {
  const booking = useBooking(id);
  const [now] = useState(() => Date.now());

  if (booking.isPending) return <Loading />;
  if (booking.error) return <Failure error={booking.error} retry={() => void booking.refetch()} />;
  const b = booking.data;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold">{b.number}</h1>
        <Status booking={b} />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-muted">{t.fields.client}</dt>
            <dd>{customer(b)}</dd>
            <dt className="text-muted">{t.bookings.contact}</dt>
            <dd>{b.client_email ?? b.customer_phone ?? '-'}</dd>
            <dt className="text-muted">{t.fields.resource}</dt>
            <dd>{b.resource.name}</dd>
            <dt className="text-muted">{t.fields.date}</dt>
            <dd>
              <When booking={b} />
            </dd>
            <dt className="text-muted">{t.bookings.people}</dt>
            <dd>{b.party_size}</dd>
            <dt className="text-muted">{t.fields.price}</dt>
            <dd>{formatPrice(b.price)}</dd>
          </dl>
        </Card>
        <div className="space-y-4">
          {b.status === 'pending' && <PendingActions booking={b} />}
          {(b.status === 'pending' || b.status === 'confirmed') && (
            <Actions booking={b} started={Date.parse(b.starts_at) <= now} />
          )}
        </div>
      </div>
    </div>
  );
}

function Actions({ booking, started }: { booking: Booking; started: boolean }) {
  const [panel, setPanel] = useState<'none' | 'cancel' | 'reschedule'>('none');
  const act = useBookingAction();
  const run = (action: Action) => act.mutate({ id: booking.id, action }, { onSuccess: () => setPanel('none') });

  return (
    <div className="space-y-3">
      {act.error && <Notice tone="error">{act.error.message}</Notice>}
      <div className="flex flex-wrap gap-2">
        {booking.status === 'confirmed' && started && (
          <>
            <Button onClick={() => run({ type: 'complete' })}>{t.bookings.complete}</Button>
            <Button variant="secondary" onClick={() => run({ type: 'no-show' })}>
              {t.bookings.noShow}
            </Button>
          </>
        )}
        <Button variant="secondary" onClick={() => setPanel('reschedule')}>
          {t.bookings.reschedule}
        </Button>
        <Button variant="secondary" onClick={() => setPanel('cancel')}>
          {t.bookings.cancel}
        </Button>
      </div>
      {panel === 'cancel' && (
        <ReasonForm
          label={t.bookings.cancel}
          onSubmit={(reason) => run({ type: 'cancel', reason })}
          onCancel={() => setPanel('none')}
        />
      )}
      {panel === 'reschedule' && (
        <Reschedule booking={booking} onSubmit={(when, reason) => run({ type: 'reschedule', reason, ...when })} />
      )}
    </div>
  );
}

function Reschedule({ booking, onSubmit }: { booking: Booking; onSubmit: (when: Period, reason: string) => void }) {
  const resources = useResources();
  const [date, setDate] = useState(() => today(booking.timezone));
  const [when, setWhen] = useState<Period>({});
  const [reason, setReason] = useState('');
  const resource = resources.data?.find((r) => r.id === booking.resource.id);

  if (!resource) return <Loading />;
  const complete = resource.mode === 'slot' ? when.starts_at : when.start_date && when.end_date;

  return (
    <Card className="space-y-3">
      <PeriodPicker
        resourceId={resource.id}
        mode={resource.mode}
        timeZone={booking.timezone}
        partySize={booking.party_size}
        date={date}
        onDate={setDate}
        value={when}
        onChange={setWhen}
      />
      <Field label={t.fields.reason} value={reason} onChange={(e) => setReason(e.target.value)} required />
      <Button disabled={!complete || !reason.trim()} onClick={() => onSubmit(when, reason.trim())}>
        {t.bookings.saveReschedule}
      </Button>
    </Card>
  );
}
