// RegionAPI: Hook layer
// File: sl\sl_penalty_rates\hook.ts
import { slPenaltyRateAPI } from './api';
import type { SlPenaltyRateRecord, CreatePenaltyRateUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useSlPenaltyRates = () => {

      const queryClient = useQueryClient();
      const queryKey = ['slPenaltyRates'];

      const query = useQuery({
        queryKey,
        queryFn: () => slPenaltyRateAPI.listRates(),
      });

      const createRateMutation = useMutation({
        mutationFn: (payload: CreatePenaltyRateUpsertPayload) => slPenaltyRateAPI.createRate(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slPenaltyRates'] }),
      });

      const updateRateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CreatePenaltyRateUpsertPayload }) => slPenaltyRateAPI.updateRate(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slPenaltyRates'] }),
      });

      const deleteRateMutation = useMutation({
        mutationFn: (id: number) => slPenaltyRateAPI.deleteRate(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slPenaltyRates'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createRate: (payload: CreatePenaltyRateUpsertPayload) => createRateMutation.mutateAsync(payload),
    updateRate: (id: number, payload: CreatePenaltyRateUpsertPayload) => updateRateMutation.mutateAsync({ id, payload }),
    deleteRate: (id: number) => deleteRateMutation.mutateAsync(id),
  };
};
