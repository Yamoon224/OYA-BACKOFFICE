'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button, Failure, Field, Loading, Select } from '@/components/ui';
import type { Booking } from '@/lib/api/types';
import { addDays, formatDay, formatTime, today } from '@/lib/format';
import { statusLabels } from '@/lib/labels';
import { useResources } from '@/features/catalog/hooks';
import { customer } from './components';
import { useBookings } from './hooks';
import { t } from '@/lib/i18n';

const localDate = (b: Booking, iso: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: b.timezone }).format(new Date(iso));
const shown = (b: Booking) => !['cancelled', 'rejected', 'expired'].includes(b.status);

/** Whether the booking occupies the local day (day based bookings cover several). */
export function occupies(b: Booking, day: string): boolean {
  const lastInstant = new Date(Date.parse(b.ends_at) - 1).toISOString();
  return localDate(b, b.starts_at) <= day && day <= localDate(b, lastInstant);
}

/** BO-04: by day or week, one row per resource. */
export function Planning() {
  const [view, setView] = useState<'day' | 'week'>('day');
  const [date, setDate] = useState(() => today());
  const [resourceId, setResourceId] = useState('');
  const days = Array.from({ length: view === 'day' ? 1 : 7 }, (_, i) => addDays(date, i));
  const resources = useResources();
  // One day of margin on each side covers every timezone; rows are then filtered locally.
  const bookings = useBookings(
    {
      from: `${addDays(date, -31)}T00:00:00Z`,
      to: `${addDays(date, days.length + 1)}T00:00:00Z`,
      resource_id: resourceId || undefined,
      per_page: '200',
    },
    { background: true },
  );
  const rows = resources.data?.filter((r) => !resourceId || r.id === resourceId) ?? [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.planning.title}</h1>
      <div className="filters flex flex-wrap items-end gap-3">
        <Field
          label={t.planning.from}
          type="date"
          value={date}
          onChange={(e) => e.target.value && setDate(e.target.value)}
        />
        <Select label={t.planning.view} value={view} onChange={(e) => setView(e.target.value as 'day' | 'week')}>
          <option value="day">{t.planning.day}</option>
          <option value="week">{t.planning.week}</option>
        </Select>
        <Select label={t.fields.resource} value={resourceId} onChange={(e) => setResourceId(e.target.value)}>
          <option value="">{t.common.allFeminine}</option>
          {resources.data?.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </Select>
        <Button variant="secondary" onClick={() => setDate(addDays(date, -days.length))}>
          {t.common.previous}
        </Button>
        <Button variant="secondary" onClick={() => setDate(addDays(date, days.length))}>
          {t.common.next}
        </Button>
      </div>
      {(bookings.isPending || resources.isPending) && <Loading />}
      {bookings.error && <Failure error={bookings.error} retry={() => void bookings.refetch()} />}
      <div className="overflow-x-auto" role="region" aria-label={t.planning.title} tabIndex={0}>
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="table-head">
              <th scope="col" className="border p-2">
                {t.fields.resource}
              </th>
              {days.map((day) => {
                const label = formatDay(day);
                return (
                  <th key={day} scope="col" className="border p-2">
                    {label.weekday} {label.day} {label.month}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((resource) => (
              <tr key={resource.id}>
                <th scope="row" className="border p-2 align-top">
                  {resource.name}
                </th>
                {days.map((day) => (
                  <td key={day} className="border p-2 align-top">
                    <ul className="space-y-1">
                      {bookings.data?.data
                        .filter((b) => b.resource.id === resource.id && shown(b) && occupies(b, day))
                        .map((b) => (
                          <li key={b.id}>
                            <Link
                              href={`/reservations/${b.id}`}
                              className={`block min-h-11 rounded-md border p-2 ${b.status === 'pending' ? 'border-dashed' : 'bg-surface'}`}
                            >
                              <strong>{formatTime(b.starts_at, b.timezone)}</strong> {customer(b)}
                              <span className="block text-sm text-muted">{statusLabels[b.status]}</span>
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
