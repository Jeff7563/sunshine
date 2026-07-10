import { ctmNationalityAPI } from './api';
import type { CtmNationalityRecord, CtmNationalityUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmNationality = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmNationality'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmNationalityAPI.listNationalities(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmNationalityUpsertPayload) => ctmNationalityAPI.createNationality(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmNationality'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmNationalityUpsertPayload }) => ctmNationalityAPI.updateNationality(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmNationality'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmNationalityAPI.deleteNationality(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmNationality'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmNationalityUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmNationalityUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
