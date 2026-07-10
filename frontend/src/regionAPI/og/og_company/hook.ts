// RegionAPI: og_company hook
// File: og\og_company\hook.ts
// Purpose: React hook for og_company CRUD operations (Setup Company Profile page).
import { ogCompanyAPI } from './api';
import type { OgCompanyRecord, OgCompanyUpsertUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useOgCompany = () => {

      const queryClient = useQueryClient();
      const queryKey = ['ogCompany'];

      const query = useQuery({
        queryKey,
        queryFn: () => ogCompanyAPI.delete(id),
      });

	return {
		data: query.data || [],
		loading: query.isLoading,
		error: query.isError ? 'เกิดข้อผิดพลาด' : null,
		refetch: query.refetch,
		createOgCompany,
		updateOgCompany,
		deleteOgCompany,
	};
};
