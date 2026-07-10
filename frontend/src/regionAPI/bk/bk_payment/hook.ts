import { bkPaymentAPI } from './api';
import type { BkPaymentFormData, BkPaymentRecord } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useBkPayment = () => {

      const queryClient = useQueryClient();
      const queryKey = ['bkPayment'];

      const query = useQuery({
        queryKey,
        queryFn: () => bkPaymentAPI.list(),
      });

      const createMutation = useMutation({
        mutationFn: (form: BkPaymentFormData) => bkPaymentAPI.create(form),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bkPayment'] }),
      });

      const updateMutation = useMutation({
        mutationFn: ({ id, form }: { id: number, form: BkPaymentFormData }) => bkPaymentAPI.update(id, form),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bkPayment'] }),
      });

      const removeMutation = useMutation({
        mutationFn: (id: number) => bkPaymentAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bkPayment'] }),
      });

  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, refetch: query.refetch, create: (form: BkPaymentFormData) => createMutation.mutateAsync(form), update: (id: number, form: BkPaymentFormData) => updateMutation.mutateAsync({ id, form }), delete: (id: number) => removeMutation.mutateAsync(id) };
};
