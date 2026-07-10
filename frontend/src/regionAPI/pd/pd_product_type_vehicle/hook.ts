// RegionAPI: Hook layer
// File: pd\pd_product_type_vehicle\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { pdProductTypeVehicleAPI } from './api';
import type { PdProductTypeVehicleItemRecord, PdProductTypeVehicleUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductTypeVehicle = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductTypeVehicle'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductTypeVehicleAPI.list(),
      });

      const createMutation = useMutation({
        mutationFn: (payload: PdProductTypeVehicleUpsertPayload) => pdProductTypeVehicleAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductTypeVehicle'] }),
      });

      const updateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdProductTypeVehicleUpsertPayload }) => pdProductTypeVehicleAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductTypeVehicle'] }),
      });

      const removeMutation = useMutation({
        mutationFn: (id: number) => pdProductTypeVehicleAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductTypeVehicle'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    create: (payload: PdProductTypeVehicleUpsertPayload) => createMutation.mutateAsync(payload),
    update: (id: number, payload: PdProductTypeVehicleUpsertPayload) => updateMutation.mutateAsync({ id, payload }),
    remove: (id: number) => removeMutation.mutateAsync(id),
  };
};
