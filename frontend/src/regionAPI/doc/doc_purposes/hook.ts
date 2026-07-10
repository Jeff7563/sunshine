import { docPurposeAPI } from './api';
import type { DocPurposeRecord, DocPurposePayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useDocPurposes = () => {

      const queryClient = useQueryClient();
      const queryKey = ['docPurposes'];

      const query = useQuery({
        queryKey,
        queryFn: () => docPurposeAPI.list(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: DocPurposePayload) => docPurposeAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['docPurposes'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ purposeId, payload }: { purposeId: number, payload: DocPurposePayload }) => docPurposeAPI.update(purposeId, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['docPurposes'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (purposeId: number) => docPurposeAPI.delete(purposeId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['docPurposes'] }),
      });

  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, refetch: query.refetch, createItem: (payload: DocPurposePayload) => createItemMutation.mutateAsync(payload), updateItem: (purposeId: number, payload: DocPurposePayload) => updateItemMutation.mutateAsync({ purposeId, payload }), deleteItem: (purposeId: number) => deleteItemMutation.mutateAsync(purposeId) };
};
