import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Establishments } from '@/features/catalog/Establishments';

export const metadata: Metadata = { title: t.menu.establishments };

export default function Page() {
  return <Establishments />;
}
