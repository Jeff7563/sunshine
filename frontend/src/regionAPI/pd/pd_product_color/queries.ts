import { pdProductColorAPI } from './api';
import type { PdProductColorRecord, PdProductColorUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductColor = (brandId?: number) => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductColor', brandId ?? null];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductColorAPI.listColors(brandId),
      });

      const createColorMutation = useMutation({
        mutationFn: (payload: PdProductColorUpsertPayload) => pdProductColorAPI.createColor(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductColor'], exact: false }),
      });

      const updateColorMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdProductColorUpsertPayload }) => pdProductColorAPI.updateColor(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductColor'], exact: false }),
      });

      const deleteColorMutation = useMutation({
        mutationFn: (id: number) => pdProductColorAPI.deleteColor(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductColor'], exact: false }),
      });

  const data: PdProductColorRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createColor: (payload: PdProductColorUpsertPayload) => createColorMutation.mutateAsync(payload),
    updateColor: (id: number, payload: PdProductColorUpsertPayload) => updateColorMutation.mutateAsync({ id, payload }),
    deleteColor: (id: number) => deleteColorMutation.mutateAsync(id),
  };
};
