'use client';

import { Failure, Loading } from '@/components/ui';
import { DataTable, useListState } from '@/components/ui/DataTable';
import { useAudit } from './hooks';
import { t } from '@/lib/i18n';

export function Audit() {
  const list = useListState();
  const audit = useAudit(list.query);

  if (audit.isPending) return <Loading />;
  if (audit.error) return <Failure error={audit.error} />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.audit.title}</h1>
      <DataTable
        label={t.audit.title}
        headers={t.audit.columns}
        sortKeys={['created_at', 'actor_id', 'action', 'subject_type', null, 'ip_address']}
        list={list}
        meta={audit.data.meta}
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
    </div>
  );
}
