'use client';

import { Field, Loading, Notice, Failure } from '@/components/ui';
import { formatTime, today } from '@/lib/format';
import { useAvailability } from './hooks';
import { t } from '@/lib/i18n';

export interface When {
  starts_at?: string;
  start_date?: string;
  end_date?: string;
}

/** Date and free slot for slot resources, arrival and departure for day resources. */
export function PeriodPicker({
  resourceId,
  mode,
  timeZone,
  partySize,
  date,
  onDate,
  value,
  onChange,
}: {
  resourceId: string;
  mode: 'slot' | 'period';
  timeZone: string;
  partySize: number;
  date: string;
  onDate: (date: string) => void;
  value: When;
  onChange: (value: When) => void;
}) {
  const slots = useAvailability(mode === 'slot' ? resourceId : '', date, partySize);

  if (mode === 'period') {
    return (
      <div className="flex flex-wrap gap-3">
        <Field
          label={t.entry.arrival}
          type="date"
          min={today(timeZone)}
          value={value.start_date ?? ''}
          onChange={(e) => onChange({ ...value, start_date: e.target.value })}
          required
        />
        <Field
          label={t.entry.departure}
          type="date"
          min={value.start_date}
          value={value.end_date ?? ''}
          onChange={(e) => onChange({ ...value, end_date: e.target.value })}
          required
        />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Field
        label={t.fields.date}
        type="date"
        min={today(timeZone)}
        value={date}
        onChange={(e) => {
          onDate(e.target.value);
          onChange({});
        }}
      />
      {slots.isLoading && <Loading />}
      {slots.error && <Failure error={slots.error} />}
      {slots.data?.length === 0 && <Notice>{t.entry.noSlot}</Notice>}
      <div className="flex flex-wrap gap-2">
        {slots.data?.map((slot) => (
          <button
            type="button"
            key={slot.starts_at}
            // Staff may book inside the minimum notice, which the public calendar shows as taken.
            aria-pressed={value.starts_at === slot.starts_at}
            onClick={() => onChange({ starts_at: slot.starts_at })}
            className={`min-h-11 rounded-md border px-3 ${value.starts_at === slot.starts_at ? 'bg-accent text-on-accent' : ''} ${slot.available ? '' : 'line-through text-muted'}`}
          >
            {formatTime(slot.starts_at, timeZone)}
          </button>
        ))}
      </div>
    </div>
  );
}
