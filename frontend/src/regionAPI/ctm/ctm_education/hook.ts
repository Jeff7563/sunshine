import { ctmEducationAPI } from './api';
import type { CtmEducationRecord, CtmEducationUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmEducation = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmEducation'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmEducationAPI.listEducations(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmEducationUpsertPayload) => ctmEducationAPI.createEducation(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmEducation'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmEducationUpsertPayload }) => ctmEducationAPI.updateEducation(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmEducation'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmEducationAPI.deleteEducation(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmEducation'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmEducationUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmEducationUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
