'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, unwrap } from '@/lib/api/client';
import type { BookingStatus } from '@/lib/api/types';

export interface Filters {
  status?: BookingStatus;
  establishment_id?: string;
  resource_id?: string;
  from?: string;
  to?: string;
  search?: string;
  page?: number;
  per_page?: string;
  sort?: 'number' | 'client' | 'resource' | 'starts_at' | 'status';
  dir?: 'asc' | 'desc';
}

export function useBookings(filters: Filters, options: { background?: boolean } = {}) {
  return useQuery({
    queryKey: ['bookings', filters],
    placeholderData: keepPreviousData,
    // Fallback when real time is down: refresh every 30 seconds (spec section 11).
    refetchInterval: options.background ? 30_000 : false,
    queryFn: () =>
      unwrap(
        api.GET('/admin/bookings', {
          params: { query: filters },
          headers: options.background ? { 'X-Background': '1' } : undefined,
        }),
      ),
  });
}

export function useBooking(id: string) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: async () => (await unwrap(api.GET('/admin/bookings/{id}', { params: { path: { id } } }))).data,
  });
}

export type Action =
  | { type: 'confirm' | 'complete' | 'no-show' }
  | { type: 'reject' | 'cancel'; reason: string }
  | { type: 'reschedule'; reason: string; starts_at?: string; start_date?: string; end_date?: string };

export function useBookingAction() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: Action }) => {
      const params = { path: { id } };
      switch (action.type) {
        case 'confirm':
          return unwrap(api.POST('/admin/bookings/{id}/confirm', { params }));
        case 'complete':
          return unwrap(api.POST('/admin/bookings/{id}/complete', { params }));
        case 'no-show':
          return unwrap(api.POST('/admin/bookings/{id}/no-show', { params }));
        case 'reject':
          return unwrap(api.POST('/admin/bookings/{id}/reject', { params, body: { reason: action.reason } }));
        case 'cancel':
          return unwrap(api.POST('/admin/bookings/{id}/cancel', { params, body: { reason: action.reason } }));
        case 'reschedule': {
          const { reason, starts_at, start_date, end_date } = action;
          return unwrap(
            api.POST('/admin/bookings/{id}/reschedule', { params, body: { reason, starts_at, start_date, end_date } }),
          );
        }
      }
    },
    onSettled: () => {
      void client.invalidateQueries({ queryKey: ['bookings'] });
      void client.invalidateQueries({ queryKey: ['booking'] });
      void client.invalidateQueries({ queryKey: ['availability'] });
    },
  });
}

export function useAvailability(resourceId: string, date: string, partySize: number) {
  return useQuery({
    queryKey: ['availability', resourceId, date, partySize],
    enabled: resourceId !== '' && date !== '',
    staleTime: 0,
    queryFn: async () =>
      (
        await unwrap(
          api.GET('/resources/{id}/availability', {
            params: { path: { id: resourceId }, query: { from: date, to: date, party_size: partySize } },
          }),
        )
      ).data,
  });
}

export function useCreateBooking() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      key,
      ...body
    }: {
      key: string;
      resource_id: string;
      party_size: number;
      customer_name: string;
      customer_phone?: string;
      starts_at?: string;
      start_date?: string;
      end_date?: string;
    }) => unwrap(api.POST('/admin/bookings', { params: { header: { 'Idempotency-Key': key } }, body })),
    onSettled: () => {
      void client.invalidateQueries({ queryKey: ['bookings'] });
      void client.invalidateQueries({ queryKey: ['availability'] });
    },
  });
}

/** Requests waiting for an answer, kept up to date even without real time. */
export function usePendingCount(): number | undefined {
  return useBookings({ status: 'pending', per_page: '100' }, { background: true }).data?.meta.total;
}
