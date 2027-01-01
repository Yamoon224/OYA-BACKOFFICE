'use client';

import { useState } from 'react';
import { Button, Card, Failure, Field, Loading, Notice } from '@/components/ui';
import { DataTable, useListState } from '@/components/ui/DataTable';
import { fill, t } from '@/lib/i18n';
import { useTaxiActions, useTaxis, type Taxi } from './hooks';
import { MapPicker, type Point } from './MapPicker';

export function Taxis() {
  const list = useListState();
  const taxis = useTaxis(list.query);
  const { remove, renewLink } = useTaxiActions();
  // A taxi being changed, 'new', or nothing.
  const [editing, setEditing] = useState<Taxi | 'new' | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (taxi: Taxi) => {
    await navigator.clipboard.writeText(taxi.driver_link);
    setCopied(taxi.id);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{t.taxis.title}</h1>
        <Button onClick={() => setEditing('new')}>{t.taxis.add}</Button>
      </div>
      {editing && (
        <Form
          key={editing === 'new' ? 'new' : editing.id}
          taxi={editing === 'new' ? undefined : editing}
          done={() => setEditing(null)}
        />
      )}
      {taxis.isPending && <Loading />}
      {taxis.error && <Failure error={taxis.error} />}
      {remove.error && <Notice tone="error">{remove.error.message}</Notice>}
      {renewLink.isSuccess && <Notice tone="success">{t.taxis.renewed}</Notice>}
      {taxis.data && (
        <DataTable
          label={t.taxis.title}
          headers={t.taxis.columns}
          sortKeys={['driver_name', null, 'vehicle', 'plate', 'seats', 'available', null]}
          list={list}
          meta={taxis.data.meta}
          rows={taxis.data.data.map((taxi) => ({
            key: taxi.id,
            cells: [
              taxi.driver_name,
              taxi.phone,
              taxi.vehicle,
              taxi.plate,
              taxi.seats,
              !taxi.active ? t.taxis.inactive : taxi.available ? t.taxis.available : t.taxis.busy,
              <span key="actions" className="flex gap-1">
                <Button variant="secondary" className="btn-sm" onClick={() => setEditing(taxi)}>
                  {t.common.edit}
                </Button>
                <Button variant="secondary" className="btn-sm" onClick={() => void copy(taxi)}>
                  {copied === taxi.id ? t.taxis.copied : t.taxis.copyLink}
                </Button>
                <Button variant="secondary" className="btn-sm" onClick={() => renewLink.mutate(taxi.id)}>
                  {t.taxis.renew}
                </Button>
                <Button
                  variant="secondary"
                  className="btn-sm"
                  aria-label={fill(t.taxis.removeOne, { name: taxi.driver_name })}
                  onClick={() => (asking === taxi.id ? remove.mutate(taxi.id) : setAsking(taxi.id))}
                >
                  {asking === taxi.id ? t.common.confirm : t.common.remove}
                </Button>
              </span>,
            ],
          }))}
        />
      )}
      <p className="text-sm text-muted">{t.taxis.linkHint}</p>
    </div>
  );
}

function Form({ taxi, done }: { taxi?: Taxi; done: () => void }) {
  const { save } = useTaxiActions();
  const [point, setPoint] = useState<Point>({
    latitude: taxi ? String(taxi.base_latitude) : '',
    longitude: taxi ? String(taxi.base_longitude) : '',
  });

  return (
    <Card>
      <form
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const value = (name: string) => String(data.get(name) ?? '').trim();
          save.mutate(
            {
              id: taxi?.id,
              driver_name: value('driver_name'),
              phone: value('phone'),
              vehicle: value('vehicle'),
              plate: value('plate'),
              seats: Number(value('seats')),
              base_latitude: Number(point.latitude),
              base_longitude: Number(point.longitude),
              active: data.get('active') === 'on',
            },
            { onSuccess: done },
          );
        }}
      >
        <Field
          label={t.taxis.driver}
          name="driver_name"
          placeholder="Koffi Yao"
          defaultValue={taxi?.driver_name}
          required
          maxLength={80}
        />
        <Field
          label={t.fields.phone}
          name="phone"
          type="tel"
          placeholder={t.placeholders.phone}
          defaultValue={taxi?.phone}
          required
        />
        <Field
          label={t.taxis.vehicle}
          name="vehicle"
          placeholder="Toyota Corolla grise"
          defaultValue={taxi?.vehicle}
          required
          maxLength={80}
        />
        <Field
          label={t.taxis.plate}
          name="plate"
          placeholder="1234 AB 01"
          defaultValue={taxi?.plate}
          required
          maxLength={20}
        />
        <Field
          label={t.taxis.seats}
          name="seats"
          type="number"
          min={1}
          max={60}
          placeholder="4"
          defaultValue={taxi?.seats ?? 4}
          required
        />
        <label className="flex items-center gap-2 self-end py-2">
          <input type="checkbox" name="active" defaultChecked={taxi?.active ?? true} />
          {t.taxis.listed}
        </label>
        <MapPicker value={point} onChange={setPoint} />
        <div className="space-y-2 sm:col-span-2">
          {save.error && <Notice tone="error">{save.error.message}</Notice>}
          <div className="flex gap-2">
            <Button type="submit" disabled={save.isPending}>
              {t.common.save}
            </Button>
            <Button type="button" variant="secondary" onClick={done}>
              {t.common.cancel}
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
}
