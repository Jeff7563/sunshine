import { pdProductDiscontinuedTypesAPI } from './api';
import type { ProductDiscontinuedTypeRecord, ProductDiscontinuedTypeUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductDiscontinuedTypes = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductDiscontinuedTypes'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductDiscontinuedTypesAPI.listDiscontinuedTypes(),
      });

      const createDiscontinuedTypeMutation = useMutation({
        mutationFn: (payload: ProductDiscontinuedTypeUpsertPayload) => pdProductDiscontinuedTypesAPI.createDiscontinuedType(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductDiscontinuedTypes'] }),
      });

      const updateDiscontinuedTypeMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: ProductDiscontinuedTypeUpsertPayload }) => pdProductDiscontinuedTypesAPI.updateDiscontinuedType(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductDiscontinuedTypes'] }),
      });

      const deleteDiscontinuedTypeMutation = useMutation({
        mutationFn: (id: number) => pdProductDiscontinuedTypesAPI.deleteDiscontinuedType(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductDiscontinuedTypes'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createDiscontinuedType: (payload: ProductDiscontinuedTypeUpsertPayload) => createDiscontinuedTypeMutation.mutateAsync(payload),
    updateDiscontinuedType: (id: number, payload: ProductDiscontinuedTypeUpsertPayload) => updateDiscontinuedTypeMutation.mutateAsync({ id, payload }),
    deleteDiscontinuedType: (id: number) => deleteDiscontinuedTypeMutation.mutateAsync(id),
  };
};
