import { ctmMaritalStatusAPI } from './api';
import type { CtmMaritalStatusRecord, CtmMaritalStatusUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmMaritalStatus = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmMaritalStatus'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmMaritalStatusAPI.listMaritalStatuses(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmMaritalStatusUpsertPayload) => ctmMaritalStatusAPI.createMaritalStatus(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmMaritalStatus'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmMaritalStatusUpsertPayload }) => ctmMaritalStatusAPI.updateMaritalStatus(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmMaritalStatus'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmMaritalStatusAPI.deleteMaritalStatus(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmMaritalStatus'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmMaritalStatusUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmMaritalStatusUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
