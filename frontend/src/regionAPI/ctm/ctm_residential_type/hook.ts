import { ctmResidentialTypeAPI } from './api';
import type { CtmResidentialTypeRecord, CtmResidentialTypeUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmResidentialType = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmResidentialType'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmResidentialTypeAPI.listResidentialTypes(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmResidentialTypeUpsertPayload) => ctmResidentialTypeAPI.createResidentialType(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmResidentialType'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmResidentialTypeUpsertPayload }) => ctmResidentialTypeAPI.updateResidentialType(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmResidentialType'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmResidentialTypeAPI.deleteResidentialType(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmResidentialType'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmResidentialTypeUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmResidentialTypeUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
