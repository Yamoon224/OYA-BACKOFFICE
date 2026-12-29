'use client';

import { useState } from 'react';
import { Button, Card, Failure, Field, Loading, Notice, Select } from '@/components/ui';
import { DataTable, Pager } from '@/components/ui/DataTable';
import type { Role, User } from '@/lib/api/types';
import { roleLabels } from '@/lib/labels';
import { useEstablishments } from '@/features/catalog/hooks';
import { useUser } from '@/features/session/hooks';
import { useSaveStaff, useStaff } from './hooks';
import { t } from '@/lib/i18n';

export function Staff() {
  const [page, setPage] = useState(1);
  const staff = useStaff(page);
  const [editing, setEditing] = useState<User | 'new' | null>(null);
  const me = useUser();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.users.title}</h1>
      {editing ? (
        <StaffForm
          key={editing === 'new' ? 0 : editing.id}
          user={editing === 'new' ? undefined : editing}
          done={() => setEditing(null)}
        />
      ) : (
        <Button onClick={() => setEditing('new')}>{t.users.invite}</Button>
      )}
      {staff.isPending && <Loading />}
      {staff.error && <Failure error={staff.error} />}
      {staff.data && (
        <DataTable
          label={t.users.title}
          headers={t.users.columns}
          rows={staff.data.data.map((user) => ({
            key: user.id,
            cells: [
              <strong key="name">{user.name}</strong>,
              user.email,
              roleLabels[user.role],
              [user.disabled ? t.users.disabled : t.users.active, !user.two_factor_enabled && t.users.no2fa]
                .filter(Boolean)
                .join(' · '),
              user.id !== me.data?.id && (
                <Button key="edit" variant="secondary" onClick={() => setEditing(user)}>
                  {t.common.edit}
                </Button>
              ),
            ],
          }))}
        />
      )}
      {staff.data && staff.data.meta.total > staff.data.meta.per_page && (
        <Pager page={page} pages={Math.ceil(staff.data.meta.total / staff.data.meta.per_page)} onPage={setPage} />
      )}
    </div>
  );
}

function StaffForm({ user, done }: { user?: User; done: () => void }) {
  const establishments = useEstablishments();
  const save = useSaveStaff();

  return (
    <Card>
      <form
        className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-4"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          save.mutate(
            {
              id: user?.id,
              name: String(data.get('name') ?? ''),
              email: String(data.get('email') ?? ''),
              role: String(data.get('role')) as Exclude<Role, 'client'>,
              establishment_ids: data.getAll('establishments').map(String),
              disabled: data.get('disabled') === 'on',
            },
            { onSuccess: done },
          );
        }}
      >
        {!user && (
          <>
            <Field label={t.fields.name} name="name" required />
            <Field label={t.fields.email} name="email" type="email" hint={t.users.inviteHint} required />
          </>
        )}
        {user && <p className="font-bold">{user.name}</p>}
        <Select label={t.users.role} name="role" defaultValue={user?.role ?? 'agent'}>
          {(['agent', 'manager', 'admin'] as const).map((role) => (
            <option key={role} value={role}>
              {roleLabels[role]}
            </option>
          ))}
        </Select>
        <fieldset>
          <legend className="font-medium">{t.users.establishments}</legend>
          {establishments.data?.map((e) => (
            <label key={e.id} className="flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                name="establishments"
                value={e.id}
                className="size-5"
                defaultChecked={user?.establishment_ids.includes(e.id)}
              />
              {e.name}
            </label>
          ))}
        </fieldset>
        {user && (
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" name="disabled" className="size-5" defaultChecked={user.disabled} />
            {t.users.disabledAccount}
          </label>
        )}
        {save.error && <Notice tone="error">{save.error.message}</Notice>}
        <div className="flex gap-2">
          <Button type="submit" disabled={save.isPending}>
            {t.common.save}
          </Button>
          <Button variant="secondary" onClick={done}>
            {t.common.cancel}
          </Button>
        </div>
      </form>
    </Card>
  );
}
