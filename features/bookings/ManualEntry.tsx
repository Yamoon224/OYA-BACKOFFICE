'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button, Failure, Field, Loading, Notice, Select } from '@/components/ui';
import { today } from '@/lib/format';
import { useResources } from '@/features/catalog/hooks';
import { useCreateBooking } from './hooks';
import { PeriodPicker, type When } from './PeriodPicker';
import { t } from '@/lib/i18n';

/** BO-05: phone and counter bookings, with the same availability checks. */
export function ManualEntry() {
  const resources = useResources();
  const create = useCreateBooking();
  const [resourceId, setResourceId] = useState('');
  const [partySize, setPartySize] = useState(1);
  const [date, setDate] = useState(() => today());
  const [when, setWhen] = useState<When>({});
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  // A new key for each new request: a double click stays a single booking.
  const [key, setKey] = useState(() => crypto.randomUUID());

  if (resources.isPending) return <Loading />;
  if (resources.error) return <Failure error={resources.error} />;

  const resource = resources.data.find((r) => r.id === resourceId) ?? resources.data[0];
  if (!resource) return <Notice>{t.entry.noResource}</Notice>;
  const complete = resource.mode === 'slot' ? when.starts_at : when.start_date && when.end_date;
  const change = () => setKey(crypto.randomUUID());

  return (
    <form
      className="grid items-start gap-4 lg:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        create.mutate(
          {
            key,
            resource_id: resource.id,
            party_size: partySize,
            customer_name: name,
            customer_phone: phone || undefined,
            ...when,
          },
          {
            onSuccess: () => {
              setWhen({});
              setName('');
              setPhone('');
              change();
            },
          },
        );
      }}
    >
      <h1 className="text-2xl font-bold lg:col-span-2">{t.entry.title}</h1>
      <Select
        label={t.fields.resource}
        value={resource.id}
        onChange={(e) => {
          setResourceId(e.target.value);
          setWhen({});
          change();
        }}
      >
        {resources.data.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name} ({r.establishment.name})
          </option>
        ))}
      </Select>
      <Field
        label={t.entry.partySize}
        type="number"
        min={1}
        max={resource.capacity}
        value={partySize}
        onChange={(e) => {
          setPartySize(e.target.valueAsNumber || 1);
          change();
        }}
        required
      />
      <PeriodPicker
        resourceId={resource.id}
        mode={resource.mode}
        timeZone={resource.establishment.timezone}
        partySize={partySize}
        date={date}
        onDate={setDate}
        value={when}
        onChange={(v) => {
          setWhen(v);
          change();
        }}
      />
      <Field
        label={t.entry.customer}
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          change();
        }}
        required
      />
      <Field
        label={t.fields.phone}
        type="tel"
        value={phone}
        onChange={(e) => {
          setPhone(e.target.value);
          change();
        }}
      />
      {create.error && <Notice tone="error">{create.error.message}</Notice>}
      {create.data && (
        <Notice tone="success">
          {t.entry.done}{' '}
          <Link className="underline" href={`/reservations/${create.data.data.id}`}>
            {create.data.data.number}
          </Link>{' '}
          {t.entry.recorded}
        </Notice>
      )}
      <Button type="submit" disabled={!complete || !name.trim() || create.isPending}>
        {t.common.save}
      </Button>
    </form>
  );
}
