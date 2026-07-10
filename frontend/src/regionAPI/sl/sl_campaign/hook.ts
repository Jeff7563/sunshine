import { slCampaignAPI } from './api';
import type { SlCampaignRecord, SlCampaignFormData } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useSlCampaign = () => {

      const queryClient = useQueryClient();
      const queryKey = ['slCampaign'];

      const query = useQuery({
        queryKey,
        queryFn: () => slCampaignAPI.getAll(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: SlCampaignFormData) => slCampaignAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slCampaign'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: SlCampaignFormData }) => slCampaignAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slCampaign'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => slCampaignAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slCampaign'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: SlCampaignFormData) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: SlCampaignFormData) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};

export { useSlCampaign as useCampaign };
