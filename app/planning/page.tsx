import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Planning } from '@/features/bookings/Planning';

export const metadata: Metadata = { title: t.menu.planning };

export default function Page() {
  return <Planning />;
}
