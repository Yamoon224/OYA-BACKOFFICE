'use client';

import { useState } from 'react';
import { Button, Failure, Loading, Notice } from '@/components/ui';
import { DataTable, useListState } from '@/components/ui/DataTable';
import { formatDateTime } from '@/lib/format';
import { fill, t } from '@/lib/i18n';
import { useRemoveReview, useReviews } from './hooks';

export function Reviews() {
  const list = useListState();
  const reviews = useReviews(list.query);
  const remove = useRemoveReview();
  // Removing cannot be undone: a second press confirms it.
  const [asked, setAsked] = useState<string | null>(null);

  if (reviews.isPending) return <Loading />;
  if (reviews.error) return <Failure error={reviews.error} />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.reviews.title}</h1>
      <p className="text-muted">{t.reviews.intro}</p>
      {remove.error && <Notice tone="error">{remove.error.message}</Notice>}
      {reviews.data.data.length === 0 && <Notice>{t.reviews.empty}</Notice>}
      <DataTable
        label={t.reviews.title}
        headers={t.reviews.columns}
        sortKeys={['created_at', 'resource_name', 'author', 'rating', null, null]}
        list={list}
        meta={reviews.data.meta}
        rows={reviews.data.data.map((review) => ({
          key: review.id,
          cells: [
            formatDateTime(review.created_at, 'UTC'),
            review.resource_name,
            review.author,
            fill(t.reviews.outOfFive, { rating: review.rating }),
            <span key="comment" className="block max-w-md whitespace-normal">
              {review.comment}
            </span>,
            asked === review.id ? (
              <span key="confirm" className="flex gap-2">
                <Button
                  variant="danger"
                  disabled={remove.isPending}
                  onClick={() => remove.mutate(review.id, { onSettled: () => setAsked(null) })}
                >
                  {t.reviews.confirm}
                </Button>
                <Button variant="secondary" onClick={() => setAsked(null)}>
                  {t.common.cancel}
                </Button>
              </span>
            ) : (
              <Button
                key="remove"
                variant="secondary"
                aria-label={fill(t.reviews.removeOf, { name: review.author, resource: review.resource_name })}
                onClick={() => setAsked(review.id)}
              >
                {t.common.remove}
              </Button>
            ),
          ],
        }))}
      />
    </div>
  );
}
