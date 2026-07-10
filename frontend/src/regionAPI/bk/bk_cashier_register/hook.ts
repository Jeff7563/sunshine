import { bkCashierRegisterAPI } from './api';
import type { BkCashierRegisterFormData, BkCashierRegisterItem } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useBkCashierRegister = () => {

      const queryClient = useQueryClient();
      const queryKey = ['bkCashierRegister'];

      const query = useQuery({
        queryKey,
        queryFn: () => bkCashierRegisterAPI.getCashierRegisters(),
      });

      const createMutation = useMutation({
        mutationFn: (form: BkCashierRegisterFormData) => bkCashierRegisterAPI.createCashierRegister(form),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bkCashierRegister'] }),
      });

      const updateMutation = useMutation({
        mutationFn: ({ id, form }: { id: number, form: BkCashierRegisterFormData }) => bkCashierRegisterAPI.updateCashierRegister(id, form),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bkCashierRegister'] }),
      });

      const removeMutation = useMutation({
        mutationFn: (id: number) => bkCashierRegisterAPI.deleteCashierRegister(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bkCashierRegister'] }),
      });

  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, refetch: query.refetch, create: (form: BkCashierRegisterFormData) => createMutation.mutateAsync(form), update: (id: number, form: BkCashierRegisterFormData) => updateMutation.mutateAsync({ id, form }), delete: (id: number) => removeMutation.mutateAsync(id) };
};

export { useBkCashierRegister as useSetupCashierRegister };
