// RegionAPI: Hook layer
// File: doc\doc_document_status_setup\queries.ts
// Purpose: React Query hooks over docStatusDocAPI.

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { docStatusDocAPI } from './api';
import type { DocStatusDocUpsertPayload } from './types';

export const useDocStatusDoc = () => {
  const queryClient = useQueryClient();
  const queryKey = ['docStatusDoc'];

  const query = useQuery({
    queryKey,
    queryFn: () => docStatusDocAPI.list(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey });

  const createMutation = useMutation({
    mutationFn: (payload: DocStatusDocUpsertPayload) => docStatusDocAPI.create(payload),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: DocStatusDocUpsertPayload }) =>
      docStatusDocAPI.update(id, payload),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => docStatusDocAPI.delete(id),
    onSuccess: invalidate,
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createData: (payload: DocStatusDocUpsertPayload) => createMutation.mutateAsync(payload),
    updateData: (id: number, payload: DocStatusDocUpsertPayload) =>
      updateMutation.mutateAsync({ id, payload }),
    deleteData: (id: number) => deleteMutation.mutateAsync(id),
  };
};
