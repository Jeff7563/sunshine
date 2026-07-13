// RegionAPI: Hook layer
// File: vat\vat_config\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { vatConfigAPI } from './api';
import type { VatConfigRecord, VatConfigUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useVatConfig = () => {
  const queryClient = useQueryClient();
  const queryKey = ['vatConfig'] as const;

  const query = useQuery<VatConfigRecord[]>({
    queryKey,
    queryFn: () => vatConfigAPI.listVatConfig(),
  });

      const createVatConfigMutation = useMutation({
        mutationFn: (formData: VatConfigUpsertPayload) => vatConfigAPI.createVatConfig(formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vatConfig'] }),
      });

      const updateVatConfigMutation = useMutation({
        mutationFn: ({ id, formData }: { id: number, formData: VatConfigUpsertPayload }) => vatConfigAPI.updateVatConfig(id, formData),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vatConfig'] }),
      });

  const deleteVatConfigMutation = useMutation({
    mutationFn: (id: number) => vatConfigAPI.deleteVatConfig(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vatConfig'] }),
  });

  const restoreVatConfigMutation = useMutation({
    mutationFn: (id: number) => vatConfigAPI.restoreVatConfig(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vatConfig'] }),
  });

  const data: VatConfigRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createVatConfig: (formData: VatConfigUpsertPayload) => createVatConfigMutation.mutateAsync(formData),
    updateVatConfig: (id: number, formData: VatConfigUpsertPayload) => updateVatConfigMutation.mutateAsync({ id, formData }),
    deleteVatConfig: (id: number) => deleteVatConfigMutation.mutateAsync(id),
    restoreVatConfig: (id: number) => restoreVatConfigMutation.mutateAsync(id),
  };
};
