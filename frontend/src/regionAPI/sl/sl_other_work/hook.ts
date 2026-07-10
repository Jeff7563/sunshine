import { slOtherWorkAPI } from './api';
import type { SlOtherWorkRecord, SlOtherWorkFormData } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useSlOtherWork = () => {

      const queryClient = useQueryClient();
      const queryKey = ['slOtherWork'];

      const query = useQuery({
        queryKey,
        queryFn: () => slOtherWorkAPI.getAll(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: SlOtherWorkFormData) => slOtherWorkAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slOtherWork'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: SlOtherWorkFormData }) => slOtherWorkAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slOtherWork'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => slOtherWorkAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slOtherWork'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: SlOtherWorkFormData) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: SlOtherWorkFormData) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};

export { useSlOtherWork as useOtherWork };
