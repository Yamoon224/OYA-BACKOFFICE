import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Dashboard } from '@/features/admin/Dashboard';

export const metadata: Metadata = { title: t.dashboard.title };

export default function Page() {
  return <Dashboard />;
}
