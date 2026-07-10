import { BkPassbookAPI } from './api';
import type { BkPassbookRecord, BkPassbookUpsertUpsertPayload } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useBkPassbook = () => {

      const queryClient = useQueryClient();
      const queryKey = ['bkPassbook'];

      const query = useQuery({
        queryKey,
        queryFn: () => BkPassbookAPI.deleteBkPassbook(id),
      });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.isError ? 'เกิดข้อผิดพลาด' : null,
    fetchAll,
    createItem,
    updateItem,
    deleteItem,
  };
};
