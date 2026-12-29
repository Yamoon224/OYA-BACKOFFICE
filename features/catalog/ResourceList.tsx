'use client';

import Link from 'next/link';
import { buttonClass, Empty, Failure, Loading } from '@/components/ui';
import { DataTable } from '@/components/ui/DataTable';
import { formatPrice } from '@/lib/format';
import { useResources } from './hooks';
import { t } from '@/lib/i18n';

export function ResourceList() {
  const resources = useResources();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="mr-auto text-2xl font-bold">{t.resources.title}</h1>
        <Link href="/ressources/nouvelle" className={buttonClass()}>
          {t.resources.create}
        </Link>
      </div>
      {resources.isPending && <Loading />}
      {resources.error && <Failure error={resources.error} retry={() => void resources.refetch()} />}
      {resources.data?.length === 0 && <Empty>{t.resources.empty}</Empty>}
      {resources.data && resources.data.length > 0 && (
        <DataTable
          label={t.resources.title}
          headers={t.resources.columns}
          pageSize={10}
          rows={resources.data.map((r) => ({
            key: r.id,
            cells: [
              <Link key="name" href={`/ressources/${r.id}`} className="font-bold text-accent underline">
                {r.name}
              </Link>,
              r.establishment.name,
              `${r.capacity} ${t.common.persons}`,
              formatPrice(r.price),
              r.published ? t.resources.published : t.resources.unpublished,
            ],
          }))}
        />
      )}
    </div>
  );
}
