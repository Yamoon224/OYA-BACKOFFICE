'use client';

import { useState } from 'react';
import { Button, Card, Empty, Failure, Field, Loading } from '@/components/ui';
import { PendingBoard } from '@/features/bookings/PendingBoard';
import { usePendingCount } from '@/features/bookings/hooks';
import { atLeast, useUser } from '@/features/session/hooks';
import { addDays, formatDay, formatPrice, today } from '@/lib/format';
import { fill, t } from '@/lib/i18n';
import { Columns } from './Charts';
import { useReport, useReports } from './hooks';

const periods = [7, 30, 90, 365];

/** The figures first for those who may read them, then what waits for an answer. */
export function Dashboard() {
  const user = useUser();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.dashboard.title}</h1>
      {atLeast(user.data?.role, 'manager') && <Figures />}
      <PendingBoard />
    </div>
  );
}

function Figures() {
  const [to, setTo] = useState(() => today());
  const [from, setFrom] = useState(() => addDays(today(), -29));
  const report = useReport(from, to, undefined);
  const pending = usePendingCount();
  const rows = report.data ?? [];

  const sum = (key: 'bookings' | 'cancelled' | 'no_show' | 'booked_minutes' | 'open_minutes') =>
    rows.reduce((total, row) => total + row[key], 0);
  const revenue = [...new Set(rows.map((row) => row.currency))].map((currency) =>
    formatPrice({
      amount: rows.filter((row) => row.currency === currency).reduce((total, row) => total + row.revenue, 0),
      currency,
    }),
  );
  const open = sum('open_minutes');
  const busiest = [...rows]
    .filter((row) => row.occupancy_rate !== null)
    .sort((a, b) => (b.occupancy_rate ?? 0) - (a.occupancy_rate ?? 0))
    .slice(0, 5);
  const best = [...rows].sort((a, b) => b.bookings - a.bookings).slice(0, 5);

  return (
    <div className="space-y-4">
      <div className="filters flex flex-wrap items-end gap-3">
        <Field label={t.reports.from} type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        <Field label={t.reports.to} type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
        {periods.map((days) => {
          const active = to === today() && from === addDays(today(), 1 - days);
          return (
            <Button
              key={days}
              variant="secondary"
              aria-pressed={active}
              className="aria-pressed:border-accent aria-pressed:text-accent"
              onClick={() => {
                setTo(today());
                setFrom(addDays(today(), 1 - days));
              }}
            >
              {fill(t.dashboard.days, { count: days })}
            </Button>
          );
        })}
      </div>
      {report.isLoading && <Loading />}
      {report.error && <Failure error={report.error} />}
      {report.data && (
        <>
          <dl className="grid gap-4 sm:grid-cols-3">
            {[
              [t.dashboard.revenue, revenue.join(' + ') || '-'],
              [t.dashboard.bookings, String(sum('bookings'))],
              [t.dashboard.occupancy, open ? `${Math.round((sum('booked_minutes') / open) * 100)} %` : '-'],
            ].map(([label, value]) => (
              <Card key={label}>
                <dt className="text-sm text-muted uppercase">{label}</dt>
                <dd className="mt-1 text-3xl font-bold">{value}</dd>
              </Card>
            ))}
          </dl>
          <div className="grid gap-4 xl:grid-cols-3">
            <Panel title={t.dashboard.trend}>
              <Trend from={from} to={to} />
            </Panel>
            <Panel title={t.dashboard.income}>
              <Columns
                title={t.dashboard.income}
                points={[...rows]
                  .sort((a, b) => b.revenue - a.revenue)
                  .slice(0, 6)
                  .map((row) => ({
                    label: row.resource_name,
                    value: row.revenue,
                    text: compactNumber(row.revenue, row.currency),
                  }))}
              />
            </Panel>
            <Panel title={t.dashboard.outcomes}>
              <Columns
                title={t.dashboard.outcomes}
                points={[
                  { label: t.dashboard.bookings, value: sum('bookings') },
                  { label: t.dashboard.cancellations, value: sum('cancelled') },
                  { label: t.dashboard.absences, value: sum('no_show') },
                ]}
              />
            </Panel>
            <Panel title={t.dashboard.busiest}>
              {busiest.length === 0 && <Empty>{t.reports.empty}</Empty>}
              <ul className="space-y-3">
                {busiest.map((row) => (
                  <li key={`${row.resource_id}-${row.currency}`}>
                    <p className="flex justify-between gap-2">
                      <span>{row.resource_name}</span>
                      <span>{Math.round((row.occupancy_rate ?? 0) * 100)} %</span>
                    </p>
                    <span aria-hidden className="block h-2 rounded-full bg-surface">
                      <span
                        className="block h-2 rounded-full bg-accent"
                        style={{ width: `${(row.occupancy_rate ?? 0) * 100}%` }}
                      />
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title={t.dashboard.best}>
              {best.length === 0 && <Empty>{t.reports.empty}</Empty>}
              <Lines
                lines={best.map((row) => [`${row.resource_id}-${row.currency}`, row.resource_name, row.bookings])}
              />
            </Panel>
            <Panel title={t.dashboard.alerts}>
              <Lines
                lines={[
                  ['pending', t.dashboard.pending, pending ?? 0],
                  ['cancelled', t.dashboard.cancelled, sum('cancelled')],
                  ['no_show', t.dashboard.noShow, sum('no_show')],
                ]}
              />
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}

/** The period cut in equal parts, so that a change over time shows. */
export function slices(from: string, to: string, most = 6): { from: string; to: string }[] {
  const days = Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;
  const count = Math.max(1, Math.min(most, days));
  return Array.from({ length: count }, (_, i) => ({
    from: addDays(from, Math.floor((i * days) / count)),
    to: addDays(from, Math.floor(((i + 1) * days) / count) - 1),
  }));
}

function compactNumber(amount: number, currency: string): string {
  const digits = new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).resolvedOptions()
    .maximumFractionDigits;
  return new Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(amount / 10 ** (digits ?? 2));
}

function Trend({ from, to }: { from: string; to: string }) {
  const parts = to >= from && from !== '' ? slices(from, to) : [];
  const reports = useReports(parts);
  if (reports.some((report) => report.isLoading)) return <Loading />;

  return (
    <Columns
      title={t.dashboard.trend}
      points={parts.map((part, i) => {
        const day = formatDay(part.from);
        return {
          label: `${day.day} ${day.month}`,
          value: (reports[i]?.data ?? []).reduce((total, row) => total + row.bookings, 0),
        };
      })}
    />
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <h2 className="title-rule mb-3 text-lg font-bold">{title}</h2>
      {children}
    </Card>
  );
}

function Lines({ lines }: { lines: [string, string, number][] }) {
  return (
    <ul className="space-y-2">
      {lines.map(([key, label, value]) => (
        <li key={key} className="flex items-center justify-between gap-2">
          <span>{label}</span>
          <span className="min-w-8 rounded-full bg-surface px-2 text-center text-sm">{value}</span>
        </li>
      ))}
    </ul>
  );
}
