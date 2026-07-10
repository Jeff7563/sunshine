import { pdProductStyleAPI } from './api';
import type { PdProductStyleItemRecord, ProductStyleUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductStyle = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductStyle'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductStyleAPI.listStyles(),
      });

      const createStyleMutation = useMutation({
        mutationFn: (payload: ProductStyleUpsertPayload) => pdProductStyleAPI.createStyle(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductStyle'] }),
      });

      const updateStyleMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: ProductStyleUpsertPayload }) => pdProductStyleAPI.updateStyle(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductStyle'] }),
      });

      const deleteStyleMutation = useMutation({
        mutationFn: (id: number) => pdProductStyleAPI.deleteStyle(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductStyle'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createStyle: (payload: ProductStyleUpsertPayload) => createStyleMutation.mutateAsync(payload),
    updateStyle: (id: number, payload: ProductStyleUpsertPayload) => updateStyleMutation.mutateAsync({ id, payload }),
    deleteStyle: (id: number) => deleteStyleMutation.mutateAsync(id),
  };
};
