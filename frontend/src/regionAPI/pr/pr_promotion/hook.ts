// RegionAPI: Hook layer
// File: pr\pr_promotion\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { prPromotionAPI } from './api';
import type {
  PrPromotionRecord,
  PrPromotionUpsertPayload,
} from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePrPromotion = () => {

      const queryClient = useQueryClient();
      const queryKey = ['prPromotion'];

      const query = useQuery({
        queryKey,
        queryFn: () => prPromotionAPI.listActivePromotions(),
      });

      const getPromotionMutation = useMutation({
        mutationFn: (id: number) => prPromotionAPI.getPromotion(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['prPromotion'] }),
      });

      const createPromotionMutation = useMutation({
        mutationFn: (payload: PrPromotionUpsertPayload) => prPromotionAPI.createPromotion(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['prPromotion'] }),
      });

      const updatePromotionMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PrPromotionUpsertPayload }) => prPromotionAPI.updatePromotion(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['prPromotion'] }),
      });

      const deletePromotionMutation = useMutation({
        mutationFn: (id: number) => prPromotionAPI.deletePromotion(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['prPromotion'] }),
      });

      const restorePromotionMutation = useMutation({
        mutationFn: (id: number) => prPromotionAPI.restorePromotion(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['prPromotion'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    refetch: query.refetch,
    getPromotion: (id: number) => getPromotionMutation.mutateAsync(id),
    createPromotion: (payload: PrPromotionUpsertPayload) => createPromotionMutation.mutateAsync(payload),
    updatePromotion: (id: number, payload: PrPromotionUpsertPayload) => updatePromotionMutation.mutateAsync({ id, payload }),
    deletePromotion: (id: number) => deletePromotionMutation.mutateAsync(id),
    restorePromotion: (id: number) => restorePromotionMutation.mutateAsync(id),
  };
};
