import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { ForgotPassword } from '@/features/session/screens';

export const metadata: Metadata = { title: t.session.forgot };

export default function Page() {
  return <ForgotPassword />;
}
