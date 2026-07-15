import { pdProductSizeAPI } from './api';
import type { PdProductSizeRecord, PdProductSizeUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductSize = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductSize'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductSizeAPI.listSizes(),
      });

      const createSizeMutation = useMutation({
        mutationFn: (payload: PdProductSizeUpsertPayload) => pdProductSizeAPI.createSize(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductSize'] }),
      });

      const updateSizeMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdProductSizeUpsertPayload }) => pdProductSizeAPI.updateSize(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductSize'] }),
      });

      const deleteSizeMutation = useMutation({
        mutationFn: (id: number) => pdProductSizeAPI.deleteSize(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductSize'] }),
      });

  const data: PdProductSizeRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createSize: (payload: PdProductSizeUpsertPayload) => createSizeMutation.mutateAsync(payload),
    updateSize: (id: number, payload: PdProductSizeUpsertPayload) => updateSizeMutation.mutateAsync({ id, payload }),
    deleteSize: (id: number) => deleteSizeMutation.mutateAsync(id),
  };
};
