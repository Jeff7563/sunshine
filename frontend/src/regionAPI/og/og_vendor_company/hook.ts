// RegionAPI: Hook layer
// File: og\og_vendor_company\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { vendorCompanyAPI } from './api';
import type { OgVendorCompanyRecord, OgVendorCompanyUpsertUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useVendorCompany = () => {

      const queryClient = useQueryClient();
      const queryKey = ['vendorCompany'];

      const query = useQuery({
        queryKey,
        queryFn: () => vendorCompanyAPI.listVendorCompany(),
      });

      const createVendorCompanyMutation = useMutation({
        mutationFn: (formData: OgVendorCompanyUpsertUpsertPayload) => vendorCompanyAPI.createVendorCompany(formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vendorCompany'] }),
      });

      const updateVendorCompanyMutation = useMutation({
        mutationFn: ({ id, formData }: { id: number, formData: OgVendorCompanyUpsertUpsertPayload }) => vendorCompanyAPI.updateVendorCompany(id, formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vendorCompany'] }),
      });

      const deleteVendorCompanyMutation = useMutation({
        mutationFn: (id: number) => vendorCompanyAPI.deleteVendorCompany(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vendorCompany'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createVendorCompany: (formData: OgVendorCompanyUpsertUpsertPayload) => createVendorCompanyMutation.mutateAsync(formData),
    updateVendorCompany: (id: number, formData: OgVendorCompanyUpsertUpsertPayload) => updateVendorCompanyMutation.mutateAsync({ id, formData }),
    deleteVendorCompany: (id: number) => deleteVendorCompanyMutation.mutateAsync(id),
  };
};
