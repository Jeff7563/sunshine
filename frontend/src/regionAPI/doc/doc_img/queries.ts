// RegionAPI: Hook layer
// File: doc\doc_img\hook.ts
// Purpose: Wrap API calls with React Query (data/loading/error) and helper methods.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { docImageAPI } from './api';
import type { CreateDocImageUpsertPayload, DocImageListQuery } from './types';

export const useDocImages = (initialQuery?: DocImageListQuery) => {
  const queryClient = useQueryClient();
  const queryKey = ['docImages', initialQuery];

  const query = useQuery({
    queryKey,
    queryFn: () => docImageAPI.listImages(initialQuery),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['docImages'] });

  const createMutation = useMutation({
    mutationFn: (payload: CreateDocImageUpsertPayload) => docImageAPI.createImage(payload),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => docImageAPI.deleteImage(id),
    onSuccess: invalidate,
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'Failed to fetch data' : null,
    refetch: query.refetch,
    createItem: (payload: CreateDocImageUpsertPayload) => createMutation.mutateAsync(payload),
    deleteItem: (id: number) => deleteMutation.mutateAsync(id),
  };
};
