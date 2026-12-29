import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Closures } from '@/features/admin/Closures';

export const metadata: Metadata = { title: t.menu.closures };

export default function Page() {
  return <Closures />;
}
