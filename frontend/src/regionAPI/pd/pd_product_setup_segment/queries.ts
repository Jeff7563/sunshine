import { pdProductSegmentAPI } from './api';
import type { PdProductsegmentRecord, PdProductSegmentUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductSegment = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductSegment'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductSegmentAPI.listSegments(),
      });

      const createSegmentMutation = useMutation({
        mutationFn: (payload: PdProductSegmentUpsertPayload) => pdProductSegmentAPI.createSegment(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductSegment'] }),
      });

      const updateSegmentMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdProductSegmentUpsertPayload }) => pdProductSegmentAPI.updateSegment(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductSegment'] }),
      });

      const deleteSegmentMutation = useMutation({
        mutationFn: (id: number) => pdProductSegmentAPI.deleteSegment(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductSegment'] }),
      });

  const data: PdProductsegmentRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createSegment: (payload: PdProductSegmentUpsertPayload) => createSegmentMutation.mutateAsync(payload),
    updateSegment: (id: number, payload: PdProductSegmentUpsertPayload) => updateSegmentMutation.mutateAsync({ id, payload }),
    deleteSegment: (id: number) => deleteSegmentMutation.mutateAsync(id),
  };
};
