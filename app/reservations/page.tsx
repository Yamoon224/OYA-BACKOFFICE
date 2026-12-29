import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { BookingList } from '@/features/bookings/BookingList';

export const metadata: Metadata = { title: t.menu.bookings };

export default function Page() {
  return <BookingList />;
}
