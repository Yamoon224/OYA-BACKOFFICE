import { Suspense } from 'react';
import { ResetPassword } from '@/features/session/screens';

export default function Page() {
  return (
    <Suspense>
      <ResetPassword />
    </Suspense>
  );
}
