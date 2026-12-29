import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Audit } from '@/features/admin/Audit';

export const metadata: Metadata = { title: t.menu.audit };

export default function Page() {
  return <Audit />;
}
