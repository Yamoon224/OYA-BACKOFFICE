'use client';

import { useState } from 'react';
import { Button, Card, Failure, Field, Loading, Notice } from '@/components/ui';
import { DataTable, useListState } from '@/components/ui/DataTable';
import { formatPrice } from '@/lib/format';
import { fill, t } from '@/lib/i18n';
import { useFareActions, useFares, type Fare } from './hooks';

export function Fares() {
  const list = useListState();
  const fares = useFares(list.query);
  const { remove } = useFareActions();
  const [editing, setEditing] = useState<Fare | 'new' | null>(null);
  const [asking, setAsking] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{t.fares.title}</h1>
        <Button onClick={() => setEditing('new')}>{t.fares.add}</Button>
      </div>
      {editing && (
        <Form
          key={editing === 'new' ? 'new' : editing.id}
          fare={editing === 'new' ? undefined : editing}
          done={() => setEditing(null)}
        />
      )}
      {fares.isPending && <Loading />}
      {fares.error && <Failure error={fares.error} />}
      {remove.error && <Notice tone="error">{remove.error.message}</Notice>}
      {fares.data && (
        <DataTable
          label={t.fares.title}
          headers={t.fares.columns}
          sortKeys={['origin', 'destination', 'price.amount', 'active', null]}
          list={list}
          meta={fares.data.meta}
          rows={fares.data.data.map((fare) => ({
            key: fare.id,
            cells: [
              fare.origin,
              fare.destination,
              formatPrice(fare.price),
              fare.active ? t.fares.active : t.fares.inactive,
              <span key="actions" className="flex gap-1">
                <Button variant="secondary" className="btn-sm" onClick={() => setEditing(fare)}>
                  {t.common.edit}
                </Button>
                <Button
                  variant="secondary"
                  className="btn-sm"
                  aria-label={fill(t.fares.removeOne, { name: fare.destination })}
                  onClick={() => (asking === fare.id ? remove.mutate(fare.id) : setAsking(fare.id))}
                >
                  {asking === fare.id ? t.common.confirm : t.common.remove}
                </Button>
              </span>,
            ],
          }))}
        />
      )}
    </div>
  );
}

function Form({ fare, done }: { fare?: Fare; done: () => void }) {
  const { save } = useFareActions();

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
              id: fare?.id,
              origin: value('origin'),
              destination: value('destination'),
              price_amount: Number(value('price_amount')),
              active: data.get('active') === 'on',
            },
            { onSuccess: done },
          );
        }}
      >
        <Field
          label={t.fares.origin}
          name="origin"
          placeholder="Aéroport Félix-Houphouët-Boigny"
          defaultValue={fare?.origin}
          required
          maxLength={120}
        />
        <Field
          label={t.fares.destination}
          name="destination"
          placeholder="Cocody"
          defaultValue={fare?.destination}
          required
          maxLength={120}
        />
        <Field
          label={t.fares.price}
          name="price_amount"
          type="number"
          min={0}
          placeholder="8000"
          defaultValue={fare?.price.amount}
          required
        />
        <label className="flex items-center gap-2 self-end py-2">
          <input type="checkbox" name="active" defaultChecked={fare?.active ?? true} />
          {t.fares.listed}
        </label>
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
