import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getInsInsuranceTypes,
  createInsInsuranceType as apiCreate,
  updateInsInsuranceType as apiUpdate,
  deleteInsInsuranceType as apiDelete,
} from './api';
import type { InsInsuranceTypeRecord, InsInsuranceTypeUpsertPayload } from './types';

export const useInsInsuranceTypes = () => {
  const queryClient = useQueryClient();
  const queryKey = ['insInsuranceTypes'];

  const query = useQuery({
    queryKey,
    queryFn: () => getInsInsuranceTypes(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey });

  const createMutation = useMutation({
    mutationFn: (payload: InsInsuranceTypeUpsertPayload) => apiCreate(payload),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: InsInsuranceTypeUpsertPayload }) => apiUpdate(id, payload),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiDelete(id),
    onSuccess: invalidate,
  });

  const data: InsInsuranceTypeRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.error instanceof Error ? query.error : null,
    refetch: query.refetch,
    createItem: (payload: InsInsuranceTypeUpsertPayload) => createMutation.mutateAsync(payload),
    updateItem: (id: number, payload: InsInsuranceTypeUpsertPayload) => updateMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteMutation.mutateAsync(id),
  };
};
