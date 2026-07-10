// RegionAPI: Hook layer
// File: doc\doc_img\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and helper methods.
import { docImageAPI } from './api';
import type { CreateDocImageUpsertPayload, DocImageListQuery, DocImageRecord } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useDocImages = (initialQuery?: DocImageListQuery) => {

      const queryClient = useQueryClient();
      const queryKey = ['docImages', initialQuery];

      const query = useQuery({
        queryKey,
        queryFn: () => docImageAPI.listImages(query ?? initialQuery),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: CreateDocImageUpsertPayload) => docImageAPI.createImage(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['docImages'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => docImageAPI.deleteImage(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['docImages'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: CreateDocImageUpsertPayload) => createItemMutation.mutateAsync(payload),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};
