// RegionAPI: Hook layer
// File: vat\vat_types\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { vatTypesAPI } from './api';
import type { VatTypesRecord, VatTypesUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useVatTypes = () => {
  const queryClient = useQueryClient();
  const queryKey = ['vatTypes'] as const;

  const query = useQuery<VatTypesRecord[]>({
    queryKey,
    queryFn: () => vatTypesAPI.listVatTypes(),
  });

  const createVatTypeMutation = useMutation({
    mutationFn: (formData: VatTypesUpsertPayload) => vatTypesAPI.createVatType(formData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vatTypes'] }),
  });

  const updateVatTypeMutation = useMutation({
    mutationFn: ({ id, formData }: { id: number; formData: VatTypesUpsertPayload }) =>
      vatTypesAPI.updateVatType(id, formData),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vatTypes'] }),
  });

  const deleteVatTypeMutation = useMutation({
    mutationFn: (id: number) => vatTypesAPI.deleteVatType(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vatTypes'] }),
  });

  const data: VatTypesRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createVatType: (formData: VatTypesUpsertPayload) => createVatTypeMutation.mutateAsync(formData),
    updateVatType: (id: number, formData: VatTypesUpsertPayload) =>
      updateVatTypeMutation.mutateAsync({ id, formData }),
    deleteVatType: (id: number) => deleteVatTypeMutation.mutateAsync(id),
  };
};
