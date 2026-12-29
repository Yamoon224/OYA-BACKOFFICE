import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Reports } from '@/features/admin/Reports';

export const metadata: Metadata = { title: t.menu.reports };

export default function Page() {
  return <Reports />;
}
