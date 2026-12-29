import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Profile } from '@/features/session/Profile';

export const metadata: Metadata = { title: t.userMenu.profile };

export default function Page() {
  return <Profile />;
}
