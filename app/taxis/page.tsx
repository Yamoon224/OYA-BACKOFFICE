import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Taxis } from '@/features/transport/Taxis';

export const metadata: Metadata = { title: t.menu.taxis };

export default function Page() {
  return <Taxis />;
}
