import type { Metadata } from 'next';
import { t } from '@/lib/i18n';
import { Suspense } from 'react';
import { ResetPassword } from '@/features/session/screens';

export const metadata: Metadata = { title: t.auth.reset };

export default function Page() {
  return (
    <Suspense>
      <ResetPassword />
    </Suspense>
  );
}
