import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Rides } from '@/features/transport/Rides';

export const metadata: Metadata = { title: t.menu.rides };

export default function Page() {
  return <Rides />;
}
