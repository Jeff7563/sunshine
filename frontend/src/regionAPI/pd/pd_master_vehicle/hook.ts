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

    const createItemMutation = useMutation({
        mutationFn: (req: CreateVehicleRequest) => pdMasterVehicleAPI.create(req),
        onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    });

    const updateItemMutation = useMutation({
        mutationFn: ({ id, req }: { id: number; req: Partial<CreateVehicleRequest> }) => pdMasterVehicleAPI.update(id, req),
        onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    });

    const deleteItemMutation = useMutation({
        mutationFn: (id: number) => pdMasterVehicleAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    });

    const createItem = async (req: CreateVehicleRequest): Promise<boolean> => {
        try {
            await createItemMutation.mutateAsync(req);
            return true;
        } catch { return false; }
    };

    const updateItem = async (id: number, req: Partial<CreateVehicleRequest>): Promise<boolean> => {
        try {
            await updateItemMutation.mutateAsync({ id, req });
            return true;
        } catch { return false; }
    };

    const deleteItem = async (id: number): Promise<boolean> => {
        try {
            await deleteItemMutation.mutateAsync(id);
            return true;
        } catch { return false; }
    };

    return {
        data: query.data || [],
        loading: query.isLoading,
        error: query.isError ? 'เกิดข้อผิดพลาด' : null,
        loadData: query.refetch,
        createItem,
        updateItem,
        deleteItem,
    };
};
