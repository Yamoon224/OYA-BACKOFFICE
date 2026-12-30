'use client';

import { keepPreviousData, useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError, unwrap } from '@/lib/api/client';
import type { paths } from '@/lib/api/schema';
import type { AffectedBooking, Role } from '@/lib/api/types';

type ClosureQuery = NonNullable<paths['/admin/closures']['get']['parameters']['query']>;
type StaffQuery = NonNullable<paths['/admin/users']['get']['parameters']['query']>;
type AuditQuery = NonNullable<paths['/admin/audit-logs']['get']['parameters']['query']>;
type ReportQuery = Omit<paths['/admin/reports/occupancy']['get']['parameters']['query'], 'from' | 'to'>;

export function useClosures(list: object) {
  const query = list as ClosureQuery;
  return useQuery({
    queryKey: ['closures', query],
    placeholderData: keepPreviousData,
    queryFn: () => unwrap(api.GET('/admin/closures', { params: { query } })),
  });
}

export function useReviews(list: object) {
  const query = list as NonNullable<paths['/admin/reviews']['get']['parameters']['query']>;
  return useQuery({
    queryKey: ['reviews', query],
    placeholderData: keepPreviousData,
    queryFn: () => unwrap(api.GET('/admin/reviews', { params: { query } })),
  });
}

export function useRemoveReview() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => unwrap(api.DELETE('/admin/reviews/{id}', { params: { path: { id } } })),
    onSuccess: () => client.invalidateQueries({ queryKey: ['reviews'] }),
  });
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

export function useStaff(list: object) {
  const query = list as StaffQuery;
  return useQuery({
    queryKey: ['staff', query],
    placeholderData: keepPreviousData,
    queryFn: () => unwrap(api.GET('/admin/users', { params: { query } })),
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

export function useAudit(list: object) {
  const query = list as AuditQuery;
  return useQuery({
    queryKey: ['audit', query],
    placeholderData: keepPreviousData,
    queryFn: () => unwrap(api.GET('/admin/audit-logs', { params: { query } })),
  });
}

/** The same figures, sorted and paged by the server for the statistics table. */
export function useReportPage(from: string, to: string, establishmentId: string | undefined, list: object) {
  const query = list as ReportQuery;
  return useQuery({
    queryKey: ['report', from, to, establishmentId, query],
    enabled: from !== '' && to >= from,
    placeholderData: keepPreviousData,
    queryFn: () =>
      unwrap(
        api.GET('/admin/reports/occupancy', {
          params: { query: { from, to, establishment_id: establishmentId, ...query } },
        }),
      ),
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
