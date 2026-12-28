'use client';

import { useState } from 'react';
import { Button, Card, Failure, Field, Loading, Notice } from '@/components/ui';
import type { Establishment } from '@/lib/api/types';
import { atLeast, useUser } from '@/features/session/hooks';
import { useEstablishments, useSaveEstablishment } from './hooks';

export function Establishments() {
  const list = useEstablishments();
  const user = useUser();
  const [adding, setAdding] = useState(false);

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Établissements</h1>
      {list.isPending && <Loading />}
      {list.error && <Failure error={list.error} />}
      {list.data?.map((e) => (
        <Form key={e.id} establishment={e} />
      ))}
      {atLeast(user.data?.role, 'admin') &&
        (adding ? (
          <Form done={() => setAdding(false)} />
        ) : (
          <Button onClick={() => setAdding(true)}>Ajouter un établissement</Button>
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
        <Field label="Nom" name="name" defaultValue={establishment?.name} required />
        <Field
          label="Fuseau horaire"
          name="timezone"
          defaultValue={establishment?.timezone ?? 'Africa/Abidjan'}
          required
        />
        <Field label="Adresse" name="address" defaultValue={establishment?.address ?? ''} />
        <Field label="E-mail" name="email" type="email" defaultValue={establishment?.email ?? ''} />
        <Field label="Téléphone" name="phone" type="tel" defaultValue={establishment?.phone ?? ''} />
        <div className="space-y-2 sm:col-span-2">
          {save.error && <Notice tone="error">{save.error.message}</Notice>}
          {save.isSuccess && <Notice tone="success">Enregistré.</Notice>}
          <Button type="submit" disabled={save.isPending}>
            Enregistrer
          </Button>
        </div>
      </form>
    </Card>
  );
}
