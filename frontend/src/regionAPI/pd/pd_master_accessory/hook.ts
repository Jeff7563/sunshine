import { pdMasterAccessoryAPI } from './api';
import type { PdMasterAccessory, CreateAccessoryRequest } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdMasterAccessory = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdMasterAccessory'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdMasterAccessoryAPI.list(),
      });

    const createItem = useCallback(async (req: CreateAccessoryRequest): Promise<boolean> => {
        try {
            await pdMasterAccessoryAPI.create(req);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการเพิ่มของแถม');
            return false;
        }
    }, [loadData]);

    const updateItem = useCallback(async (id: number, req: Partial<CreateAccessoryRequest>): Promise<boolean> => {
        try {
            await pdMasterAccessoryAPI.update(id, req);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการแก้ไขของแถม');
            return false;
        }
    }, [loadData]);

    const deleteItem = useCallback(async (id: number): Promise<boolean> => {
        try {
            await pdMasterAccessoryAPI.delete(id);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการลบของแถม');
            return false;
        }
    }, [loadData]);

    return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, loadData, createItem, updateItem, deleteItem };
};
