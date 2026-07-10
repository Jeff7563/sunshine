// RegionAPI: Hook layer
// File: og\og_prefixes_company\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { ogPrefixesCompanyAPI } from './api';
import type { OgPrefixesCompanyRecord, OgPrefixesCompanyUpsertUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useOgPrefixesCompany = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ogPrefixesCompany'];

      const query = useQuery({
        queryKey,
        queryFn: () => ogPrefixesCompanyAPI.listPrefixesCompany(),
      });

      const createPrefixesCompanyMutation = useMutation({
        mutationFn: (formData: OgPrefixesCompanyUpsertUpsertPayload) => ogPrefixesCompanyAPI.createPrefixesCompany(formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ogPrefixesCompany'] }),
      });

      const updatePrefixesCompanyMutation = useMutation({
        mutationFn: ({ id, formData }: { id: number, formData: OgPrefixesCompanyUpsertUpsertPayload }) => ogPrefixesCompanyAPI.updatePrefixesCompany(id, formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ogPrefixesCompany'] }),
      });

      const deletePrefixesCompanyMutation = useMutation({
        mutationFn: (id: number) => ogPrefixesCompanyAPI.deletePrefixesCompany(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ogPrefixesCompany'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createPrefixesCompany: (formData: OgPrefixesCompanyUpsertUpsertPayload) => createPrefixesCompanyMutation.mutateAsync(formData),
    updatePrefixesCompany: (id: number, formData: OgPrefixesCompanyUpsertUpsertPayload) => updatePrefixesCompanyMutation.mutateAsync({ id, formData }),
    deletePrefixesCompany: (id: number) => deletePrefixesCompanyMutation.mutateAsync(id),
  };
};
