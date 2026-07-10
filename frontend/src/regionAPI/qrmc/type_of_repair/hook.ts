// RegionAPI: Hook layer
// File: qrmc/type_of_repair/hook.ts
import { typeOfRepairAPI } from './api';
import type { TypeOfRepair } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useTypeOfRepairs = () => {

      const queryClient = useQueryClient();
      const queryKey = ['typeOfRepairs'];

      const query = useQuery({
        queryKey,
        queryFn: () => typeOfRepairAPI.listAll(),
      });

  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, refetch: query.refetch };
};
