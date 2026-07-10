import { ctmIdentificationCardTypeAPI } from './api';
import type { CtmIdentificationCardTypeRecord, CtmIdentificationCardTypeUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmIdentificationCardType = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmIdentificationCardType'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmIdentificationCardTypeAPI.listIdentificationCardTypes(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmIdentificationCardTypeUpsertPayload) => ctmIdentificationCardTypeAPI.createIdentificationCardType(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmIdentificationCardType'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmIdentificationCardTypeUpsertPayload }) => ctmIdentificationCardTypeAPI.updateIdentificationCardType(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmIdentificationCardType'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmIdentificationCardTypeAPI.deleteIdentificationCardType(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmIdentificationCardType'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmIdentificationCardTypeUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmIdentificationCardTypeUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
