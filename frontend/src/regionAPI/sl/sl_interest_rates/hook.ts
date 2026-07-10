// RegionAPI: Hook layer
// File: sl\sl_interest_rates\hook.ts
import { slInterestRateAPI } from './api';
import type { SlInterestRateRecord, CreateInterestRateUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useSlInterestRates = () => {

      const queryClient = useQueryClient();
      const queryKey = ['slInterestRates'];

      const query = useQuery({
        queryKey,
        queryFn: () => slInterestRateAPI.listRates(),
      });

      const createRateMutation = useMutation({
        mutationFn: (payload: CreateInterestRateUpsertPayload) => slInterestRateAPI.createRate(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slInterestRates'] }),
      });

      const updateRateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CreateInterestRateUpsertPayload }) => slInterestRateAPI.updateRate(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slInterestRates'] }),
      });

      const deleteRateMutation = useMutation({
        mutationFn: (id: number) => slInterestRateAPI.deleteRate(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slInterestRates'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createRate: (payload: CreateInterestRateUpsertPayload) => createRateMutation.mutateAsync(payload),
    updateRate: (id: number, payload: CreateInterestRateUpsertPayload) => updateRateMutation.mutateAsync({ id, payload }),
    deleteRate: (id: number) => deleteRateMutation.mutateAsync(id),
  };
};
