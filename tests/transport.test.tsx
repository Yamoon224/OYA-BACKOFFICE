import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Taxis } from '@/features/transport/Taxis';
import { answer, open, sent } from './helpers';

const meta = { page: 1, per_page: 10, total: 1 };
const taxi = {
  id: 't1',
  driver_name: 'Koffi Yao',
  phone: '+225 00 00 00 00 01',
  vehicle: 'Toyota Corolla',
  plate: 'DEMO-001',
  seats: 4,
  base_latitude: 5.2614,
  base_longitude: -3.9263,
  position: { latitude: 5.2614, longitude: -3.9263, live: false },
  active: true,
  available: true,
  driver_link: 'http://localhost:3000/chauffeur/t1#cle=x',
};

describe('taxis', () => {
  it('adds a taxi with the position typed in', async () => {
    answer('get', '/admin/taxis', { data: [], meta: { ...meta, total: 0 } });
    answer('post', '/admin/taxis', { data: taxi }, 201);
    const { user } = open(<Taxis />);

    await user.click(screen.getByRole('button', { name: 'Ajouter un taxi' }));
    await user.type(screen.getByLabelText('Nom du chauffeur'), 'Koffi Yao');
    await user.type(screen.getByLabelText('Téléphone'), '+225 00 00 00 00 01');
    await user.type(screen.getByLabelText('Véhicule'), 'Toyota Corolla');
    await user.type(screen.getByLabelText('Immatriculation'), 'DEMO-001');
    await user.type(screen.getByLabelText('Latitude'), '5.2614');
    await user.type(screen.getByLabelText('Longitude'), '-3.9263');
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() =>
      expect(sent.find((r) => r.method === 'POST' && r.path === '/admin/taxis')?.body).toMatchObject({
        plate: 'DEMO-001',
        base_latitude: 5.2614,
        base_longitude: -3.9263,
        active: true,
      }),
    );
  });

  it('removes a taxi only once confirmed', async () => {
    answer('get', '/admin/taxis', { data: [taxi], meta });
    answer('delete', '/admin/taxis/t1', null, 204);
    const { user } = open(<Taxis />);

    const remove = await screen.findByRole('button', { name: 'Retirer Koffi Yao' });
    await user.click(remove);
    expect(sent.some((r) => r.method === 'DELETE')).toBe(false);
    await user.click(remove);

    await waitFor(() => expect(sent.some((r) => r.method === 'DELETE' && r.path === '/admin/taxis/t1')).toBe(true));
  });
});
