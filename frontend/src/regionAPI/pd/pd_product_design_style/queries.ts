import { pdProductDesignStyleAPI } from './api';
import type {
  PdProductDesignStyleRecord,
  PdProductDesignStyleUpsertPayload,
} from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductDesignStyle = (brandId?: number) => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductDesignStyle', brandId ?? null];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductDesignStyleAPI.listDesignStyles(brandId),
      });

      const createDesignStyleMutation = useMutation({
        mutationFn: (payload: PdProductDesignStyleUpsertPayload) => pdProductDesignStyleAPI.createDesignStyle(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductDesignStyle'], exact: false }),
      });

      const updateDesignStyleMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdProductDesignStyleUpsertPayload }) => pdProductDesignStyleAPI.updateDesignStyle(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductDesignStyle'], exact: false }),
      });

      const deleteDesignStyleMutation = useMutation({
        mutationFn: (id: number) => pdProductDesignStyleAPI.deleteDesignStyle(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductDesignStyle'], exact: false }),
      });

  const data: PdProductDesignStyleRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createDesignStyle: (payload: PdProductDesignStyleUpsertPayload) => createDesignStyleMutation.mutateAsync(payload),
    updateDesignStyle: (id: number, payload: PdProductDesignStyleUpsertPayload) => updateDesignStyleMutation.mutateAsync({ id, payload }),
    deleteDesignStyle: (id: number) => deleteDesignStyleMutation.mutateAsync(id),
  };
};
