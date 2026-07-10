import { slExpenseEntryAPI } from './api';
import type { SlExpenseEntryRecord, SlExpenseEntryFormData } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useSlExpenseEntry = () => {

      const queryClient = useQueryClient();
      const queryKey = ['slExpenseEntry'];

      const query = useQuery({
        queryKey,
        queryFn: () => slExpenseEntryAPI.getAll(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: SlExpenseEntryFormData) => slExpenseEntryAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slExpenseEntry'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: SlExpenseEntryFormData }) => slExpenseEntryAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slExpenseEntry'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => slExpenseEntryAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slExpenseEntry'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: SlExpenseEntryFormData) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: SlExpenseEntryFormData) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};

export { useSlExpenseEntry as useExpenseEntry };
