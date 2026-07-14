import { pdProductGradeAPI } from './api';
import type { PdProductGradeRecord, PdProductGradeUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdProductGrade = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdProductGrade'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdProductGradeAPI.listGrades(),
      });

      const createGradeMutation = useMutation({
        mutationFn: (payload: PdProductGradeUpsertPayload) => pdProductGradeAPI.createGrade(payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductGrade'] }),
      });

      const updateGradeMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number, payload: PdProductGradeUpsertPayload }) => pdProductGradeAPI.updateGrade(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductGrade'] }),
      });

      const deleteGradeMutation = useMutation({
        mutationFn: (id: number) => pdProductGradeAPI.deleteGrade(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pdProductGrade'] }),
      });

  const data: PdProductGradeRecord[] = query.data ?? [];

  return {
    data,
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    refetch: query.refetch,
    createGrade: (payload: PdProductGradeUpsertPayload) => createGradeMutation.mutateAsync(payload),
    updateGrade: (id: number, payload: PdProductGradeUpsertPayload) => updateGradeMutation.mutateAsync({ id, payload }),
    deleteGrade: (id: number) => deleteGradeMutation.mutateAsync(id),
  };
};
