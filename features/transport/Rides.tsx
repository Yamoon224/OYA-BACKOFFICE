'use client';

import { Failure, Loading } from '@/components/ui';
import { DataTable, useListState } from '@/components/ui/DataTable';
import { formatPrice } from '@/lib/format';
import { t } from '@/lib/i18n';
import { useRides } from './hooks';

const when = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso));

export function Rides() {
  const list = useListState();
  const rides = useRides(list.query);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.rides.title}</h1>
      {rides.isPending && <Loading />}
      {rides.error && <Failure error={rides.error} />}
      {rides.data && (
        <DataTable
          label={t.rides.title}
          headers={t.rides.columns}
          sortKeys={['number', 'requested_at', 'passenger_name', null, 'destination', null, 'status', null]}
          list={list}
          meta={rides.data.meta}
          rows={rides.data.data.map((ride) => ({
            key: ride.id,
            cells: [
              ride.number,
              when(ride.requested_at),
              `${ride.passenger_name} · ${ride.passenger_phone}`,
              <a
                key="map"
                className="underline"
                href={`https://www.openstreetmap.org/?mlat=${ride.pickup.latitude}&mlon=${ride.pickup.longitude}#map=17/${ride.pickup.latitude}/${ride.pickup.longitude}`}
                target="_blank"
                rel="noreferrer"
              >
                {t.rides.map}
              </a>,
              ride.destination,
              `${ride.driver?.name ?? '-'}${ride.price ? ` · ${formatPrice(ride.price)}` : ''}`,
              t.rides.status[ride.status],
              t.rides.calls[ride.call_status],
            ],
          }))}
        />
      )}
    </div>
  );
}
