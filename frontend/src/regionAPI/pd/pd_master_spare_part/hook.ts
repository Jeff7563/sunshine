import { pdMasterSparePartAPI } from './api';
import type { PdMasterSparePart, CreateSparePartRequest } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdMasterSparePart = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdMasterSparePart'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdMasterSparePartAPI.list(),
      });

    const createItem = useCallback(async (req: CreateSparePartRequest): Promise<boolean> => {
        try {
            await pdMasterSparePartAPI.create(req);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการเพิ่มอะไหล่');
            return false;
        }
    }, [loadData]);

    const updateItem = useCallback(async (id: number, req: Partial<CreateSparePartRequest>): Promise<boolean> => {
        try {
            await pdMasterSparePartAPI.update(id, req);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการแก้ไขอะไหล่');
            return false;
        }
    }, [loadData]);

    const deleteItem = useCallback(async (id: number): Promise<boolean> => {
        try {
            await pdMasterSparePartAPI.delete(id);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการลบอะไหล่');
            return false;
        }
    }, [loadData]);

    return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, loadData, createItem, updateItem, deleteItem };
};
