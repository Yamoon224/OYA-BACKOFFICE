import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { TwoFactorSetup } from '@/features/session/screens';

export const metadata: Metadata = { title: t.session.twoFactorTitle };

export default function Page() {
  return <TwoFactorSetup />;
}
