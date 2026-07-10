import { slDownPaymentAPI } from './api';
import type { SlDownPaymentRecord, SlDownPaymentUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useSlDownPayment = () => {

      const queryClient = useQueryClient();
      const queryKey = ['slDownPayment'];

      const query = useQuery({
        queryKey,
        queryFn: () => slDownPaymentAPI.list(),
      });

      const createDataMutation = useMutation({
        mutationFn: (payload: SlDownPaymentUpsertPayload) => slDownPaymentAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slDownPayment'] }),
      });

      const updateDataMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: SlDownPaymentUpsertPayload }) => slDownPaymentAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slDownPayment'] }),
      });

      const deleteDataMutation = useMutation({
        mutationFn: (id: number) => slDownPaymentAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slDownPayment'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createData: (payload: SlDownPaymentUpsertPayload) => createDataMutation.mutateAsync(payload),
    updateData: (id: number, payload: SlDownPaymentUpsertPayload) => updateDataMutation.mutateAsync({ id, payload }),
    deleteData: (id: number) => deleteDataMutation.mutateAsync(id),
  };
};
