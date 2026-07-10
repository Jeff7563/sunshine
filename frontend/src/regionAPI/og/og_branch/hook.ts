// RegionAPI: Hook layer
// File: og\og_branch\hook.ts
// Purpose: Wrap API calls with React state and convenient cascade helpers.

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ogBranchAPI } from './api';
import type { 
  OgBranchListParams, 
  OgBranchRecord, 
  CreateOgBranchRequest, 
  UpdateOgBranchRequest 
} from './types';

export const useOgBranch = (initialParams?: OgBranchListParams) => {
  const queryClient = useQueryClient();
  const queryKey = ['ogBranch', initialParams];

  const query = useQuery({
    queryKey,
    queryFn: () => ogBranchAPI.list(initialParams),
  });

  const createMutation = useMutation({
    mutationFn: (req: CreateOgBranchRequest) => ogBranchAPI.create(req),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ogBranch'] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, req }: { id: number; req: UpdateOgBranchRequest }) => ogBranchAPI.update(id, req),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ogBranch'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => ogBranchAPI.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ogBranch'] }),
  });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถดึงข้อมูลสาขาได้' : null,
    refetch: query.refetch,
    createBranch: (req: CreateOgBranchRequest) => createMutation.mutateAsync(req),
    updateBranch: (id: number, req: UpdateOgBranchRequest) => updateMutation.mutateAsync({ id, req }),
    deleteBranch: (id: number) => deleteMutation.mutateAsync(id),
  };
};
