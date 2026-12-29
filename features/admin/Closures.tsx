'use client';

import { useState } from 'react';
import { Button, Card, Empty, Failure, Field, Loading, Notice, Select } from '@/components/ui';
import { DataTable, useListState } from '@/components/ui/DataTable';
import { formatDate, formatTime, zonedToIso } from '@/lib/format';
import { useEstablishments, useResources } from '@/features/catalog/hooks';
import { affectedBookings, useClosures, useCreateClosure, useDeleteClosure, type NewClosure } from './hooks';
import { fill, t } from '@/lib/i18n';

export function Closures() {
  const list = useListState();
  const closures = useClosures(list.query);
  const establishments = useEstablishments();
  const resources = useResources();
  const remove = useDeleteClosure();

  if (establishments.isPending || resources.isPending || closures.isPending) return <Loading />;
  if (closures.error) return <Failure error={closures.error} />;

  const zone = (id: string) => establishments.data?.find((e) => e.id === id)?.timezone ?? 'UTC';
  const label = (establishmentId: string, resourceId: string | null) =>
    resourceId
      ? resources.data?.find((r) => r.id === resourceId)?.name
      : fill(t.closures.whole, { name: establishments.data?.find((e) => e.id === establishmentId)?.name ?? '' });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.closures.title}</h1>
      <NewClosureForm />
      {closures.data.data.length === 0 && <Empty>{t.closures.empty}</Empty>}
      {closures.data.data.length > 0 && (
        <DataTable
          label={t.closures.title}
          headers={t.closures.columns}
          sortKeys={[null, 'starts_at', 'ends_at', 'reason', null]}
          list={list}
          meta={closures.data.meta}
          rows={closures.data.data.map((c) => {
            const at = (iso: string) =>
              `${formatDate(iso, zone(c.establishment_id))} ${formatTime(iso, zone(c.establishment_id))}`;
            return {
              key: c.id,
              cells: [
                <strong key="what">{label(c.establishment_id, c.resource_id)}</strong>,
                at(c.starts_at),
                at(c.ends_at),
                c.reason ?? '-',
                <Button key="remove" variant="secondary" onClick={() => remove.mutate(c.id)}>
                  {t.common.remove_definitely}
                </Button>,
              ],
            };
          })}
        />
      )}
    </div>
  );
}

function NewClosureForm() {
  const establishments = useEstablishments();
  const resources = useResources();
  const create = useCreateClosure();
  const [establishmentId, setEstablishmentId] = useState('');
  const [pending, setPending] = useState<NewClosure | null>(null);
  const establishment = establishments.data?.find((e) => e.id === establishmentId) ?? establishments.data?.[0];
  const affected = affectedBookings(create.error);

  if (!establishment) return null;

  return (
    <Card className="space-y-3">
      <form
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
        onChange={() => create.reset()}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const value = (name: string) => String(data.get(name) ?? '');
          const closure: NewClosure = {
            establishment_id: establishment.id,
            resource_id: value('resource') || null,
            starts_at: zonedToIso(value('from'), establishment.timezone),
            ends_at: zonedToIso(value('to'), establishment.timezone),
            reason: value('reason') || null,
          };
          setPending(closure);
          create.mutate(closure);
        }}
      >
        <Select
          label={t.fields.establishment}
          value={establishment.id}
          onChange={(e) => setEstablishmentId(e.target.value)}
        >
          {establishments.data?.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </Select>
        <Select label={t.fields.resource} name="resource">
          <option value="">{t.closures.wholeEstablishment}</option>
          {resources.data
            ?.filter((r) => r.establishment_id === establishment.id)
            .map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
        </Select>
        <Field label={t.closures.start} name="from" type="datetime-local" required />
        <Field label={t.closures.end} name="to" type="datetime-local" required />
        <Field label={t.fields.reason} name="reason" />
        <div className="self-end">
          <Button type="submit" disabled={create.isPending}>
            {t.closures.submit}
          </Button>
        </div>
      </form>
      {create.error && !affected && <Notice tone="error">{create.error.message}</Notice>}
      {affected && pending && (
        <Notice tone="error">
          <p>{create.error?.message}</p>
          <ul className="my-2 list-disc pl-5">
            {affected.map((b) => (
              <li key={b.id}>
                <a className="underline" href={`/reservations/${b.id}`} target="_blank" rel="noreferrer">
                  {b.number}
                </a>{' '}
                · {b.resource_name} · {formatDate(b.starts_at, establishment.timezone)}{' '}
                {formatTime(b.starts_at, establishment.timezone)}
              </li>
            ))}
          </ul>
          <Button variant="danger" onClick={() => create.mutate({ ...pending, acknowledge: true })}>
            {t.closures.anyway}
          </Button>
        </Notice>
      )}
      {create.data && (
        <Notice tone="success">
          {t.closures.recorded} {create.data.data.affected.length > 0 && t.closures.affected}
        </Notice>
      )}
    </Card>
  );
}
