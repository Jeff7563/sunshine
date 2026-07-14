import { pdProductTypeAPI } from './api';
import type { PdProductTypeRecord, PdProductTypeUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductType = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductType'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductTypeAPI.listProductTypes(),
      });

      const createProductTypeMutation = useMutation({
        mutationFn: (payload: PdProductTypeUpsertPayload) => pdProductTypeAPI.createProductType(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductType'] }),
      });

      const updateProductTypeMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdProductTypeUpsertPayload }) => pdProductTypeAPI.updateProductType(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductType'] }),
      });

      const deleteProductTypeMutation = useMutation({
        mutationFn: (id: number) => pdProductTypeAPI.deleteProductType(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductType'] }),
      });

  const data: PdProductTypeRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createProductType: (payload: PdProductTypeUpsertPayload) => createProductTypeMutation.mutateAsync(payload),
    updateProductType: (id: number, payload: PdProductTypeUpsertPayload) => updateProductTypeMutation.mutateAsync({ id, payload }),
    deleteProductType: (id: number) => deleteProductTypeMutation.mutateAsync(id),
  };
};
