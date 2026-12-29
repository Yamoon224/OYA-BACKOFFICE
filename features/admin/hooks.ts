'use client';

import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError, unwrap } from '@/lib/api/client';
import type { AffectedBooking, Role } from '@/lib/api/types';

export function useClosures() {
  return useQuery({ queryKey: ['closures'], queryFn: async () => (await unwrap(api.GET('/admin/closures'))).data });
}

export interface NewClosure {
  establishment_id: string;
  resource_id: string | null;
  starts_at: string;
  ends_at: string;
  reason: string | null;
  acknowledge?: boolean;
}

export function useCreateClosure() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: NewClosure) => unwrap(api.POST('/admin/closures', { body })),
    onSuccess: () => client.invalidateQueries({ queryKey: ['closures'] }),
  });
}

/** Bookings the API refused to override without an explicit confirmation (RG-10). */
export function affectedBookings(error: unknown): AffectedBooking[] | null {
  if (!(error instanceof ApiError) || error.code !== 'closure_has_bookings') return null;
  return (error.details as { affected: AffectedBooking[] }).affected;
}

export function useDeleteClosure() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE('/admin/closures/{id}', { params: { path: { id } } })),
    onSuccess: () => client.invalidateQueries({ queryKey: ['closures'] }),
  });
}

export function useStaff(page: number) {
  return useQuery({
    queryKey: ['staff', page],
    queryFn: () => unwrap(api.GET('/admin/users', { params: { query: { page } } })),
  });
}

export function useSaveStaff() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      id?: string;
      name: string;
      email: string;
      role: Exclude<Role, 'client'>;
      establishment_ids: string[];
      disabled: boolean;
    }) => {
      const { id, name, email, disabled, ...access } = input;
      return unwrap(
        id
          ? api.PATCH('/admin/users/{id}', { params: { path: { id } }, body: { ...access, disabled } })
          : api.POST('/admin/users', { body: { ...access, name, email } }),
      );
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['staff'] }),
  });
}

function reportQuery(from: string, to: string, establishmentId?: string) {
  return {
    queryKey: ['report', from, to, establishmentId],
    enabled: from !== '' && to >= from,
    queryFn: async () =>
      (
        await unwrap(
          api.GET('/admin/reports/occupancy', { params: { query: { from, to, establishment_id: establishmentId } } }),
        )
      ).data,
  };
}

export function useReport(from: string, to: string, establishmentId?: string) {
  return useQuery(reportQuery(from, to, establishmentId));
}

export function useReports(periods: { from: string; to: string }[]) {
  return useQueries({ queries: periods.map(({ from, to }) => reportQuery(from, to)) });
}

export function useAudit(page: number) {
  return useQuery({
    queryKey: ['audit', page],
    queryFn: () => unwrap(api.GET('/admin/audit-logs', { params: { query: { page } } })),
  });
}

export function useTemplates() {
  return useQuery({
    queryKey: ['templates'],
    queryFn: async () => (await unwrap(api.GET('/admin/notification-templates'))).data,
  });
}

export function useTemplateActions() {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: ['templates'] });
  return {
    save: useMutation({
      mutationFn: ({ key, subject, body }: { key: string; subject: string; body: string }) =>
        unwrap(api.PUT('/admin/notification-templates/{key}', { params: { path: { key } }, body: { subject, body } })),
      onSuccess: refresh,
    }),
    reset: useMutation({
      mutationFn: (key: string) =>
        unwrap(api.DELETE('/admin/notification-templates/{key}', { params: { path: { key } } })),
      onSuccess: refresh,
    }),
  };
}
