import { pdProductSubTypesAPI } from './api';
import type { ProductSubTypeRecord, ProductSubTypeUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductSubTypes = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductSubTypes'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductSubTypesAPI.listSubTypes(),
      });

      const createSubTypeMutation = useMutation({
        mutationFn: (payload: ProductSubTypeUpsertPayload) => pdProductSubTypesAPI.createSubType(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductSubTypes'] }),
      });

      const updateSubTypeMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: ProductSubTypeUpsertPayload }) => pdProductSubTypesAPI.updateSubType(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductSubTypes'] }),
      });

      const deleteSubTypeMutation = useMutation({
        mutationFn: (id: number) => pdProductSubTypesAPI.deleteSubType(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductSubTypes'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createSubType: (payload: ProductSubTypeUpsertPayload) => createSubTypeMutation.mutateAsync(payload),
    updateSubType: (id: number, payload: ProductSubTypeUpsertPayload) => updateSubTypeMutation.mutateAsync({ id, payload }),
    deleteSubType: (id: number) => deleteSubTypeMutation.mutateAsync(id),
  };
};
