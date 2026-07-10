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

    const createItemMutation = useMutation({
        mutationFn: (req: CreateAccessoryRequest) => pdMasterAccessoryAPI.create(req),
        onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    });

    const createItem = async (req: CreateAccessoryRequest): Promise<boolean> => {
        try {
            await createItemMutation.mutateAsync(req);
            return true;
        } catch { return false; }
    };

    const updateItemMutation = useMutation({
        mutationFn: ({ id, req }: { id: number; req: Partial<CreateAccessoryRequest> }) => pdMasterAccessoryAPI.update(id, req),
        onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    });

    const updateItem = async (id: number, req: Partial<CreateAccessoryRequest>): Promise<boolean> => {
        try {
            await updateItemMutation.mutateAsync({ id, req });
            return true;
        } catch { return false; }
    };

    const deleteItemMutation = useMutation({
        mutationFn: (id: number) => pdMasterAccessoryAPI.delete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    });

    const deleteItem = async (id: number): Promise<boolean> => {
        try {
            await deleteItemMutation.mutateAsync(id);
            return true;
        } catch { return false; }
    };

    return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, loadData: query.refetch, createItem, updateItem, deleteItem };
};
