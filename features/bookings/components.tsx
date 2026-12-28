'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button, Field, Notice } from '@/components/ui';
import type { Booking } from '@/lib/api/types';
import { formatDate, formatTime } from '@/lib/format';
import { statusLabels } from '@/lib/labels';
import { useBookingAction, type Action } from './hooks';

export const customer = (b: Booking) => b.client_name ?? b.customer_name ?? 'Client';

export function Status({ booking }: { booking: Booking }) {
  return <span className="rounded-full border px-3 text-sm whitespace-nowrap">{statusLabels[booking.status]}</span>;
}

export function When({ booking }: { booking: Booking }) {
  return (
    <span>
      {formatDate(booking.starts_at, booking.timezone)}, {formatTime(booking.starts_at, booking.timezone)} -{' '}
      {formatTime(booking.ends_at, booking.timezone)}
    </span>
  );
}

export function ReasonForm({
  label,
  onSubmit,
  onCancel,
}: {
  label: string;
  onSubmit: (reason: string) => void;
  onCancel: () => void;
}) {
  const [reason, setReason] = useState('');
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(reason.trim());
      }}
    >
      <Field
        label="Motif (transmis au client)"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        maxLength={500}
        required
        autoFocus
      />
      <Button type="submit" variant="danger" disabled={!reason.trim()}>
        {label}
      </Button>
      <Button variant="secondary" onClick={onCancel}>
        Retour
      </Button>
    </form>
  );
}

/** Confirm or refuse, the two actions of the reception screen (BO-03). */
export function PendingActions({ booking }: { booking: Booking }) {
  const [refusing, setRefusing] = useState(false);
  const act = useBookingAction();
  const run = (action: Action) => act.mutate({ id: booking.id, action });

  return (
    <div className="space-y-2">
      {act.error && <Notice tone="error">{act.error.message}</Notice>}
      {refusing ? (
        <ReasonForm
          label="Refuser"
          onSubmit={(reason) => run({ type: 'reject', reason })}
          onCancel={() => setRefusing(false)}
        />
      ) : (
        <div className="flex gap-2">
          <Button disabled={act.isPending} onClick={() => run({ type: 'confirm' })}>
            Confirmer
          </Button>
          <Button variant="secondary" onClick={() => setRefusing(true)}>
            Refuser
          </Button>
        </div>
      )}
    </div>
  );
}

export function BookingLink({ booking }: { booking: Booking }) {
  return (
    <Link className="underline" href={`/reservations/${booking.id}`}>
      {booking.number}
    </Link>
  );
}

export function expiresIn(iso: string, now: number): string {
  const minutes = Math.max(0, Math.round((Date.parse(iso) - now) / 60_000));
  return minutes >= 60 ? `expire dans ${Math.floor(minutes / 60)} h` : `expire dans ${minutes} min`;
}
