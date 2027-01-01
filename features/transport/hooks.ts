'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, unwrap } from '@/lib/api/client';
import type { components, paths } from '@/lib/api/schema';

export type Taxi = components['schemas']['Taxi'];
export type Fare = components['schemas']['TransferFare'];
export type Ride = components['schemas']['Ride'];

export type NewTaxi = NonNullable<paths['/admin/taxis']['post']['requestBody']>['content']['application/json'];
export type NewFare = NonNullable<paths['/admin/transfer-fares']['post']['requestBody']>['content']['application/json'];

export function useTaxis(list: object) {
  const query = list as NonNullable<paths['/admin/taxis']['get']['parameters']['query']>;
  return useQuery({
    queryKey: ['taxis', query],
    placeholderData: keepPreviousData,
    // Drivers move: the positions shown are refreshed while the page is open.
    refetchInterval: 30_000,
    queryFn: () => unwrap(api.GET('/admin/taxis', { params: { query } })),
  });
}

export function useTaxiActions() {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: ['taxis'] });
  return {
    save: useMutation({
      mutationFn: ({ id, ...body }: NewTaxi & { id?: string }) =>
        unwrap(
          id ? api.PATCH('/admin/taxis/{id}', { params: { path: { id } }, body }) : api.POST('/admin/taxis', { body }),
        ),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: (id: string) => unwrap(api.DELETE('/admin/taxis/{id}', { params: { path: { id } } })),
      onSuccess: refresh,
    }),
    renewLink: useMutation({
      mutationFn: (id: string) => unwrap(api.POST('/admin/taxis/{id}/link', { params: { path: { id } } })),
      onSuccess: refresh,
    }),
  };
}

export function useFares(list: object) {
  const query = list as NonNullable<paths['/admin/transfer-fares']['get']['parameters']['query']>;
  return useQuery({
    queryKey: ['fares', query],
    placeholderData: keepPreviousData,
    queryFn: () => unwrap(api.GET('/admin/transfer-fares', { params: { query } })),
  });
}

export function useFareActions() {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: ['fares'] });
  return {
    save: useMutation({
      mutationFn: ({ id, ...body }: NewFare & { id?: string }) =>
        unwrap(
          id
            ? api.PATCH('/admin/transfer-fares/{id}', { params: { path: { id } }, body })
            : api.POST('/admin/transfer-fares', { body }),
        ),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: (id: string) => unwrap(api.DELETE('/admin/transfer-fares/{id}', { params: { path: { id } } })),
      onSuccess: refresh,
    }),
  };
}

export function useRides(list: object) {
  const query = list as NonNullable<paths['/admin/rides']['get']['parameters']['query']>;
  return useQuery({
    queryKey: ['rides', query],
    placeholderData: keepPreviousData,
    refetchInterval: 15_000,
    queryFn: () => unwrap(api.GET('/admin/rides', { params: { query } })),
  });
}
