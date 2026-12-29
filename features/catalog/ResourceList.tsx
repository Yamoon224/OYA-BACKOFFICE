'use client';

import Link from 'next/link';
import { buttonClass, Card, Empty, Failure, Loading } from '@/components/ui';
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
      <ul className="grid gap-3 md:grid-cols-2">
        {resources.data?.map((r) => (
          <li key={r.id}>
            <Link href={`/ressources/${r.id}`}>
              <Card>
                <p className="font-bold">{r.name}</p>
                <p className="text-muted">{r.establishment.name}</p>
                <p>
                  {r.capacity} {t.common.persons} · {formatPrice(r.price)} ·{' '}
                  {r.published ? t.resources.published : t.resources.unpublished}
                </p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
