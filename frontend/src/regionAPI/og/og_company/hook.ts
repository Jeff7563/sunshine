// RegionAPI: og_company hook
// File: og\og_company\hook.ts
// Purpose: React Query hook for og_company CRUD operations (Setup Company Profile page).

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ogCompanyAPI } from './api';
import type { OgCompanyUpsertUpsertPayload } from './types';

export const useOgCompany = () => {
  const queryClient = useQueryClient();
  const queryKey = ['ogCompany'];

  const query = useQuery({
    queryKey,
    queryFn: () => ogCompanyAPI.list(),
  });

  const createMutation = useMutation({
    mutationFn: (payload: OgCompanyUpsertUpsertPayload) => ogCompanyAPI.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: OgCompanyUpsertUpsertPayload }) => ogCompanyAPI.update(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => ogCompanyAPI.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'Failed to load data' : null,
    refetch: query.refetch,
    createOgCompany: (payload: OgCompanyUpsertUpsertPayload) => createMutation.mutateAsync(payload),
    updateOgCompany: (id: number, payload: OgCompanyUpsertUpsertPayload) => updateMutation.mutateAsync({ id, payload }),
    deleteOgCompany: (id: number) => deleteMutation.mutateAsync(id),
  };
};
