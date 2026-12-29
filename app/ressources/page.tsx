import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { ResourceList } from '@/features/catalog/ResourceList';

export const metadata: Metadata = { title: t.menu.resources };

export default function Page() {
  return <ResourceList />;
}
