import { docQuotationAPI } from './api';
import type {
  DocQuotationCreatePayload,
  DocQuotationRecord,
  DocQuotationUpdateStatusPayload,
} from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useDocQuotations = () => {

      const queryClient = useQueryClient();
      const queryKey = ['docQuotations'];

      const query = useQuery({
        queryKey,
        queryFn: () => docQuotationAPI.delete(id),
      });

      const createMutation = useMutation({
        mutationFn: (payload: DocQuotationCreatePayload) => docQuotationAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['docQuotations'] }),
      });

  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, fetch, create: (payload: DocQuotationCreatePayload) => createMutation.mutateAsync(payload), updateStatus, remove };
};
