'use client';

import { useState } from 'react';
import { Button, Card, Failure, Field, Loading, Notice, Select } from '@/components/ui';
import type { Role, User } from '@/lib/api/types';
import { roleLabels } from '@/lib/labels';
import { useEstablishments } from '@/features/catalog/hooks';
import { useUser } from '@/features/session/hooks';
import { useSaveStaff, useStaff } from './hooks';

export function Staff() {
  const [page, setPage] = useState(1);
  const staff = useStaff(page);
  const [editing, setEditing] = useState<User | 'new' | null>(null);
  const me = useUser();

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Utilisateurs internes</h1>
      {editing ? (
        <StaffForm
          key={editing === 'new' ? 0 : editing.id}
          user={editing === 'new' ? undefined : editing}
          done={() => setEditing(null)}
        />
      ) : (
        <Button onClick={() => setEditing('new')}>Inviter un utilisateur</Button>
      )}
      {staff.isPending && <Loading />}
      {staff.error && <Failure error={staff.error} />}
      <ul className="space-y-2">
        {staff.data?.data.map((user) => (
          <li key={user.id}>
            <Card className="flex items-center gap-3">
              <div className="mr-auto">
                <p className="font-bold">{user.name}</p>
                <p className="text-muted">
                  {user.email} · {roleLabels[user.role]}
                  {user.disabled && ' · Désactivé'}
                  {!user.two_factor_enabled && ' · 2FA non activée'}
                </p>
              </div>
              {user.id !== me.data?.id && (
                <Button variant="secondary" onClick={() => setEditing(user)}>
                  Modifier
                </Button>
              )}
            </Card>
          </li>
        ))}
      </ul>
      {staff.data && staff.data.meta.total > staff.data.meta.per_page && (
        <div className="flex gap-2">
          <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Précédent
          </Button>
          <Button
            variant="secondary"
            disabled={page * staff.data.meta.per_page >= staff.data.meta.total}
            onClick={() => setPage(page + 1)}
          >
            Suivant
          </Button>
        </div>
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
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          save.mutate(
            {
              id: user?.id,
              name: String(data.get('name') ?? ''),
              email: String(data.get('email') ?? ''),
              role: String(data.get('role')) as Exclude<Role, 'client'>,
              establishment_ids: data.getAll('establishments').map(Number),
              disabled: data.get('disabled') === 'on',
            },
            { onSuccess: done },
          );
        }}
      >
        {!user && (
          <>
            <Field label="Nom" name="name" required />
            <Field
              label="Adresse e-mail"
              name="email"
              type="email"
              hint="Un lien pour choisir son mot de passe sera envoyé."
              required
            />
          </>
        )}
        {user && <p className="font-bold">{user.name}</p>}
        <Select label="Rôle" name="role" defaultValue={user?.role ?? 'agent'}>
          {(['agent', 'manager', 'admin'] as const).map((role) => (
            <option key={role} value={role}>
              {roleLabels[role]}
            </option>
          ))}
        </Select>
        <fieldset>
          <legend className="font-medium">Établissements</legend>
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
            Compte désactivé
          </label>
        )}
        {save.error && <Notice tone="error">{save.error.message}</Notice>}
        <div className="flex gap-2">
          <Button type="submit" disabled={save.isPending}>
            Enregistrer
          </Button>
          <Button variant="secondary" onClick={done}>
            Annuler
          </Button>
        </div>
      </form>
    </Card>
  );
}
