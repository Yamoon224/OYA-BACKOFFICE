'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, unwrap, uploadPhoto, uploadView, type ViewUpload } from '@/lib/api/client';
import type { paths } from '@/lib/api/schema';
import type { Establishment, ResourceInput, Window } from '@/lib/api/types';

export function useEstablishments() {
  return useQuery({
    queryKey: ['establishments'],
    staleTime: 300_000,
    queryFn: async () => (await unwrap(api.GET('/admin/establishments'))).data,
  });
}

/** One page of the resources, for their table. */
export function useResourcePage(list: object) {
  const query = list as NonNullable<paths['/admin/resources']['get']['parameters']['query']>;
  return useQuery({
    queryKey: ['resources', query],
    placeholderData: keepPreviousData,
    queryFn: () => unwrap(api.GET('/admin/resources', { params: { query } })),
  });
}

export function useResources() {
  return useQuery({ queryKey: ['resources'], queryFn: async () => (await unwrap(api.GET('/admin/resources'))).data });
}

export function useSchedule(resourceId: string) {
  return useQuery({
    queryKey: ['schedule', resourceId],
    queryFn: async () =>
      (await unwrap(api.GET('/admin/resources/{id}/schedule', { params: { path: { id: resourceId } } }))).data,
  });
}

export function useSaveResource() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: ResourceInput }) =>
      (
        await unwrap(
          id
            ? api.PUT('/admin/resources/{id}', { params: { path: { id } }, body: input })
            : api.POST('/admin/resources', { body: input }),
        )
      ).data,
    onSuccess: () => client.invalidateQueries({ queryKey: ['resources'] }),
  });
}

export function useSaveSchedule(resourceId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (windows: Window[]) =>
      unwrap(api.PUT('/admin/resources/{id}/schedule', { params: { path: { id: resourceId } }, body: { windows } })),
    onSuccess: () => client.invalidateQueries({ queryKey: ['schedule', resourceId] }),
  });
}

export function usePhotos(resourceId: string) {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: ['resources'] });
  return {
    add: useMutation({ mutationFn: (file: File) => uploadPhoto(resourceId, file), onSuccess: refresh }),
    remove: useMutation({
      mutationFn: (photo: string) =>
        unwrap(api.DELETE('/admin/resources/{id}/photos/{photo}', { params: { path: { id: resourceId, photo } } })),
      onSuccess: refresh,
    }),
  };
}

export function useViews(resourceId: string) {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: ['resources'] });
  return {
    add: useMutation({ mutationFn: (view: ViewUpload) => uploadView(resourceId, view), onSuccess: refresh }),
    remove: useMutation({
      mutationFn: (view: string) =>
        unwrap(api.DELETE('/admin/resources/{id}/views/{view}', { params: { path: { id: resourceId, view } } })),
      onSuccess: refresh,
    }),
  };
}

export function useSaveEstablishment() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: Omit<Establishment, 'id'> & { id?: string }) =>
      unwrap(
        id
          ? api.PUT('/admin/establishments/{id}', { params: { path: { id } }, body })
          : api.POST('/admin/establishments', { body }),
      ),
    onSuccess: () => client.invalidateQueries({ queryKey: ['establishments'] }),
  });
}
