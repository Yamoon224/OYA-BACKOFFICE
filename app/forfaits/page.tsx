import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Fares } from '@/features/transport/Fares';

export const metadata: Metadata = { title: t.menu.fares };

export default function Page() {
  return <Fares />;
}
