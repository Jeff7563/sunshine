// RegionAPI: Hook layer
// File: ctm\ctm_customers\hook.ts
// Purpose: Wrap API calls with React Query (data/loading/error) and CRUD helper methods.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ctmCustomersAPI } from './api';
import type {
  CtmCustomerPhotoUploadPayload,
  CtmCustomerRecord,
  CtmCustomerUpsertPayload,
} from './types';

export const useCtmCustomers = () => {
  const queryClient = useQueryClient();
  const queryKey = ['ctmCustomers'] as const;

  const listCustomers = async (customerCode?: string): Promise<CtmCustomerRecord[]> => {
    try {
      return await ctmCustomersAPI.listCustomers(customerCode);
    } catch (err) {
      // AbortError คาดไว้อยู่แล้วเมื่อ request timeout/cancel — คืน [] แทน throw
      if (err instanceof DOMException && err.name === 'AbortError') {
        return [];
      }
      throw err;
    }
  };

  const query = useQuery<CtmCustomerRecord[]>({
    queryKey,
    queryFn: () => listCustomers(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey });

  // คง signature เดิม: refetch(customerCode?) => Promise<CtmCustomerRecord[]>
  const refetch = (customerCode?: string) =>
    queryClient.fetchQuery({
      queryKey: customerCode ? ['ctmCustomers', customerCode] : queryKey,
      queryFn: () => listCustomers(customerCode),
    });

  const createMutation = useMutation({
    mutationFn: (payload: CtmCustomerUpsertPayload) => ctmCustomersAPI.createCustomer(payload),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: CtmCustomerUpsertPayload }) => ctmCustomersAPI.updateCustomer(id, payload),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => ctmCustomersAPI.deleteCustomer(id),
    onSuccess: invalidate,
  });

  const uploadCustomerPhoto = async (id: number, payload: CtmCustomerPhotoUploadPayload) => {
    return await ctmCustomersAPI.uploadCustomerPhoto(id, payload);
  };

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถดึงข้อมูลลูกค้าได้' : null,
    refetch,
    createCustomer: (payload: CtmCustomerUpsertPayload) => createMutation.mutateAsync(payload),
    updateCustomer: (id: number, payload: CtmCustomerUpsertPayload) => updateMutation.mutateAsync({ id, payload }),
    deleteCustomer: (id: number) => deleteMutation.mutateAsync(id),
    uploadCustomerPhoto,
  };
};

/** ที่อยู่ของลูกค้ารายเดียว (raw rows จาก backend) — ปิด query อัตโนมัติเมื่อยังไม่เลือกลูกค้า */
export const useCustomerAddresses = (customerId: number | null) => {
  const query = useQuery<Record<string, unknown>[]>({
    queryKey: ['ctmCustomerAddresses', customerId],
    queryFn: () => ctmCustomersAPI.listAddresses(customerId as number),
    enabled: customerId !== null,
  });
  return { data: query.data ?? [], loading: query.isLoading };
};

export * from './hooks';
