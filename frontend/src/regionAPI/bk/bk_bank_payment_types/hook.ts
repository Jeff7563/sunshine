// RegionAPI: Hook layer
// File: bk\bk_bank_payment_types\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error).
import { bkBankPaymentTypeAPI } from './api';
import type { BkBankPaymentTypeRecord } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useBkBankPaymentType = () => {

      const queryClient = useQueryClient();
      const queryKey = ['bkBankPaymentType'];

      const query = useQuery({
        queryKey,
        queryFn: () => bkBankPaymentTypeAPI.listBkBankPaymentType(),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
  };
};
