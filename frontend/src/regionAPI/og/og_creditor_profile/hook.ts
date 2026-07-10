import { ogCreditorProfileAPI } from './api';
import type { CreditorProfile, CreditorProfileFormData } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useOgCreditorProfile = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ogCreditorProfile'];

      const query = useQuery({
        queryKey,
        queryFn: () => ogCreditorProfileAPI.getAll(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CreditorProfileFormData) => ogCreditorProfileAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ogCreditorProfile'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CreditorProfileFormData }) => ogCreditorProfileAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ogCreditorProfile'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ogCreditorProfileAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ogCreditorProfile'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CreditorProfileFormData) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CreditorProfileFormData) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
