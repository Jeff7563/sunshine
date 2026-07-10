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

    const createItemMutation = useMutation({
        mutationFn: (req: CreateSparePartRequest) => pdMasterSparePartAPI.create(req),
        onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    });

    const createItem = async (req: CreateSparePartRequest): Promise<boolean> => {
        try {
            await createItemMutation.mutateAsync(req);
            return true;
        } catch { return false; }
    };

    const updateItemMutation = useMutation({
        mutationFn: ({ id, req }: { id: number; req: Partial<CreateSparePartRequest> }) => pdMasterSparePartAPI.update(id, req),
        onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    });

    const updateItem = async (id: number, req: Partial<CreateSparePartRequest>): Promise<boolean> => {
        try {
            await updateItemMutation.mutateAsync({ id, req });
            return true;
        } catch { return false; }
    };

    const deleteItemMutation = useMutation({
        mutationFn: (id: number) => pdMasterSparePartAPI.delete(id),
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
