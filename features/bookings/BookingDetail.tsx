'use client';

import { useState } from 'react';
import { Button, Card, Failure, Field, Loading, Notice } from '@/components/ui';
import type { Booking } from '@/lib/api/types';
import { formatPrice, today } from '@/lib/format';
import { useResources } from '@/features/catalog/hooks';
import { customer, PendingActions, ReasonForm, Status, When } from './components';
import { useBooking, useBookingAction, type Action } from './hooks';
import { PeriodPicker, type When as Period } from './PeriodPicker';

export function BookingDetail({ id }: { id: number }) {
  const booking = useBooking(id);
  const [now] = useState(() => Date.now());

  if (booking.isPending) return <Loading />;
  if (booking.error) return <Failure error={booking.error} retry={() => void booking.refetch()} />;
  const b = booking.data;

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold">{b.number}</h1>
        <Status booking={b} />
      </div>
      <Card>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt className="text-muted">Client</dt>
          <dd>{customer(b)}</dd>
          <dt className="text-muted">Contact</dt>
          <dd>{b.client_email ?? b.customer_phone ?? '-'}</dd>
          <dt className="text-muted">Ressource</dt>
          <dd>{b.resource.name}</dd>
          <dt className="text-muted">Date</dt>
          <dd>
            <When booking={b} />
          </dd>
          <dt className="text-muted">Personnes</dt>
          <dd>{b.party_size}</dd>
          <dt className="text-muted">Prix</dt>
          <dd>{formatPrice(b.price)}</dd>
        </dl>
      </Card>
      {b.status === 'pending' && <PendingActions booking={b} />}
      {(b.status === 'pending' || b.status === 'confirmed') && (
        <Actions booking={b} started={Date.parse(b.starts_at) <= now} />
      )}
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
            <Button onClick={() => run({ type: 'complete' })}>Terminée</Button>
            <Button variant="secondary" onClick={() => run({ type: 'no-show' })}>
              Client absent
            </Button>
          </>
        )}
        <Button variant="secondary" onClick={() => setPanel('reschedule')}>
          Reporter
        </Button>
        <Button variant="secondary" onClick={() => setPanel('cancel')}>
          Annuler la réservation
        </Button>
      </div>
      {panel === 'cancel' && (
        <ReasonForm
          label="Annuler la réservation"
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
      <Field label="Motif" value={reason} onChange={(e) => setReason(e.target.value)} required />
      <Button disabled={!complete || !reason.trim()} onClick={() => onSubmit(when, reason.trim())}>
        Enregistrer le report
      </Button>
    </Card>
  );
}
