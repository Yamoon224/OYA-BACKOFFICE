import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Reviews } from '@/features/admin/Reviews';

export const metadata: Metadata = { title: t.menu.reviews };

export default function Page() {
  return <Reviews />;
}
