import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Reviews } from '@/features/admin/Reviews';
import { answer, open, sent } from './helpers';

const review = {
  id: 'r1',
  resource_id: '3',
  resource_name: 'Salle Baobab',
  author: 'Awa Koné',
  rating: 1,
  comment: 'Commentaire déplacé.',
  created_at: '2030-01-02T10:00:00+00:00',
};

describe('review moderation', () => {
  it('removes a review only once confirmed', async () => {
    answer('get', '/admin/reviews', { data: [review], meta: { page: 1, per_page: 10, total: 1 } });
    answer('delete', '/admin/reviews/r1', null, 204);
    const { user } = open(<Reviews />);

    await user.click(await screen.findByRole('button', { name: 'Retirer l’avis de Awa Koné sur Salle Baobab' }));
    expect(sent.some((r) => r.method === 'DELETE')).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Confirmer le retrait' }));

    await waitFor(() => expect(sent.some((r) => r.method === 'DELETE' && r.path === '/admin/reviews/r1')).toBe(true));
  });
});
