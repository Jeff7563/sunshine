import { ctmGradeAPI } from './api';
import type { CtmGradeRecord, CtmGradeUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCtmGrade = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ctmGrade'];

      const query = useQuery({
        queryKey,
        queryFn: () => ctmGradeAPI.listGrades(),
      });

      const createGradeMutation = useMutation({
        mutationFn: (payload: CtmGradeUpsertPayload) => ctmGradeAPI.createGrade(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmGrade'] }),
      });

      const updateGradeMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: CtmGradeUpsertPayload }) => ctmGradeAPI.updateGrade(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmGrade'] }),
      });

      const deleteGradeMutation = useMutation({
        mutationFn: (id: number) => ctmGradeAPI.deleteGrade(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ctmGrade'] }),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createGrade: (payload: CtmGradeUpsertPayload) => createGradeMutation.mutateAsync(payload),
    updateGrade: (id: number, payload: CtmGradeUpsertPayload) => updateGradeMutation.mutateAsync({ id, payload }),
    deleteGrade: (id: number) => deleteGradeMutation.mutateAsync(id),
  };
};
