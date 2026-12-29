import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Staff } from '@/features/admin/Staff';

export const metadata: Metadata = { title: t.menu.users };

export default function Page() {
  return <Staff />;
}
