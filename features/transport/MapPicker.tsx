'use client';

import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import { Button, Field } from '@/components/ui';
import { t } from '@/lib/i18n';

export type Point = { latitude: string; longitude: string };

/** Abidjan airport: where the map opens while no position is set. */
const DEFAULT_CENTRE: [number, number] = [5.2614, -3.9263];

const toLatLng = (point: Point): [number, number] | null => {
  const latitude = Number(point.latitude);
  const longitude = Number(point.longitude);
  return point.latitude !== '' && point.longitude !== '' && Number.isFinite(latitude) && Number.isFinite(longitude)
    ? [latitude, longitude]
    : null;
};

/** A position chosen by clicking the map, or typed in the two fields. */
export function MapPicker({ value, onChange }: { value: Point; onChange: (point: Point) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const place = useRef<(point: Point) => void>(() => {});
  const latest = useRef({ value, onChange });
  const [refused, setRefused] = useState(false);

  useEffect(() => {
    latest.current = { value, onChange };
    place.current(value);
  }, [value, onChange]);

  useEffect(() => {
    let remove = () => {};
    let gone = false;

    // Leaflet reads `window`: loaded in the browser only.
    void import('leaflet').then(({ default: L }) => {
      if (gone || !box.current) return;
      const start = toLatLng(latest.current.value);
      const map = L.map(box.current).setView(start ?? DEFAULT_CENTRE, 13);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(map);
      const marker = L.circleMarker(DEFAULT_CENTRE, { radius: 9, color: '#c3114e', fillOpacity: 0.8 });

      place.current = (point) => {
        const at = toLatLng(point);
        if (at) marker.setLatLng(at).addTo(map);
        else marker.remove();
        if (at && !map.getBounds().contains(at)) map.setView(at);
      };
      place.current(latest.current.value);
      map.on('click', ({ latlng }) =>
        latest.current.onChange({ latitude: latlng.lat.toFixed(6), longitude: latlng.lng.toFixed(6) }),
      );
      remove = () => map.remove();
    });

    return () => {
      gone = true;
      place.current = () => {};
      remove();
    };
  }, []);

  const locate = () =>
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setRefused(false);
        onChange({ latitude: coords.latitude.toFixed(6), longitude: coords.longitude.toFixed(6) });
      },
      () => setRefused(true),
    );

  return (
    <fieldset className="space-y-2 sm:col-span-2">
      <legend className="font-medium">{t.taxis.position}</legend>
      <p className="text-sm text-muted">{t.taxis.positionHint}</p>
      <div ref={box} className="isolate h-64 rounded-xl border border-muted/25" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label={t.taxis.latitude}
          placeholder="5.261400"
          inputMode="decimal"
          required
          value={value.latitude}
          onChange={(e) => onChange({ ...value, latitude: e.target.value })}
        />
        <Field
          label={t.taxis.longitude}
          placeholder="-3.926300"
          inputMode="decimal"
          required
          value={value.longitude}
          onChange={(e) => onChange({ ...value, longitude: e.target.value })}
        />
      </div>
      <Button type="button" variant="secondary" className="btn-sm" onClick={locate}>
        {t.taxis.useMine}
      </Button>
      {refused && <p className="text-sm text-danger">{t.taxis.refused}</p>}
    </fieldset>
  );
}
