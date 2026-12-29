import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { Audit } from '@/features/admin/Audit';
import { Closures } from '@/features/admin/Closures';
import { Reports } from '@/features/admin/Reports';
import { Staff } from '@/features/admin/Staff';
import { Templates } from '@/features/admin/Templates';
import { Establishments } from '@/features/catalog/Establishments';
import { ResourceEditor } from '@/features/catalog/ResourceEditor';
import { ResourceList } from '@/features/catalog/ResourceList';
import { account, answer, catalogue, establishment, open, paged, resource, router, sent } from './helpers';

const call = (method: string, path: string) => sent.find((r) => r.method === method && r.path === path);

beforeEach(() => {
  catalogue();
  answer('get', '/me', { user: account });
});

describe('catalogue', () => {
  it('lists the resources', async () => {
    open(<ResourceList />);
    expect(await screen.findByRole('link', { name: /Salle Baobab/ })).toHaveAttribute('href', '/ressources/3');
  });

  it('creates a resource', async () => {
    answer('post', '/admin/resources', { data: { ...resource, id: '4' } }, 201);
    const { user } = open(<ResourceEditor />);

    await user.type(await screen.findByLabelText('Nom'), 'Bureau');
    await user.click(screen.getByLabelText('Publiée sur le site et l’application'));
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() => expect(router.push).toHaveBeenCalledWith('/ressources/4'));
    expect(call('POST', '/admin/resources')?.body).toMatchObject({ name: 'Bureau', published: true });
  });

  it('edits a resource, its photos and its opening hours', async () => {
    answer('put', '/admin/resources/3', { data: resource });
    answer('get', '/admin/resources/3/schedule', {
      data: [{ weekday: 1, opens_at_minute: 540, closes_at_minute: 720 }],
    });
    answer('put', '/admin/resources/3/schedule', { data: [] });
    answer('delete', '/admin/resources/3/photos/5', null, 204);
    answer('post', '/admin/resources/3/photos', { data: resource }, 201);
    const { user } = open(<ResourceEditor id="3" />);

    await user.click((await screen.findAllByRole('button', { name: 'Enregistrer' }))[0]!);
    await user.click(screen.getByRole('button', { name: 'Retirer' }));
    await user.upload(screen.getByLabelText(/Ajouter une photo/), new File(['x'], 'a.png', { type: 'image/png' }));
    await user.click(await screen.findByRole('button', { name: 'Ajouter une plage le Mardi' }));
    await user.click(screen.getByRole('button', { name: 'Retirer la plage du Lundi' }));
    await user.click(screen.getByRole('button', { name: 'Enregistrer les horaires' }));

    await waitFor(() =>
      expect(call('PUT', '/admin/resources/3/schedule')?.body).toEqual({
        windows: [{ weekday: 2, opens_at_minute: 540, closes_at_minute: 1020 }],
      }),
    );
    expect(call('DELETE', '/admin/resources/3/photos/5')).toBeDefined();
  });

  it('adds and edits establishments', async () => {
    answer('put', '/admin/establishments/1', { data: establishment });
    answer('post', '/admin/establishments', { data: establishment }, 201);
    const { user } = open(<Establishments />);

    await user.click(await screen.findByRole('button', { name: 'Enregistrer' }));
    await user.click(await screen.findByRole('button', { name: 'Ajouter un établissement' }));
    await user.type(screen.getAllByLabelText('Nom')[1]!, 'Annexe');
    await user.click(screen.getAllByRole('button', { name: 'Enregistrer' })[1]!);

    await waitFor(() => expect(call('POST', '/admin/establishments')?.body).toMatchObject({ name: 'Annexe' }));
  });
});

describe('closures', () => {
  const closure = {
    id: '2',
    establishment_id: '1',
    resource_id: null,
    starts_at: '2030-01-01T00:00:00+00:00',
    ends_at: '2030-01-02T00:00:00+00:00',
    reason: 'Férié',
  };

  it('warns about affected bookings before closing (RG-10)', async () => {
    answer('get', '/admin/closures', { data: [closure] });
    answer('delete', '/admin/closures/2', null, 204);
    answer(
      'post',
      '/admin/closures',
      {
        title: 'Des réservations existent',
        code: 'closure_has_bookings',
        affected: [
          {
            id: '1',
            number: 'R-1',
            resource_name: 'Salle Baobab',
            starts_at: '2030-01-05T09:00:00+00:00',
            status: 'confirmed',
          },
        ],
      },
      409,
    );
    const { user } = open(<Closures />);

    await user.type(await screen.findByLabelText('Début'), '2030-01-05T00:00');
    await user.type(screen.getByLabelText('Fin'), '2030-01-06T00:00');
    await user.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(await screen.findByRole('link', { name: 'R-1' })).toBeVisible();

    answer('post', '/admin/closures', { data: { ...closure, affected: [] } }, 201);
    await user.click(screen.getByRole('button', { name: 'Fermer quand même' }));
    expect(await screen.findByText(/Fermeture enregistrée/)).toBeVisible();
    expect(sent.filter((r) => r.method === 'POST').at(-1)?.body).toMatchObject({ acknowledge: true });

    await user.click(screen.getByRole('button', { name: 'Supprimer' }));
    await waitFor(() => expect(call('DELETE', '/admin/closures/2')).toBeDefined());
  });
});

describe('administration', () => {
  it('invites and disables staff', async () => {
    const other = { ...account, id: '2', name: 'Koffi', role: 'agent', two_factor_enabled: false };
    answer('get', '/admin/users', paged([other], 1, 2));
    answer('post', '/admin/users', { user: other }, 201);
    answer('patch', '/admin/users/2', { user: other });
    const { user } = open(<Staff />);

    await user.click(screen.getByRole('button', { name: 'Inviter un utilisateur' }));
    await user.type(screen.getByLabelText('Nom'), 'Mariam');
    await user.type(screen.getByLabelText(/Adresse e-mail/), 'mariam@example.com');
    await user.click(await screen.findByLabelText('Espace Démo'));
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(call('POST', '/admin/users')?.body).toMatchObject({ establishment_ids: ['1'] }));

    await user.click(await screen.findByRole('button', { name: 'Modifier' }));
    await user.click(screen.getByLabelText('Compte désactivé'));
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    await waitFor(() => expect(call('PATCH', '/admin/users/2')?.body).toMatchObject({ disabled: true }));
    await user.click(await screen.findByRole('button', { name: 'Suivant' }));
  });

  it('shows occupancy and links to the CSV export', async () => {
    answer('get', '/admin/reports/occupancy', {
      data: [
        {
          resource_id: '3',
          resource_name: 'Salle Baobab',
          establishment_id: '1',
          bookings: 4,
          cancelled: 1,
          no_show: 0,
          booked_minutes: 240,
          open_minutes: 960,
          occupancy_rate: 0.25,
          revenue: 60000,
          currency: 'XOF',
        },
      ],
    });
    const { user } = open(<Reports />);

    expect(await screen.findByText('25 %')).toBeVisible();
    await screen.findByRole('option', { name: 'Espace Démo' });
    await user.selectOptions(screen.getByLabelText('Établissement'), '1');
    expect(screen.getByRole('link', { name: 'Exporter en CSV' })).toHaveAttribute(
      'href',
      expect.stringContaining('establishment_id=1'),
    );
  });

  it('lists the audit trail', async () => {
    answer(
      'get',
      '/admin/audit-logs',
      paged(
        [
          {
            id: '1',
            actor_id: null,
            action: 'booking.expired',
            subject_type: 'booking',
            subject_id: '4',
            context: null,
            ip_address: null,
            created_at: '2030-01-01 10:00:00',
          },
        ],
        1,
        2,
      ),
    );
    const { user } = open(<Audit />);

    expect(await screen.findByText('booking.expired')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Suivant' }));
  });

  it('customises a notification text and restores it', async () => {
    answer('get', '/admin/notification-templates', {
      data: [{ key: 'booking.confirmed', subject: 'Objet', body: 'Texte', customized: true }],
    });
    answer('put', '/admin/notification-templates/booking.confirmed', { data: {} });
    answer('delete', '/admin/notification-templates/booking.confirmed', null, 204);
    const { user } = open(<Templates />);

    await user.click(await screen.findByRole('button', { name: 'Enregistrer' }));
    await user.click(screen.getByRole('button', { name: 'Texte d’origine' }));

    await waitFor(() => expect(call('DELETE', '/admin/notification-templates/booking.confirmed')).toBeDefined());
    expect(call('PUT', '/admin/notification-templates/booking.confirmed')?.body).toEqual({
      subject: 'Objet',
      body: 'Texte',
    });
  });
});
