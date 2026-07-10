// RegionAPI: Data hook
// File: pd\pd_product_consumable_types\hook.ts
// Purpose: Fetch/create/update/delete consumable types from API.
// Used by: หน้าประเภทของใช้สำนักงาน
//   @/features/parameters/setup-system/setup-office-supply-type/pages/OfficeSupplyTypePage.tsx
//   (via useOfficeSupplyTypePage)
import { pdProductConsumableTypesAPI } from './api';
import type { PdProductConsumableTypesRecord, PdProductConsumableTypesUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductConsumableTypes = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductConsumableTypes'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductConsumableTypesAPI.listConsumables(),
      });

      const createConsumableMutation = useMutation({
        mutationFn: (payload: PdProductConsumableTypesUpsertPayload) => pdProductConsumableTypesAPI.createConsumable(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductConsumableTypes'] }),
      });

      const updateConsumableMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdProductConsumableTypesUpsertPayload }) => pdProductConsumableTypesAPI.updateConsumable(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductConsumableTypes'] }),
      });

      const deleteConsumableMutation = useMutation({
        mutationFn: (id: number) => pdProductConsumableTypesAPI.deleteConsumable(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductConsumableTypes'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createConsumable: (payload: PdProductConsumableTypesUpsertPayload) => createConsumableMutation.mutateAsync(payload),
    updateConsumable: (id: number, payload: PdProductConsumableTypesUpsertPayload) => updateConsumableMutation.mutateAsync({ id, payload }),
    deleteConsumable: (id: number) => deleteConsumableMutation.mutateAsync(id),
  };
};
