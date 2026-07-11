import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { docPurchaseRequestAPI } from './api';
import type { DocPurchaseUpsertPayload, DocPurchaseRequestCreatePayload } from './types';

export const useDocPurchaseRequests = () => {
  const queryClient = useQueryClient();
  const queryKey = ['docPurchaseRequests'];

  const query = useQuery({
    queryKey,
    queryFn: () => docPurchaseRequestAPI.list(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey });

  const createMutation = useMutation({
    mutationFn: (payload: DocPurchaseRequestCreatePayload) => docPurchaseRequestAPI.create(payload),
    onSuccess: invalidate,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => docPurchaseRequestAPI.updateStatus(id, status),
    onSuccess: invalidate,
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => docPurchaseRequestAPI.delete(id),
    onSuccess: invalidate,
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถดึงข้อมูลใบคำขอซื้อได้' : null,
    fetch: query.refetch,
    create: (payload: DocPurchaseRequestCreatePayload): Promise<DocPurchaseUpsertPayload> => createMutation.mutateAsync(payload),
    updateStatus: (id: number, status: string): Promise<DocPurchaseUpsertPayload> => updateStatusMutation.mutateAsync({ id, status }),
    remove: (id: number): Promise<void> => removeMutation.mutateAsync(id).then(() => undefined),
  };
};
