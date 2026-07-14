// RegionAPI: Hook layer
// File: og\og_main_company\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { companySetupAPI } from './api';
import type { OgMainCompanyUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCompanySetup = () => {

      const queryClient = useQueryClient();
      const queryKey = ['companySetup'];

      const query = useQuery({
        queryKey,
        queryFn: () => companySetupAPI.listSetupCompany(),
      });

      const createCompanySetupMutation = useMutation({
        mutationFn: (formData: OgMainCompanyUpsertPayload) => companySetupAPI.createSetupCompany(formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['companySetup'] }),
      });

      const updateCompanySetupMutation = useMutation({
        mutationFn: ({ id, formData }: { id: number, formData: OgMainCompanyUpsertPayload }) => companySetupAPI.updateSetupCompany(id, formData),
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
    createCompanySetup: (formData: OgMainCompanyUpsertPayload) => createCompanySetupMutation.mutateAsync(formData),
    updateCompanySetup: (id: number, formData: OgMainCompanyUpsertPayload) => updateCompanySetupMutation.mutateAsync({ id, formData }),
    deleteCompanySetup: (id: number) => deleteCompanySetupMutation.mutateAsync(id),
  };
};
