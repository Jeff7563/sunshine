// RegionAPI: Hook layer
// File: bk\bk_bank_company\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { BkBankCompanyAPI } from './api';
import type { BkBankCompanyRecord, BkBankCompanyUpsertUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useBkBankCompany = () => {

      const queryClient = useQueryClient();
      const queryKey = ['bkBankCompany'];

      const query = useQuery({
        queryKey,
        queryFn: () => BkBankCompanyAPI.listBkBankCompany(),
      });

      const createBkBankCompanyMutation = useMutation({
        mutationFn: (formData: BkBankCompanyUpsertUpsertPayload) => BkBankCompanyAPI.createBkBankCompany(formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bkBankCompany'] }),
      });

      const updateBkBankCompanyMutation = useMutation({
        mutationFn: ({ id, formData }: { id: number, formData: BkBankCompanyUpsertUpsertPayload }) => BkBankCompanyAPI.updateBkBankCompany(id, formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bkBankCompany'] }),
      });

      const deleteBkBankCompanyMutation = useMutation({
        mutationFn: (id: number) => BkBankCompanyAPI.deleteBkBankCompany(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bkBankCompany'] }),
      });

      const restoreBkBankCompanyMutation = useMutation({
        mutationFn: (id: number) => BkBankCompanyAPI.restoreBkBankCompany(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bkBankCompany'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createBkBankCompany: (formData: BkBankCompanyUpsertUpsertPayload) => createBkBankCompanyMutation.mutateAsync(formData),
    updateBkBankCompany: (id: number, formData: BkBankCompanyUpsertUpsertPayload) => updateBkBankCompanyMutation.mutateAsync({ id, formData }),
    deleteBkBankCompany: (id: number) => deleteBkBankCompanyMutation.mutateAsync(id),
    restoreBkBankCompany: (id: number) => restoreBkBankCompanyMutation.mutateAsync(id),
  };
};
