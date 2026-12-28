'use client';

import { useState } from 'react';
import { Button, Failure, Loading } from '@/components/ui';
import { useAudit } from './hooks';

export function Audit() {
  const [page, setPage] = useState(1);
  const audit = useAudit(page);

  if (audit.isPending) return <Loading />;
  if (audit.error) return <Failure error={audit.error} />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Journal d’audit</h1>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b">
              {['Date (UTC)', 'Auteur', 'Action', 'Objet', 'Détail', 'Adresse IP'].map((h) => (
                <th key={h} scope="col" className="p-2">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {audit.data.data.map((e) => (
              <tr key={e.id} className="border-b border-muted/30">
                <td className="p-2 whitespace-nowrap">{e.created_at}</td>
                <td className="p-2">{e.actor_id ?? 'système'}</td>
                <td className="p-2">{e.action}</td>
                <td className="p-2">
                  {e.subject_type} {e.subject_id}
                </td>
                <td className="p-2">{e.context}</td>
                <td className="p-2">{e.ip_address}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Précédent
        </Button>
        <Button
          variant="secondary"
          disabled={page * audit.data.meta.per_page >= audit.data.meta.total}
          onClick={() => setPage(page + 1)}
        >
          Suivant
        </Button>
      </div>
    </div>
  );
}
