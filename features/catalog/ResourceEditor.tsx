'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button, Card, Failure, Field, Loading, Notice, Select } from '@/components/ui';
import type { AdminResource, ResourceInput, Window } from '@/lib/api/types';
import { minutesToTime, timeToMinutes } from '@/lib/format';
import { weekdays } from '@/lib/labels';
import { useEstablishments, usePhotos, useResources, useSaveResource, useSaveSchedule, useSchedule } from './hooks';

export function ResourceEditor({ id }: { id?: number }) {
  const resources = useResources();
  const establishments = useEstablishments();

  if (resources.isPending || establishments.isPending) return <Loading />;
  if (resources.error) return <Failure error={resources.error} />;
  const resource = resources.data.find((r) => r.id === id);
  if (id && !resource) return <Notice tone="error">Ressource introuvable.</Notice>;

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">{resource?.name ?? 'Nouvelle ressource'}</h1>
      <Details resource={resource} establishments={establishments.data ?? []} />
      {resource && <Photos resource={resource} />}
      {resource && <Schedule resourceId={resource.id} />}
    </div>
  );
}

const numbers = [
  ['capacity', 'Capacité (personnes)', 1],
  ['price_amount', 'Prix (plus petite unité de la devise)', 0],
  ['duration_minutes', 'Durée d’un créneau (min)', 5],
  ['buffer_minutes', 'Temps de battement (min)', 0],
  ['min_notice_minutes', 'Délai minimal de réservation (min)', 0],
  ['max_horizon_days', 'Horizon de réservation (jours)', 1],
  ['cancellation_hours', 'Annulation libre jusqu’à (h avant)', 0],
] as const;

function Details({
  resource,
  establishments,
}: {
  resource?: AdminResource;
  establishments: { id: number; name: string }[];
}) {
  const router = useRouter();
  const save = useSaveResource();
  const [input, setInput] = useState<ResourceInput>(() =>
    resource
      ? {
          establishment_id: resource.establishment_id,
          name: resource.name,
          type: resource.type,
          description: resource.description,
          mode: resource.mode,
          capacity: resource.capacity,
          is_exclusive: resource.is_exclusive,
          duration_minutes: resource.duration_minutes,
          buffer_minutes: resource.buffer_minutes,
          price_amount: resource.price.amount,
          currency: resource.price.currency,
          auto_confirm: resource.auto_confirm,
          min_notice_minutes: resource.min_notice_minutes,
          max_horizon_days: resource.max_horizon_days,
          cancellation_hours: resource.cancellation_hours,
          published: resource.published,
        }
      : {
          establishment_id: establishments[0]?.id ?? 0,
          name: '',
          type: 'room',
          description: '',
          mode: 'slot',
          capacity: 1,
          is_exclusive: true,
          duration_minutes: 60,
          buffer_minutes: 0,
          price_amount: 0,
          currency: 'XOF',
          auto_confirm: false,
          min_notice_minutes: 120,
          max_horizon_days: 90,
          cancellation_hours: 24,
          published: false,
        },
  );
  const set = <K extends keyof ResourceInput>(key: K, value: ResourceInput[K]) =>
    setInput((i) => ({ ...i, [key]: value }));
  const check = (key: 'is_exclusive' | 'auto_confirm' | 'published', label: string) => (
    <label className="flex min-h-11 items-center gap-3">
      <input type="checkbox" className="size-5" checked={input[key]} onChange={(e) => set(key, e.target.checked)} />
      {label}
    </label>
  );

  return (
    <Card>
      <form
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate(
            { id: resource?.id, input },
            { onSuccess: (saved) => !resource && router.push(`/ressources/${saved.id}`) },
          );
        }}
      >
        <Select
          label="Établissement"
          value={input.establishment_id}
          disabled={!!resource}
          onChange={(e) => set('establishment_id', Number(e.target.value))}
        >
          {establishments.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </Select>
        <Field label="Nom" value={input.name} onChange={(e) => set('name', e.target.value)} required />
        <Field label="Type" value={input.type} onChange={(e) => set('type', e.target.value)} required />
        <Select
          label="Mode de réservation"
          value={input.mode}
          onChange={(e) => set('mode', e.target.value as ResourceInput['mode'])}
        >
          <option value="slot">Par créneau</option>
          <option value="period">Par période (jours)</option>
        </Select>
        {numbers.map(([key, label, min]) => (
          <Field
            key={key}
            label={label}
            type="number"
            min={min}
            value={input[key]}
            onChange={(e) => set(key, e.target.valueAsNumber || 0)}
            required
          />
        ))}
        <Field
          label="Devise (ISO)"
          value={input.currency}
          maxLength={3}
          onChange={(e) => set('currency', e.target.value.toUpperCase())}
          required
        />
        <label className="space-y-1 sm:col-span-2">
          <span className="block font-medium">Description</span>
          <textarea
            className="w-full rounded-md border bg-background p-2"
            rows={4}
            value={input.description ?? ''}
            onChange={(e) => set('description', e.target.value)}
          />
        </label>
        <div className="sm:col-span-2">
          {check('is_exclusive', 'Une seule réservation à la fois (sinon la capacité est partagée)')}
          {check('auto_confirm', 'Confirmation automatique')}
          {check('published', 'Publiée sur le site et l’application')}
        </div>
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

function Photos({ resource }: { resource: AdminResource }) {
  const { add, remove } = usePhotos(resource.id);

  return (
    <Card className="space-y-3">
      <h2 className="font-bold">Photos</h2>
      <ul className="flex flex-wrap gap-3">
        {resource.photos.map((photo) => (
          <li key={photo.id} className="space-y-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.url} alt={resource.name} className="h-24 w-40 rounded-md object-cover" />
            <Button variant="secondary" onClick={() => remove.mutate(photo.id)}>
              Retirer
            </Button>
          </li>
        ))}
      </ul>
      <Field
        label="Ajouter une photo (JPEG, PNG ou WebP, 5 Mo maximum)"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) add.mutate(file);
          e.target.value = '';
        }}
      />
      {(add.error ?? remove.error) && <Notice tone="error">{(add.error ?? remove.error)?.message}</Notice>}
    </Card>
  );
}

function Schedule({ resourceId }: { resourceId: number }) {
  const schedule = useSchedule(resourceId);

  if (schedule.isPending) return <Loading />;
  if (schedule.error) return <Failure error={schedule.error} />;

  return <ScheduleForm resourceId={resourceId} initial={schedule.data} />;
}

function ScheduleForm({ resourceId, initial }: { resourceId: number; initial: Window[] }) {
  const save = useSaveSchedule(resourceId);
  const [windows, setWindows] = useState(initial);
  const change = (index: number, patch: Partial<Window>) =>
    setWindows((all) => all.map((w, i) => (i === index ? { ...w, ...patch } : w)));

  return (
    <Card className="space-y-3">
      <h2 className="font-bold">Horaires d’ouverture (heure de l’établissement)</h2>
      {weekdays.map((name, day) => (
        <fieldset key={name} className="flex flex-wrap items-end gap-2">
          <legend className="font-medium">{name}</legend>
          {windows.map((w, index) =>
            w.weekday !== day + 1 ? null : (
              <div key={index} className="flex items-end gap-1">
                <Field
                  label="De"
                  type="time"
                  value={minutesToTime(w.opens_at_minute)}
                  onChange={(e) => change(index, { opens_at_minute: timeToMinutes(e.target.value) })}
                />
                <Field
                  label="À"
                  type="time"
                  value={minutesToTime(w.closes_at_minute % 1440)}
                  onChange={(e) => change(index, { closes_at_minute: timeToMinutes(e.target.value) || 1440 })}
                />
                <Button
                  variant="secondary"
                  aria-label={`Retirer la plage du ${name}`}
                  onClick={() => setWindows((all) => all.filter((_, i) => i !== index))}
                >
                  ×
                </Button>
              </div>
            ),
          )}
          <Button
            variant="secondary"
            aria-label={`Ajouter une plage le ${name}`}
            onClick={() =>
              setWindows((all) => [...all, { weekday: day + 1, opens_at_minute: 540, closes_at_minute: 1020 }])
            }
          >
            +
          </Button>
        </fieldset>
      ))}
      {save.error && <Notice tone="error">{save.error.message}</Notice>}
      {save.isSuccess && <Notice tone="success">Horaires enregistrés.</Notice>}
      <Button onClick={() => save.mutate(windows)} disabled={save.isPending}>
        Enregistrer les horaires
      </Button>
    </Card>
  );
}
