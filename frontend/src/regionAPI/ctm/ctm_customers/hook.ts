// RegionAPI: Hook layer
// File: ctm\ctm_customers\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.
import { ctmCustomersAPI } from './api';
import type {
  CtmCustomerPhotoUploadPayload,
  CtmCustomerRecord,
  CtmCustomerUpsertPayload,
} from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmCustomers = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmCustomers'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmCustomersAPI.listCustomers(customerCode),
      });

      const createCustomerMutation = useMutation({
        mutationFn: (payload: CtmCustomerUpsertPayload) => ctmCustomersAPI.createCustomer(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCustomers'] }),
      });

      const updateCustomerMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmCustomerUpsertPayload }) => ctmCustomersAPI.updateCustomer(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCustomers'] }),
      });

      const deleteCustomerMutation = useMutation({
        mutationFn: (id: number) => ctmCustomersAPI.deleteCustomer(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCustomers'] }),
      });

      const uploadCustomerPhotoMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmCustomerPhotoUploadPayload }) => ctmCustomersAPI.uploadCustomerPhoto(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmCustomers'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createCustomer: (payload: CtmCustomerUpsertPayload) => createCustomerMutation.mutateAsync(payload),
    updateCustomer: (id: number, payload: CtmCustomerUpsertPayload) => updateCustomerMutation.mutateAsync({ id, payload }),
    deleteCustomer: (id: number) => deleteCustomerMutation.mutateAsync(id),
    uploadCustomerPhoto: (id: number, payload: CtmCustomerPhotoUploadPayload) => uploadCustomerPhotoMutation.mutateAsync({ id, payload }),
  };
};

export * from './hooks';
