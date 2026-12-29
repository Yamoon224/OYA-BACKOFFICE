import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Templates } from '@/features/admin/Templates';

export const metadata: Metadata = { title: t.menu.settings };

export default function Page() {
  return <Templates />;
}
