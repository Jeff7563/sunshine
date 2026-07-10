import { docPurchaseRequestAPI } from './api';
import type { DocPurchaseUpsertPayload, DocPurchaseRequestCreatePayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useDocPurchaseRequests = () => {

      const queryClient = useQueryClient();
      const queryKey = ['docPurchaseRequests'];

      const query = useQuery({
        queryKey,
        queryFn: () => docPurchaseRequestAPI.delete(id),
      });

      const createMutation = useMutation({
        mutationFn: (payload: DocPurchaseRequestCreatePayload) => docPurchaseRequestAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['docPurchaseRequests'] }),
      });

  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, fetch, create: (payload: DocPurchaseRequestCreatePayload) => createMutation.mutateAsync(payload), updateStatus, remove };
};
