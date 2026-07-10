import { ctmAddressTypeAPI } from './api';
import type { CtmAddressTypeRecord, CtmAddressTypeUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmAddressType = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmAddressType'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmAddressTypeAPI.listAddressTypes(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmAddressTypeUpsertPayload) => ctmAddressTypeAPI.createAddressType(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmAddressType'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmAddressTypeUpsertPayload }) => ctmAddressTypeAPI.updateAddressType(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmAddressType'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmAddressTypeAPI.deleteAddressType(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmAddressType'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmAddressTypeUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmAddressTypeUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
