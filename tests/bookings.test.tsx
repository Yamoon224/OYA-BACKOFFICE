import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BookingDetail } from '@/features/bookings/BookingDetail';
import { BookingList } from '@/features/bookings/BookingList';
import { LiveAlerts } from '@/features/bookings/LiveAlerts';
import { ManualEntry } from '@/features/bookings/ManualEntry';
import { PendingBoard } from '@/features/bookings/PendingBoard';
import { Planning } from '@/features/bookings/Planning';
import { answer, booking, catalogue, open, paged, sent, slot } from './helpers';

const post = (path: string) => sent.find((r) => r.method === 'POST' && r.path === path);

beforeEach(() => catalogue());

describe('reception board', () => {
  it('confirms, or refuses with a reason', async () => {
    answer('get', '/admin/bookings', paged([booking('1')]));
    answer('post', '/admin/bookings/1/confirm', { data: booking('1', 'confirmed') });
    answer('post', '/admin/bookings/1/reject', { data: booking('1', 'rejected') });
    const { user } = open(<PendingBoard />);

    await user.click(await screen.findByRole('button', { name: 'Confirmer' }));
    await waitFor(() => expect(post('/admin/bookings/1/confirm')).toBeDefined());

    await user.click(screen.getByRole('button', { name: 'Refuser' }));
    await user.type(screen.getByLabelText('Motif (transmis au client)'), 'Salle en travaux');
    await user.click(screen.getByRole('button', { name: 'Refuser' }));
    await waitFor(() => expect(post('/admin/bookings/1/reject')?.body).toEqual({ reason: 'Salle en travaux' }));
  });

  it('can be muted and says when nothing is waiting', async () => {
    answer('get', '/admin/bookings', paged([]));
    const { user } = open(
      <>
        <LiveAlerts />
        <PendingBoard />
      </>,
    );

    expect(await screen.findByText('Aucune demande à traiter.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Son : activé' }));
    expect(screen.getByRole('button', { name: 'Son : coupé' })).toBeVisible();
    expect(sent.find((r) => r.path === '/admin/bookings')?.headers.get('X-Background')).toBe('1');
  });
});

describe('list and planning', () => {
  it('filters and pages the bookings', async () => {
    answer('get', '/admin/bookings', paged([booking('1')], 1, 3));
    const { user } = open(<BookingList />);

    expect(await screen.findByRole('cell', { name: 'Awa Koné' })).toBeVisible();
    await user.selectOptions(screen.getByLabelText('Statut'), 'confirmed');
    await screen.findByRole('option', { name: 'Espace Démo' });
    await user.selectOptions(screen.getByLabelText('Établissement'), '1');
    await user.selectOptions(screen.getByLabelText('Ressource'), '3');
    await user.type(screen.getByLabelText('Date'), '2030-01-07');
    await user.type(screen.getByLabelText('Client ou numéro'), 'Awa');
    expect(await screen.findByRole('button', { name: 'Suivant' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Suivant' }));
    expect(await screen.findByText('2 / 3')).toBeVisible();
  });

  it('shows the day and the week of each resource', async () => {
    answer('get', '/admin/bookings', paged([booking('1', 'confirmed'), booking('2', 'cancelled', '11')]));
    const { user } = open(<Planning />);

    expect(await screen.findByRole('link', { name: /09:00 Awa Koné/ })).toHaveAttribute('href', '/reservations/1');
    expect(screen.queryByRole('link', { name: /11:00/ })).toBeNull();
    await user.selectOptions(screen.getByLabelText('Vue'), 'week');
    expect(screen.getAllByRole('columnheader')).toHaveLength(8);
    await user.click(screen.getByRole('button', { name: 'Suivant' }));
    await user.click(screen.getByRole('button', { name: 'Précédent' }));
    await user.selectOptions(screen.getByLabelText('Ressource'), '3');
  });
});

describe('one booking', () => {
  it('cancels with a reason', async () => {
    answer('get', '/admin/bookings/1', { data: booking('1', 'confirmed') });
    answer('post', '/admin/bookings/1/cancel', { data: booking('1', 'cancelled') });
    const { user } = open(<BookingDetail id="1" />);

    await user.click(await screen.findByRole('button', { name: 'Annuler la réservation' }));
    await user.type(screen.getByLabelText('Motif (transmis au client)'), 'Panne');
    await user.click(screen.getAllByRole('button', { name: 'Annuler la réservation' })[1]!);

    await waitFor(() => expect(post('/admin/bookings/1/cancel')?.body).toEqual({ reason: 'Panne' }));
  });

  it('marks a started booking and reschedules it', async () => {
    answer('get', '/admin/bookings/1', {
      data: { ...booking('1', 'confirmed'), starts_at: '2020-01-01T09:00:00+00:00' },
    });
    answer('post', '/admin/bookings/1/no-show', { data: booking('1', 'no_show') });
    answer('post', '/admin/bookings/1/reschedule', { data: booking('1', 'confirmed') });
    answer('get', '/resources/3/availability', { data: [slot] });
    const { user } = open(<BookingDetail id="1" />);

    await user.click(await screen.findByRole('button', { name: 'Client absent' }));
    await waitFor(() => expect(post('/admin/bookings/1/no-show')).toBeDefined());

    await user.click(screen.getByRole('button', { name: 'Reporter' }));
    await user.click(await screen.findByRole('button', { name: '14:00' }));
    await user.type(screen.getByLabelText('Motif'), 'À sa demande');
    await user.click(screen.getByRole('button', { name: 'Enregistrer le report' }));

    await waitFor(() =>
      expect(post('/admin/bookings/1/reschedule')?.body).toMatchObject({ starts_at: slot.starts_at }),
    );
  });

  it('records a phone booking', async () => {
    answer('get', '/resources/3/availability', { data: [slot] });
    answer('post', '/admin/bookings', { data: booking('9', 'confirmed') }, 201);
    const { user } = open(<ManualEntry />);

    await user.click(await screen.findByRole('button', { name: '14:00' }));
    await user.type(screen.getByLabelText('Nom du client'), 'M. Traoré');
    await user.type(screen.getByLabelText('Téléphone'), '0700000000');
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));

    expect(within(await screen.findByRole('status')).getByRole('link', { name: 'R-9' })).toBeVisible();
    expect(post('/admin/bookings')?.headers.get('Idempotency-Key')).toBeTruthy();
  });

  it('takes arrival and departure for resources booked by the day', async () => {
    answer('get', '/admin/resources', {
      data: [
        { ...{ id: '3', mode: 'period', capacity: 2 }, name: 'Chambre', establishment: { name: 'E', timezone: 'UTC' } },
      ],
    });
    answer('post', '/admin/bookings', { title: 'Indisponible', code: 'slot_unavailable' }, 409);
    const { user } = open(<ManualEntry />);

    await user.type(await screen.findByLabelText('Arrivée'), '2030-01-07');
    await user.type(screen.getByLabelText('Départ'), '2030-01-09');
    await user.type(screen.getByLabelText('Nom du client'), 'Mme Diallo');
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));

    expect(await screen.findByText('Indisponible')).toBeVisible();
  });
});

describe('live alerts', () => {
  it('announces a new booking as it arrives', async () => {
    let arrive: (alert: object) => void = () => {};
    const realtime = await import('@/lib/api/realtime');
    vi.spyOn(realtime, 'listenForAlerts').mockImplementation((ids, onAlert, onState) => {
      if (ids.length) {
        arrive = onAlert as (alert: object) => void;
        onState(true);
      }
      return () => {};
    });
    localStorage.setItem('alert-sound', 'off');
    answer('get', '/admin/bookings', paged([]));
    open(<LiveAlerts />);

    expect(await screen.findByText('Temps réel actif')).toBeVisible();
    arrive({ establishmentId: '1', type: 'created', bookingId: '4', number: 'R-4' });
    expect(await screen.findByText('Nouvelle réservation R-4')).toBeVisible();
  });
});
