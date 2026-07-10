import { ctmCollateralAPI } from './api';
import type { CtmCollateralRecord, CtmCollateralUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmCollateral = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmCollateral'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmCollateralAPI.listCollaterals(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CtmCollateralUpsertPayload) => ctmCollateralAPI.createCollateral(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCollateral'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmCollateralUpsertPayload }) => ctmCollateralAPI.updateCollateral(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCollateral'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => ctmCollateralAPI.deleteCollateral(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCollateral'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CtmCollateralUpsertPayload) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: CtmCollateralUpsertPayload) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
