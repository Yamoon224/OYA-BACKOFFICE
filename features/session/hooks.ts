'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError, unwrap } from '@/lib/api/client';
import type { Role } from '@/lib/api/types';

export function useUser() {
  return useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      try {
        return (await unwrap(api.GET('/me'))).user;
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
    retry: false,
    staleTime: 60_000,
  });
}

const ranks: Record<Role, number> = { client: 0, agent: 1, manager: 2, admin: 3 };

/** Only drives what is displayed: the API decides what is allowed. */
export const atLeast = (role: Role | undefined, minimum: Role) => role !== undefined && ranks[role] >= ranks[minimum];

export function useLogin() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { email: string; password: string; code?: string }) => unwrap(api.POST('/auth/login', { body })),
    onSuccess: (session) => {
      client.clear();
      client.setQueryData(['me'], session.user);
    },
  });
}

export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => unwrap(api.POST('/auth/logout')),
    onSettled: () => {
      // Clearing 'me' as well would leave the screens watching a query that no longer exists.
      client.setQueryData(['me'], null);
      client.removeQueries({ predicate: (query) => query.queryKey[0] !== 'me' });
    },
  });
}

export function useTwoFactor() {
  const client = useQueryClient();
  const setup = useMutation({ mutationFn: () => unwrap(api.POST('/auth/two-factor/setup')) });
  const confirm = useMutation({
    mutationFn: (code: string) => unwrap(api.POST('/auth/two-factor/confirm', { body: { code } })),
    onSuccess: () => client.invalidateQueries({ queryKey: ['me'] }),
  });
  return { setup, confirm };
}

export function usePasswordReset() {
  return {
    forgot: useMutation({
      mutationFn: (email: string) => unwrap(api.POST('/auth/forgot-password', { body: { email } })),
    }),
    reset: useMutation({
      mutationFn: (body: { email: string; token: string; password: string }) =>
        unwrap(api.POST('/auth/reset-password', { body })),
    }),
  };
}

export function useUpdateProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { name: string; phone: string | null }) => unwrap(api.PATCH('/me', { body })),
    onSuccess: ({ user }) => client.setQueryData(['me'], user),
  });
}
