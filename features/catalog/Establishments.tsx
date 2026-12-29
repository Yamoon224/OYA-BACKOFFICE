'use client';

import { useState } from 'react';
import { Button, Card, Failure, Field, Loading, Notice } from '@/components/ui';
import type { Establishment } from '@/lib/api/types';
import { atLeast, useUser } from '@/features/session/hooks';
import { useEstablishments, useSaveEstablishment } from './hooks';
import { t } from '@/lib/i18n';

export function Establishments() {
  const list = useEstablishments();
  const user = useUser();
  const [adding, setAdding] = useState(false);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.establishments.title}</h1>
      {list.isPending && <Loading />}
      {list.error && <Failure error={list.error} />}
      <div className="grid items-start gap-4 xl:grid-cols-2">
        {list.data?.map((e) => (
          <Form key={e.id} establishment={e} />
        ))}
      </div>
      {atLeast(user.data?.role, 'admin') &&
        (adding ? (
          <Form done={() => setAdding(false)} />
        ) : (
          <Button onClick={() => setAdding(true)}>{t.establishments.add}</Button>
        ))}
    </div>
  );
}

function Form({ establishment, done }: { establishment?: Establishment; done?: () => void }) {
  const save = useSaveEstablishment();

  return (
    <Card>
      <form
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const value = (name: string) => String(data.get(name) ?? '').trim() || null;
          save.mutate(
            {
              id: establishment?.id,
              name: value('name') ?? '',
              timezone: value('timezone') ?? '',
              address: value('address'),
              email: value('email'),
              phone: value('phone'),
            },
            { onSuccess: done },
          );
        }}
      >
        <Field label={t.fields.name} name="name" defaultValue={establishment?.name} required />
        <Field
          label={t.establishments.timezone}
          name="timezone"
          defaultValue={establishment?.timezone ?? 'Africa/Abidjan'}
          required
        />
        <Field label={t.establishments.address} name="address" defaultValue={establishment?.address ?? ''} />
        <Field label={t.establishments.email} name="email" type="email" defaultValue={establishment?.email ?? ''} />
        <Field label={t.fields.phone} name="phone" type="tel" defaultValue={establishment?.phone ?? ''} />
        <div className="space-y-2 sm:col-span-2">
          {save.error && <Notice tone="error">{save.error.message}</Notice>}
          {save.isSuccess && <Notice tone="success">{t.common.saved}</Notice>}
          <Button type="submit" disabled={save.isPending}>
            {t.common.save}
          </Button>
        </div>
      </form>
    </Card>
  );
}
