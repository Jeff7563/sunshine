// RegionAPI: Hook layer
// File: bk\bk_bank_payment_types\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error).
import { bkBankPaymentTypeAPI } from './api';
import { useQuery } from "@tanstack/react-query";

export const useBkBankPaymentType = () => {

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
