import { pdProductColorAPI } from './api';
import type { PdProductColorRecord, PdProductColorUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductColor = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductColor'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductColorAPI.listColors(),
      });

      const createColorMutation = useMutation({
        mutationFn: (payload: PdProductColorUpsertPayload) => pdProductColorAPI.createColor(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductColor'] }),
      });

      const updateColorMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdProductColorUpsertPayload }) => pdProductColorAPI.updateColor(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductColor'] }),
      });

      const deleteColorMutation = useMutation({
        mutationFn: (id: number) => pdProductColorAPI.deleteColor(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductColor'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createColor: (payload: PdProductColorUpsertPayload) => createColorMutation.mutateAsync(payload),
    updateColor: (id: number, payload: PdProductColorUpsertPayload) => updateColorMutation.mutateAsync({ id, payload }),
    deleteColor: (id: number) => deleteColorMutation.mutateAsync(id),
  };
};
