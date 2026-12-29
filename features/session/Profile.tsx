'use client';

import Link from 'next/link';
import { Button, Card, Field, Notice } from '@/components/ui';
import { roleLabels } from '@/lib/labels';
import { t } from '@/lib/i18n';
import { useUpdateProfile, useUser } from './hooks';

export function Profile() {
  const user = useUser();
  const update = useUpdateProfile();
  if (!user.data) return null;
  const { name, phone, email, role } = user.data;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.userMenu.profile}</h1>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card>
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              update.mutate({ name: String(data.get('name')), phone: String(data.get('phone')) || null });
            }}
          >
            {update.error && <Notice tone="error">{update.error.message}</Notice>}
            {update.isSuccess && <Notice tone="success">{t.userMenu.saved}</Notice>}
            <p className="text-muted">
              {email} · {roleLabels[role]}
            </p>
            <Field label={t.userMenu.name} name="name" defaultValue={name} required />
            <Field label={t.fields.phone} name="phone" type="tel" defaultValue={phone ?? ''} />
            <Button type="submit" disabled={update.isPending}>
              {t.common.save}
            </Button>
          </form>
        </Card>
        <Card className="space-y-2">
          <h2 className="title-rule text-lg font-bold">{t.session.twoFactorTitle}</h2>
          <p>{user.data.two_factor_enabled ? t.session.twoFactorActive : t.session.twoFactorIntro}</p>
          <Link className="text-accent underline" href="/securite">
            {t.session.twoFactorTitle}
          </Link>
        </Card>
      </div>
    </div>
  );
}
