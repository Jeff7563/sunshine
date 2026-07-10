import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { stWarehousesAPI } from './api';
import type { WarehouseRecord, WarehouseUpsertPayload } from './types';

export const useStWarehouses = () => {
  const queryClient = useQueryClient();
  const queryKey = ['stWarehouses'];

  const query = useQuery({
    queryKey,
    queryFn: () => stWarehousesAPI.list(),
  });

  const createMutation = useMutation({
    mutationFn: (payload: WarehouseUpsertPayload) => stWarehousesAPI.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: WarehouseUpsertPayload }) => stWarehousesAPI.update(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => stWarehousesAPI.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถดึงข้อมูลคลังสินค้าได้' : null,
    refetch: query.refetch,
    createData: (payload: WarehouseUpsertPayload) => createMutation.mutateAsync(payload),
    updateData: (id: number, payload: WarehouseUpsertPayload) => updateMutation.mutateAsync({ id, payload }),
    deleteData: (id: number) => deleteMutation.mutateAsync(id),
  };
};

/**
 * Alias ของ useStWarehouses ที่คืน data เป็น `items`
 * ใช้แทน legacy hook เดิม (features/.../warehouse/hooks/useSetupWarehouse)
 */
export const useSetupWarehouse = () => {
  const { data, loading, error, refetch } = useStWarehouses();
  return { items: data, loading, error, refetch };
};
