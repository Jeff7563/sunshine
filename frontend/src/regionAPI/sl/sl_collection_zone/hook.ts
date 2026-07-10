import { slCollectionZoneAPI } from './api';
import type { SlCollectionZoneRecord, SlCollectionZoneFormData } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useSlCollectionZone = () => {

      const queryClient = useQueryClient();
      const queryKey = ['slCollectionZone'];

      const query = useQuery({
        queryKey,
        queryFn: () => slCollectionZoneAPI.getAll(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: SlCollectionZoneFormData) => slCollectionZoneAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slCollectionZone'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: SlCollectionZoneFormData }) => slCollectionZoneAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slCollectionZone'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => slCollectionZoneAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slCollectionZone'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: SlCollectionZoneFormData) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: SlCollectionZoneFormData) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};

export { useSlCollectionZone as useCollectionZone };
