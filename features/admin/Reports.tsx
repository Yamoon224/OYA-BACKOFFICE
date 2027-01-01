'use client';

import { useState } from 'react';
import { buttonClass, Empty, Failure, Field, Loading, Select } from '@/components/ui';
import { DataTable, useListState } from '@/components/ui/DataTable';
import { csvReportUrl } from '@/lib/api/client';
import { addDays, formatPrice, today } from '@/lib/format';
import { useEstablishments } from '@/features/catalog/hooks';
import { useReportPage } from './hooks';
import { t } from '@/lib/i18n';

export function Reports() {
  const [to, setTo] = useState(() => today());
  const [from, setFrom] = useState(() => addDays(today(), -29));
  const [establishment, setEstablishment] = useState('');
  const establishments = useEstablishments();
  const list = useListState();
  const report = useReportPage(from, to, establishment || undefined, list.query);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.reports.title}</h1>
      <div className="filters flex flex-wrap items-end gap-3">
        <Field label={t.reports.from} type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        <Field label={t.reports.to} type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
        <Select label={t.fields.establishment} value={establishment} onChange={(e) => setEstablishment(e.target.value)}>
          <option value="">{t.common.all}</option>
          {establishments.data?.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </Select>
        <a className={buttonClass('secondary')} href={csvReportUrl(from, to, establishment || undefined)}>
          {t.reports.export}
        </a>
      </div>
      {report.isLoading && <Loading />}
      {report.error && <Failure error={report.error} />}
      {report.data?.data.length === 0 && <Empty>{t.reports.empty}</Empty>}
      {report.data && report.data.data.length > 0 && (
        <DataTable
          label={t.reports.title}
          headers={t.reports.columns}
          sortKeys={['resource_name', 'bookings', 'cancelled', 'no_show', 'occupancy_rate', 'revenue']}
          list={list}
          meta={report.data.meta}
          rows={report.data.data.map((row) => ({
            key: `${row.resource_id}-${row.currency}`,
            cells: [
              <strong key="name">{row.resource_name}</strong>,
              row.bookings,
              row.cancelled,
              row.no_show,
              row.occupancy_rate === null ? (
                '-'
              ) : (
                <span key="rate" className="flex items-center gap-2">
                  <span className="h-2 w-24 rounded bg-muted/20" aria-hidden="true">
                    <span className="block h-2 rounded bg-accent" style={{ width: `${row.occupancy_rate * 100}%` }} />
                  </span>
                  {Math.round(row.occupancy_rate * 100)} %
                </span>
              ),
              formatPrice({ amount: row.revenue, currency: row.currency }),
            ],
          }))}
        />
      )}
    </div>
  );
}
