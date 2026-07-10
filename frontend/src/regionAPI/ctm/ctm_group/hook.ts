import { ctmGroupAPI } from './api';
import type { CtmGroupRecord, CtmGroupUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmGroup = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmGroup'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmGroupAPI.listGroups(),
      });

      const createGroupMutation = useMutation({
        mutationFn: (payload: CtmGroupUpsertPayload) => ctmGroupAPI.createGroup(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmGroup'] }),
      });

      const updateGroupMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmGroupUpsertPayload }) => ctmGroupAPI.updateGroup(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmGroup'] }),
      });

      const deleteGroupMutation = useMutation({
        mutationFn: (id: number) => ctmGroupAPI.deleteGroup(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmGroup'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createGroup: (payload: CtmGroupUpsertPayload) => createGroupMutation.mutateAsync(payload),
    updateGroup: (id: number, payload: CtmGroupUpsertPayload) => updateGroupMutation.mutateAsync({ id, payload }),
    deleteGroup: (id: number) => deleteGroupMutation.mutateAsync(id),
  };
};
