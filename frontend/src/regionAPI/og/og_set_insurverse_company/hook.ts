// RegionAPI: Hook layer
// File: og\og_set_insurverse_company\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { insurverseCompanyAPI } from './api';
import type { OgSetInsurverseCompanyRecord, OgSetInsurverseCompanyUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useInsurverseCompany = () => {

      const queryClient = useQueryClient();
      const queryKey = ['insurverseCompany'];

      const query = useQuery({
        queryKey,
        queryFn: () => insurverseCompanyAPI.listSetInsurverseCompany(),
      });

      const createInsurverseCompanyMutation = useMutation({
        mutationFn: (formData: OgSetInsurverseCompanyUpsertPayload) => insurverseCompanyAPI.createSetInsurverseCompany(formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['insurverseCompany'] }),
      });

      const updateInsurverseCompanyMutation = useMutation({
        mutationFn: ({ id, formData }: { id: number, formData: OgSetInsurverseCompanyUpsertPayload }) => insurverseCompanyAPI.updateSetInsurverseCompany(id, formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['insurverseCompany'] }),
      });

      const deleteInsurverseCompanyMutation = useMutation({
        mutationFn: (id: number) => insurverseCompanyAPI.deleteSetInsurverseCompany(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['insurverseCompany'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createInsurverseCompany: (formData: OgSetInsurverseCompanyUpsertPayload) => createInsurverseCompanyMutation.mutateAsync(formData),
    updateInsurverseCompany: (id: number, formData: OgSetInsurverseCompanyUpsertPayload) => updateInsurverseCompanyMutation.mutateAsync({ id, formData }),
    deleteInsurverseCompany: (id: number) => deleteInsurverseCompanyMutation.mutateAsync(id),
  };
};
