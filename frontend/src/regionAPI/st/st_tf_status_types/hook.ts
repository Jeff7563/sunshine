import { stTfStatusTypesAPI } from './api';
import type { StTfStatusTypesRecord, StTfStatusTypesUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useStTfStatusTypes = () => {

      const queryClient = useQueryClient();
      const queryKey = ['stTfStatusTypes'];

      const query = useQuery({
        queryKey,
        queryFn: () => stTfStatusTypesAPI.list(),
      });

      const createDataMutation = useMutation({
        mutationFn: (payload: StTfStatusTypesUpsertPayload) => stTfStatusTypesAPI.create(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stTfStatusTypes'] }),
      });

      const updateDataMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: StTfStatusTypesUpsertPayload }) => stTfStatusTypesAPI.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stTfStatusTypes'] }),
      });

      const deleteDataMutation = useMutation({
        mutationFn: (id: number) => stTfStatusTypesAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stTfStatusTypes'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createData: (payload: StTfStatusTypesUpsertPayload) => createDataMutation.mutateAsync(payload),
    updateData: (id: number, payload: StTfStatusTypesUpsertPayload) => updateDataMutation.mutateAsync({ id, payload }),
    deleteData: (id: number) => deleteDataMutation.mutateAsync(id),
  };
};
