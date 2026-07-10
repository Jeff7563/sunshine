import { ctmCareerAPI } from './api';
import type { CtmCareerRecord, CtmCareerUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmCareer = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmCareer'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmCareerAPI.listCareers(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmCareerUpsertPayload) => ctmCareerAPI.createCareer(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCareer'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmCareerUpsertPayload }) => ctmCareerAPI.updateCareer(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCareer'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmCareerAPI.deleteCareer(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCareer'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmCareerUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmCareerUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
