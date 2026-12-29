'use client';

import { Button, Field } from '@/components/ui';
import type { ResourceInput } from '@/lib/api/types';
import { fill, t } from '@/lib/i18n';

type Amenity = NonNullable<ResourceInput['amenities']>[number];
type Bedroom = NonNullable<ResourceInput['bedrooms']>[number];

export function Amenities({ value, onChange }: { value: Amenity[]; onChange: (value: Amenity[]) => void }) {
  return (
    <fieldset className="grid gap-x-3 sm:col-span-2 sm:grid-cols-2">
      <legend className="font-medium">{t.resources.amenities}</legend>
      {(Object.keys(t.resources.amenityLabels) as Amenity[]).map((key) => (
        <label key={key} className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            className="size-5"
            checked={value.includes(key)}
            onChange={(e) => onChange(e.target.checked ? [...value, key] : value.filter((v) => v !== key))}
          />
          {t.resources.amenityLabels[key]}
        </label>
      ))}
    </fieldset>
  );
}

export function Bedrooms({ value, onChange }: { value: Bedroom[]; onChange: (value: Bedroom[]) => void }) {
  const change = (index: number, patch: Partial<Bedroom>) =>
    onChange(value.map((room, i) => (i === index ? { ...room, ...patch } : room)));

  return (
    <fieldset className="space-y-2 sm:col-span-2">
      <legend className="font-medium">{t.resources.bedrooms}</legend>
      {value.map((room, index) => (
        <div key={index} className="flex flex-wrap items-end gap-2">
          <div className="flex-1">
            <Field
              label={fill(t.resources.bedroomName, { number: index + 1 })}
              value={room.name}
              maxLength={60}
              onChange={(e) => change(index, { name: e.target.value })}
              required
            />
          </div>
          <div className="flex-1">
            <Field
              label={fill(t.resources.bedroomBeds, { number: index + 1 })}
              value={room.beds}
              maxLength={100}
              onChange={(e) => change(index, { beds: e.target.value })}
              required
            />
          </div>
          <Button
            type="button"
            variant="secondary"
            aria-label={fill(t.resources.removeBedroom, { number: index + 1 })}
            onClick={() => onChange(value.filter((_, i) => i !== index))}
          >
            {t.common.remove}
          </Button>
        </div>
      ))}
      <Button type="button" variant="secondary" onClick={() => onChange([...value, { name: '', beds: '' }])}>
        {t.resources.addBedroom}
      </Button>
    </fieldset>
  );
}
