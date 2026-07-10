// RegionAPI: Hook layer
// File: qrmc/type_of_repair/hook.ts
import { typeOfRepairAPI } from './api';
import { useQuery } from "@tanstack/react-query";

export const useTypeOfRepairs = () => {

      const queryKey = ['typeOfRepairs'];

      const query = useQuery({
        queryKey,
        queryFn: () => typeOfRepairAPI.listAll(),
      });

  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, refetch: query.refetch };
};
