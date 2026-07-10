import { ctmCardCitizenTypeAPI } from './api';
import type { CtmCardCitizenTypeRecord, CtmCardCitizenTypeUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmCardCitizenType = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmCardCitizenType'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmCardCitizenTypeAPI.listCardCitizenTypes(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmCardCitizenTypeUpsertPayload) => ctmCardCitizenTypeAPI.createCardCitizenType(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCardCitizenType'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmCardCitizenTypeUpsertPayload }) => ctmCardCitizenTypeAPI.updateCardCitizenType(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCardCitizenType'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmCardCitizenTypeAPI.deleteCardCitizenType(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCardCitizenType'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmCardCitizenTypeUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmCardCitizenTypeUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
