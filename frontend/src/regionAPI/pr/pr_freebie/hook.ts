// RegionAPI: Hook layer
// File: pr\pr_freebie\hook.ts
// Purpose: Wrap API calls with React Query (data/loading/error) and CRUD helper methods.

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { prFreebieAPI } from './api';
import type { PrFreebieUpsertUpsertPayload } from './types';

export const usePrFreebie = () => {
  const queryClient = useQueryClient();
  const [includeInactive, setIncludeInactive] = useState(false);
  const queryKey = ['prFreebie', includeInactive];

  const query = useQuery({
    queryKey,
    queryFn: () => prFreebieAPI.listPrFreebie(includeInactive),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['prFreebie'] });

  // คง signature เดิม: refetch(nextIncludeInactive?) เปลี่ยนโหมด active/inactive ได้
  const refetch = async (nextIncludeInactive = includeInactive) => {
    setIncludeInactive(nextIncludeInactive);
    const result = await queryClient.fetchQuery({
      queryKey: ['prFreebie', nextIncludeInactive],
      queryFn: () => prFreebieAPI.listPrFreebie(nextIncludeInactive),
    });
    return result;
  };

  const createMutation = useMutation({
    mutationFn: (formData: PrFreebieUpsertUpsertPayload) => prFreebieAPI.createPrFreebie(formData),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, formData }: { id: number; formData: PrFreebieUpsertUpsertPayload }) => prFreebieAPI.updatePrFreebie(id, formData),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => prFreebieAPI.deletePrFreebie(id),
    onSuccess: invalidate,
  });

  const restoreMutation = useMutation({
    mutationFn: (id: number) => prFreebieAPI.restorePrFreebie(id),
    onSuccess: invalidate,
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถดึงข้อมูลของแถมได้' : null,
    includeInactive,
    refetch,
    createPrFreebie: (formData: PrFreebieUpsertUpsertPayload) => createMutation.mutateAsync(formData),
    updatePrFreebie: (id: number, formData: PrFreebieUpsertUpsertPayload) => updateMutation.mutateAsync({ id, formData }),
    deletePrFreebie: (id: number) => deleteMutation.mutateAsync(id),
    restorePrFreebie: (id: number) => restoreMutation.mutateAsync(id),
  };
};
