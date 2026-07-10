import { docContractStatusTypeAPI } from './api';
import type { DocContractStatusTypeRecord, DocContractStatusTypeUpsertUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useDocContractStatusType = () => {

      const queryClient = useQueryClient();
      const queryKey = ['docContractStatusType'];

      const query = useQuery({
        queryKey,
        queryFn: () => docContractStatusTypeAPI.list(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: DocContractStatusTypeUpsertUpsertPayload) => docContractStatusTypeAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['docContractStatusType'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: DocContractStatusTypeUpsertUpsertPayload }) => docContractStatusTypeAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['docContractStatusType'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => docContractStatusTypeAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['docContractStatusType'] }),
      });

  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, refetch: query.refetch, createItem: (payload: DocContractStatusTypeUpsertUpsertPayload) => createItemMutation.mutateAsync(payload), updateItem: (id: number, payload: DocContractStatusTypeUpsertUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }), deleteItem: (id: number) => deleteItemMutation.mutateAsync(id) };
};
