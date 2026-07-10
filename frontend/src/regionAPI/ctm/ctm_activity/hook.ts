import { ctmActivityAPI } from './api';
import type { CtmActivityRecord, CtmActivityUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmActivity = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmActivity'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmActivityAPI.listActivities(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmActivityUpsertPayload) => ctmActivityAPI.createActivity(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmActivity'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmActivityUpsertPayload }) => ctmActivityAPI.updateActivity(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmActivity'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmActivityAPI.deleteActivity(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmActivity'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmActivityUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmActivityUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
