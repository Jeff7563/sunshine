import { ctmPartyTypeAPI } from './api';
import type { CtmPartyTypeRecord, CtmPartyTypeUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmPartyType = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmPartyType'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmPartyTypeAPI.listPartyTypes(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmPartyTypeUpsertPayload) => ctmPartyTypeAPI.createPartyType(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmPartyType'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmPartyTypeUpsertPayload }) => ctmPartyTypeAPI.updatePartyType(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmPartyType'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmPartyTypeAPI.deletePartyType(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmPartyType'] }),
      });

  const data: CtmPartyTypeRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmPartyTypeUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmPartyTypeUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
