// RegionAPI: Hook layer
// File: pr\pr_freebie\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { prFreebieAPI } from './api';
import type { PrFreebieRecord, PrFreebieUpsertUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePrFreebie = () => {

      const queryClient = useQueryClient();
      const queryKey = ['prFreebie'];

      const query = useQuery({
        queryKey,
        queryFn: () => prFreebieAPI.listPrFreebie(nextIncludeInactive),
      });

      const createPrFreebieMutation = useMutation({
        mutationFn: (formData: PrFreebieUpsertUpsertPayload) => prFreebieAPI.createPrFreebie(formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['prFreebie'] }),
      });

      const updatePrFreebieMutation = useMutation({
        mutationFn: ({ id, formData }: { id: number, formData: PrFreebieUpsertUpsertPayload }) => prFreebieAPI.updatePrFreebie(id, formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['prFreebie'] }),
      });

      const deletePrFreebieMutation = useMutation({
        mutationFn: (id: number) => prFreebieAPI.deletePrFreebie(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['prFreebie'] }),
      });

      const restorePrFreebieMutation = useMutation({
        mutationFn: (id: number) => prFreebieAPI.restorePrFreebie(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['prFreebie'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    includeInactive,
    refetch: query.refetch,
    createPrFreebie: (formData: PrFreebieUpsertUpsertPayload) => createPrFreebieMutation.mutateAsync(formData),
    updatePrFreebie: (id: number, formData: PrFreebieUpsertUpsertPayload) => updatePrFreebieMutation.mutateAsync({ id, formData }),
    deletePrFreebie: (id: number) => deletePrFreebieMutation.mutateAsync(id),
    restorePrFreebie: (id: number) => restorePrFreebieMutation.mutateAsync(id),
  };
};
