import { ctmComplimentaryItemAPI } from './api';
import type { CtmComplimentaryItemRecord, CtmComplimentaryItemUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmComplimentaryItem = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmComplimentaryItem'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmComplimentaryItemAPI.listComplimentaryItems(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmComplimentaryItemUpsertPayload) => ctmComplimentaryItemAPI.createComplimentaryItem(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmComplimentaryItem'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmComplimentaryItemUpsertPayload }) => ctmComplimentaryItemAPI.updateComplimentaryItem(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmComplimentaryItem'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmComplimentaryItemAPI.deleteComplimentaryItem(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmComplimentaryItem'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmComplimentaryItemUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmComplimentaryItemUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
