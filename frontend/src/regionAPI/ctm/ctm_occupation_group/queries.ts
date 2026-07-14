import { ctmOccupationGroupAPI } from './api';
import type { CtmOccupationGroupRecord, CtmOccupationGroupUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmOccupationGroup = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmOccupationGroup'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmOccupationGroupAPI.listOccupationGroups(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmOccupationGroupUpsertPayload) => ctmOccupationGroupAPI.createOccupationGroup(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmOccupationGroup'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmOccupationGroupUpsertPayload }) => ctmOccupationGroupAPI.updateOccupationGroup(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmOccupationGroup'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmOccupationGroupAPI.deleteOccupationGroup(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmOccupationGroup'] }),
      });

  const data: CtmOccupationGroupRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmOccupationGroupUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmOccupationGroupUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
