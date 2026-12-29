'use client';

import { useState } from 'react';
import { Failure, Loading } from '@/components/ui';
import { DataTable, Pager } from '@/components/ui/DataTable';
import { useAudit } from './hooks';
import { t } from '@/lib/i18n';

export function Audit() {
  const [page, setPage] = useState(1);
  const audit = useAudit(page);

  if (audit.isPending) return <Loading />;
  if (audit.error) return <Failure error={audit.error} />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.audit.title}</h1>
      <DataTable
        label={t.audit.title}
        headers={t.audit.columns}
        rows={audit.data.data.map((e) => ({
          key: String(e.id),
          cells: [
            e.created_at,
            e.actor_id ?? t.audit.system,
            e.action,
            `${e.subject_type} ${e.subject_id}`,
            <span key="context" title={String(e.context ?? '')}>
              {e.context}
            </span>,
            e.ip_address,
          ],
        }))}
      />
      <Pager page={page} pages={Math.ceil(audit.data.meta.total / audit.data.meta.per_page)} onPage={setPage} />
    </div>
  );
}
