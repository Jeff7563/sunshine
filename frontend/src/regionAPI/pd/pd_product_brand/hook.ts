import { pdProductBrandAPI } from './api';
import type {
  PdProductBrandRecord,
  PdProductBrandUpsertPayload,
} from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductBrand = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductBrand'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductBrandAPI.listBrands(),
      });

      const createBrandMutation = useMutation({
        mutationFn: (payload: PdProductBrandUpsertPayload) => pdProductBrandAPI.createBrand(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductBrand'] }),
      });

      const updateBrandMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdProductBrandUpsertPayload }) => pdProductBrandAPI.updateBrand(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductBrand'] }),
      });

      const deleteBrandMutation = useMutation({
        mutationFn: (id: number) => pdProductBrandAPI.deleteBrand(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductBrand'] }),
      });

  const data: PdProductBrandRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createBrand: (payload: PdProductBrandUpsertPayload) => createBrandMutation.mutateAsync(payload),
    updateBrand: (id: number, payload: PdProductBrandUpsertPayload) => updateBrandMutation.mutateAsync({ id, payload }),
    deleteBrand: (id: number) => deleteBrandMutation.mutateAsync(id),
  };
};
