'use client';

import { useState } from 'react';
import { Empty, Failure, Field, Loading, Select } from '@/components/ui';
import { DataTable, useListState } from '@/components/ui/DataTable';
import type { BookingStatus } from '@/lib/api/types';
import { addDays } from '@/lib/format';
import { statusLabels } from '@/lib/labels';
import { useEstablishments, useResources } from '@/features/catalog/hooks';
import { BookingLink, customer, Status, When } from './components';
import { useBookings, type Filters } from './hooks';
import { t } from '@/lib/i18n';

export function BookingList() {
  const [filters, setFilters] = useState<Filters>({});
  const table = useListState();
  const [day, setDay] = useState('');
  const establishments = useEstablishments();
  const resources = useResources();
  const list = useBookings({
    ...filters,
    ...(table.query as Filters),
    ...(day ? { from: `${day}T00:00:00Z`, to: `${addDays(day, 1)}T00:00:00Z` } : {}),
  });
  const set = (patch: Filters) => {
    setFilters((f) => ({ ...f, ...patch }));
    table.setPage(1);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.bookings.title}</h1>
      <div className="filters grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Select
          label={t.fields.status}
          value={filters.status ?? ''}
          onChange={(e) => set({ status: (e.target.value || undefined) as BookingStatus | undefined })}
        >
          <option value="">{t.common.all}</option>
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <Select
          label={t.fields.establishment}
          value={filters.establishment_id ?? ''}
          onChange={(e) => set({ establishment_id: e.target.value || undefined })}
        >
          <option value="">{t.common.all}</option>
          {establishments.data?.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </Select>
        <Select
          label={t.fields.resource}
          value={filters.resource_id ?? ''}
          onChange={(e) => set({ resource_id: e.target.value || undefined })}
        >
          <option value="">{t.common.allFeminine}</option>
          {resources.data?.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </Select>
        <Field
          label={t.fields.date}
          type="date"
          value={day}
          onChange={(e) => {
            setDay(e.target.value);
            set({});
          }}
        />
        <div className="filter-wide">
          <Field
            label={t.bookings.search}
            type="search"
            value={filters.search ?? ''}
            onChange={(e) => set({ search: e.target.value || undefined })}
          />
        </div>
      </div>
      {list.isPending && <Loading />}
      {list.error && <Failure error={list.error} retry={() => void list.refetch()} />}
      {list.data?.meta.total === 0 && <Empty>{t.bookings.empty}</Empty>}
      {list.data && list.data.meta.total > 0 && (
        <DataTable
          label={t.bookings.title}
          headers={[t.bookings.number, t.fields.client, t.fields.resource, t.fields.date, t.fields.status]}
          sortKeys={['number', 'client', 'resource', 'starts_at', 'status']}
          list={table}
          meta={list.data.meta}
          rows={list.data.data.map((b) => ({
            key: b.id,
            cells: [
              <BookingLink key="number" booking={b} />,
              customer(b),
              b.resource.name,
              <When key="when" booking={b} />,
              <Status key="status" booking={b} />,
            ],
          }))}
        />
      )}
    </div>
  );
}
