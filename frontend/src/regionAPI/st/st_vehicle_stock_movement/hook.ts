import { stVehicleStockMovementAPI } from './api';
import type { VehicleStockMovement, ReceiveVehiclesRequest, TransferVehicleRequest } from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useStVehicleStockMovement = () => {
    const queryClient = useQueryClient();
    const queryKey = ['stVehicleStockMovement'];

    const query = useQuery({
        queryKey,
        queryFn: () => stVehicleStockMovementAPI.list(),
    });

    const receiveVehiclesMutation = useMutation({
        mutationFn: (req: ReceiveVehiclesRequest) => stVehicleStockMovementAPI.receiveVehicles(req),
        onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    });

    const transferVehicleMutation = useMutation({
        mutationFn: (req: TransferVehicleRequest) => stVehicleStockMovementAPI.transferVehicle(req),
        onSuccess: () => queryClient.invalidateQueries({ queryKey }),
    });

    const receiveVehicles = async (req: ReceiveVehiclesRequest): Promise<boolean> => {
        try {
            await receiveVehiclesMutation.mutateAsync(req);
            return true;
        } catch (err: any) {
            console.error('Error in receiveVehicles:', err);
            return false;
        }
    };

    const transferVehicle = async (req: TransferVehicleRequest): Promise<boolean> => {
        try {
            await transferVehicleMutation.mutateAsync(req);
            return true;
        } catch (err: any) {
            console.error('Error in transferVehicle:', err);
            return false;
        }
    };

    return { 
        data: query.data || [], 
        loading: query.isLoading, 
        error: query.isError ? 'เกิดข้อผิดพลาด' : null, 
        loadData: query.refetch, 
        receiveVehicles, 
        transferVehicle 
    };
};
