import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { ManualEntry } from '@/features/bookings/ManualEntry';

export const metadata: Metadata = { title: t.menu.entry };

export default function Page() {
  return <ManualEntry />;
}
