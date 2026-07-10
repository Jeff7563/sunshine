import { slDocumentAttachmentAPI } from './api';
import type { SlDocumentAttachmentRecord, SlDocumentAttachmentFormData } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useSlDocumentAttachment = () => {

      const queryClient = useQueryClient();
      const queryKey = ['slDocumentAttachment'];

      const query = useQuery({
        queryKey,
        queryFn: () => slDocumentAttachmentAPI.getAll(),
      });

      const createItemMutation = useMutation({
        mutationFn: (payload: SlDocumentAttachmentFormData) => slDocumentAttachmentAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slDocumentAttachment'] }),
      });

      const updateItemMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: SlDocumentAttachmentFormData }) => slDocumentAttachmentAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slDocumentAttachment'] }),
      });

      const deleteItemMutation = useMutation({
        mutationFn: (id: number) => slDocumentAttachmentAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['slDocumentAttachment'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createItem: (payload: SlDocumentAttachmentFormData) => createItemMutation.mutateAsync(payload),
    updateItem: (id: number, payload: SlDocumentAttachmentFormData) => updateItemMutation.mutateAsync({ id, payload }),
    deleteItem: (id: number) => deleteItemMutation.mutateAsync(id),
  };
};

export { useSlDocumentAttachment as useDocumentAttachment };
