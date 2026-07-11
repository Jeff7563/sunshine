import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BkPassbookAPI } from './api';
import type { BkPassbookUpsertUpsertPayload } from './types';

export const useBkPassbook = () => {
  const queryClient = useQueryClient();
  const queryKey = ['bkPassbook'];

  const query = useQuery({
    queryKey,
    queryFn: () => BkPassbookAPI.listBkPassbook(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey });

  const createMutation = useMutation({
    mutationFn: (payload: BkPassbookUpsertUpsertPayload) => BkPassbookAPI.createBkPassbook(payload),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: BkPassbookUpsertUpsertPayload }) => BkPassbookAPI.updateBkPassbook(id, payload),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => BkPassbookAPI.deleteBkPassbook(id),
    onSuccess: invalidate,
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.error instanceof Error ? query.error : null,
    fetchAll: query.refetch,
    createItem: (payload: BkPassbookUpsertUpsertPayload) => createMutation.mutateAsync(payload),
    updateItem: (id: number, payload: BkPassbookUpsertUpsertPayload) => updateMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteMutation.mutateAsync(id),
  };
};
