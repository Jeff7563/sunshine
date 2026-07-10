// RegionAPI: Hook layer
// File: pd\pd_product_vehicle_source\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { pdVehicleSourceAPI } from './api';
import type { PdVehicleSourceItemRecord, PdVehicleSourceUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdVehicleSource = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdVehicleSource'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdVehicleSourceAPI.list(),
      });

      const createMutation = useMutation({
        mutationFn: (payload: PdVehicleSourceUpsertPayload) => pdVehicleSourceAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdVehicleSource'] }),
      });

      const updateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdVehicleSourceUpsertPayload }) => pdVehicleSourceAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdVehicleSource'] }),
      });

      const removeMutation = useMutation({
        mutationFn: (id: number) => pdVehicleSourceAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdVehicleSource'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    create: (payload: PdVehicleSourceUpsertPayload) => createMutation.mutateAsync(payload),
    update: (id: number, payload: PdVehicleSourceUpsertPayload) => updateMutation.mutateAsync({ id, payload }),
    remove: (id: number) => removeMutation.mutateAsync(id),
  };
};
