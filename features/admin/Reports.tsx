'use client';

import { useState } from 'react';
import { buttonClass, Empty, Failure, Field, Loading, Select } from '@/components/ui';
import { csvReportUrl } from '@/lib/api/client';
import { addDays, formatPrice, today } from '@/lib/format';
import { useEstablishments } from '@/features/catalog/hooks';
import { useReport } from './hooks';

export function Reports() {
  const [to, setTo] = useState(() => today());
  const [from, setFrom] = useState(() => addDays(today(), -29));
  const [establishment, setEstablishment] = useState(0);
  const establishments = useEstablishments();
  const report = useReport(from, to, establishment || undefined);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Statistiques</h1>
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Du" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        <Field label="Au" type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
        <Select label="Établissement" value={establishment} onChange={(e) => setEstablishment(Number(e.target.value))}>
          <option value={0}>Tous</option>
          {establishments.data?.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </Select>
        <a className={buttonClass('secondary')} href={csvReportUrl(from, to, establishment || undefined)}>
          Exporter en CSV
        </a>
      </div>
      {report.isLoading && <Loading />}
      {report.error && <Failure error={report.error} />}
      {report.data?.length === 0 && <Empty>Aucune réservation sur la période.</Empty>}
      {report.data && report.data.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b">
                {['Ressource', 'Réservations', 'Annulations', 'Absences', 'Occupation', 'Recettes prévues'].map((h) => (
                  <th key={h} scope="col" className="p-2">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {report.data.map((row) => (
                <tr key={`${row.resource_id}-${row.currency}`} className="border-b border-muted/30">
                  <th scope="row" className="p-2">
                    {row.resource_name}
                  </th>
                  <td className="p-2">{row.bookings}</td>
                  <td className="p-2">{row.cancelled}</td>
                  <td className="p-2">{row.no_show}</td>
                  <td className="p-2">
                    {row.occupancy_rate === null ? (
                      '-'
                    ) : (
                      <span className="flex items-center gap-2">
                        <span className="h-2 w-24 rounded bg-surface" aria-hidden="true">
                          <span
                            className="block h-2 rounded bg-accent"
                            style={{ width: `${row.occupancy_rate * 100}%` }}
                          />
                        </span>
                        {Math.round(row.occupancy_rate * 100)} %
                      </span>
                    )}
                  </td>
                  <td className="p-2">{formatPrice({ amount: row.revenue, currency: row.currency })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
