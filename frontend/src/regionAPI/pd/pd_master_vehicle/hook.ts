import { pdMasterVehicleAPI } from './api';
import type { PdMasterVehicle, CreateVehicleRequest } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const usePdMasterVehicle = () => {

      const queryClient = useQueryClient();
      const queryKey = ['pdMasterVehicle'];

      const query = useQuery({
        queryKey,
        queryFn: () => pdMasterVehicleAPI.list(),
      });

    const createItem = useCallback(async (req: CreateVehicleRequest): Promise<boolean> => {
        try {
            await pdMasterVehicleAPI.create(req);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการเพิ่มรถ');
            return false;
        }
    }, [loadData]);

    const updateItem = useCallback(async (id: number, req: Partial<CreateVehicleRequest>): Promise<boolean> => {
        try {
            await pdMasterVehicleAPI.update(id, req);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการแก้ไขรถ');
            return false;
        }
    }, [loadData]);

    const deleteItem = useCallback(async (id: number): Promise<boolean> => {
        try {
            await pdMasterVehicleAPI.delete(id);
            await loadData();
            return true;
        } catch (err: any) {
            setError(err.message || 'เกิดข้อผิดพลาดในการลบรถ');
            return false;
        }
    }, [loadData]);

    return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, loadData, createItem, updateItem, deleteItem };
};
