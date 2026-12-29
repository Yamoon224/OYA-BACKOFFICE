'use client';

import { useState } from 'react';
import { Button, Empty, Failure, Field, Loading, Select } from '@/components/ui';
import type { BookingStatus } from '@/lib/api/types';
import { addDays } from '@/lib/format';
import { statusLabels } from '@/lib/labels';
import { useEstablishments, useResources } from '@/features/catalog/hooks';
import { BookingLink, customer, Status, When } from './components';
import { useBookings, type Filters } from './hooks';
import { t } from '@/lib/i18n';

export function BookingList() {
  const [filters, setFilters] = useState<Filters>({ page: 1 });
  const [day, setDay] = useState('');
  const establishments = useEstablishments();
  const resources = useResources();
  const list = useBookings({
    ...filters,
    ...(day ? { from: `${day}T00:00:00Z`, to: `${addDays(day, 1)}T00:00:00Z` } : {}),
  });
  const set = (patch: Filters) => setFilters((f) => ({ ...f, ...patch, page: patch.page ?? 1 }));
  const pages = list.data ? Math.ceil(list.data.meta.total / list.data.meta.per_page) : 0;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.bookings.title}</h1>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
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
          onChange={(e) => set({ establishment_id: Number(e.target.value) || undefined })}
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
          onChange={(e) => set({ resource_id: Number(e.target.value) || undefined })}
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
        <Field
          label={t.bookings.search}
          type="search"
          value={filters.search ?? ''}
          onChange={(e) => set({ search: e.target.value || undefined })}
        />
      </div>
      {list.isPending && <Loading />}
      {list.error && <Failure error={list.error} retry={() => void list.refetch()} />}
      {list.data?.meta.total === 0 && <Empty>{t.bookings.empty}</Empty>}
      {list.data && list.data.meta.total > 0 && (
        <div className="overflow-x-auto" role="region" aria-label={t.bookings.title} tabIndex={0}>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b">
                {[t.bookings.number, t.fields.client, t.fields.resource, t.fields.date, t.fields.status].map((h) => (
                  <th key={h} scope="col" className="p-2">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.data.data.map((b) => (
                <tr key={b.id} className="border-b border-muted/30">
                  <td className="p-2">
                    <BookingLink booking={b} />
                  </td>
                  <td className="p-2">{customer(b)}</td>
                  <td className="p-2">{b.resource.name}</td>
                  <td className="p-2">
                    <When booking={b} />
                  </td>
                  <td className="p-2">
                    <Status booking={b} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav className="flex items-center gap-2" aria-label={t.bookings.pages}>
          <Button
            variant="secondary"
            disabled={(filters.page ?? 1) <= 1}
            onClick={() => set({ page: (filters.page ?? 1) - 1 })}
          >
            {t.common.previous}
          </Button>
          <span>
            {filters.page} / {pages}
          </span>
          <Button
            variant="secondary"
            disabled={(filters.page ?? 1) >= pages}
            onClick={() => set({ page: (filters.page ?? 1) + 1 })}
          >
            {t.common.next}
          </Button>
        </nav>
      )}
    </div>
  );
}
