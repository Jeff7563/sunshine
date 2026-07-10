// RegionAPI: Hook layer
// File: og\og_main_company\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { companySetupAPI } from './api';
import type { OgMainCompanyRecord, OgMainCompanyUpsertUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCompanySetup = () => {

      const queryClient = useQueryClient();
      const queryKey = ['companySetup'];

      const query = useQuery({
        queryKey,
        queryFn: () => companySetupAPI.listSetupCompany(),
      });

      const createCompanySetupMutation = useMutation({
        mutationFn: (formData: OgMainCompanyUpsertUpsertPayload) => companySetupAPI.createSetupCompany(formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['companySetup'] }),
      });

      const updateCompanySetupMutation = useMutation({
        mutationFn: ({ id, formData }: { id: number, formData: OgMainCompanyUpsertUpsertPayload }) => companySetupAPI.updateSetupCompany(id, formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['companySetup'] }),
      });

      const deleteCompanySetupMutation = useMutation({
        mutationFn: (id: number) => companySetupAPI.deleteSetupCompany(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['companySetup'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createCompanySetup: (formData: OgMainCompanyUpsertUpsertPayload) => createCompanySetupMutation.mutateAsync(formData),
    updateCompanySetup: (id: number, formData: OgMainCompanyUpsertUpsertPayload) => updateCompanySetupMutation.mutateAsync({ id, formData }),
    deleteCompanySetup: (id: number) => deleteCompanySetupMutation.mutateAsync(id),
  };
};
