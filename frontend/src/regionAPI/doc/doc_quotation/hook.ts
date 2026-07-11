import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { docQuotationAPI } from './api';
import type {
  DocQuotationCreatePayload,
  DocQuotationRecord,
  DocQuotationUpdateStatusPayload,
} from './types';

export const useDocQuotations = () => {
  const queryClient = useQueryClient();
  const queryKey = ['docQuotations'];

  const query = useQuery({
    queryKey,
    queryFn: () => docQuotationAPI.list(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey });

  const createMutation = useMutation({
    mutationFn: (payload: DocQuotationCreatePayload) => docQuotationAPI.create(payload),
    onSuccess: invalidate,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: DocQuotationUpdateStatusPayload }) => docQuotationAPI.updateStatus(id, payload),
    onSuccess: invalidate,
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => docQuotationAPI.delete(id),
    onSuccess: invalidate,
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถดึงข้อมูลใบเสนอราคาได้' : null,
    fetch: query.refetch,
    create: (payload: DocQuotationCreatePayload): Promise<DocQuotationRecord> => createMutation.mutateAsync(payload),
    updateStatus: (id: number, payload: DocQuotationUpdateStatusPayload): Promise<DocQuotationRecord> => updateStatusMutation.mutateAsync({ id, payload }),
    remove: (id: number): Promise<void> => removeMutation.mutateAsync(id).then(() => undefined),
  };
};
