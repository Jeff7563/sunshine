// RegionAPI: Hook layer
// File: og\og_setup_finance_company\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { financeCompanySetupAPI } from './api';
import type {
  OgSetupFinanceCompanyRecord,
  OgSetupFinanceCompanyUpsertUpsertPayload,
} from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useFinanceCompanySetup = () => {

      const queryClient = useQueryClient();
      const queryKey = ['financeCompanySetup'];

      const query = useQuery({
        queryKey,
        queryFn: () => financeCompanySetupAPI.listSetupFinanceCompany(),
      });

      const createFinanceCompanySetupMutation = useMutation({
        mutationFn: (formData: OgSetupFinanceCompanyUpsertUpsertPayload) => financeCompanySetupAPI.createSetupFinanceCompany(formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['financeCompanySetup'] }),
      });

      const updateFinanceCompanySetupMutation = useMutation({
        mutationFn: ({ id, formData }: { id: number, formData: OgSetupFinanceCompanyUpsertUpsertPayload }) => financeCompanySetupAPI.updateSetupFinanceCompany(id, formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['financeCompanySetup'] }),
      });

      const deleteFinanceCompanySetupMutation = useMutation({
        mutationFn: (id: number) => financeCompanySetupAPI.deleteSetupFinanceCompany(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['financeCompanySetup'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createFinanceCompanySetup: (formData: OgSetupFinanceCompanyUpsertUpsertPayload) => createFinanceCompanySetupMutation.mutateAsync(formData),
    updateFinanceCompanySetup: (id: number, formData: OgSetupFinanceCompanyUpsertUpsertPayload) => updateFinanceCompanySetupMutation.mutateAsync({ id, formData }),
    deleteFinanceCompanySetup: (id: number) => deleteFinanceCompanySetupMutation.mutateAsync(id),
  };
};
