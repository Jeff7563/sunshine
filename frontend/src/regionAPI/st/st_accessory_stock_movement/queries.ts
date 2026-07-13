import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { stAccessoryStockMovementAPI } from './api';
import type { AccessoryReceiveRequest, AccessoryTransferRequest } from './types';

export const useStAccessoryStockMovement = () => {
    const queryClient = useQueryClient();
    const queryKey = ['stAccessoryStockMovement'];

    const query = useQuery({
        queryKey,
        queryFn: () => stAccessoryStockMovementAPI.list(),
    });

    // รับเข้า/ย้าย แล้วดึงรายการใหม่ เพราะยอดคงเหลือเปลี่ยนไปด้วย
    const invalidate = () => {
        queryClient.invalidateQueries({ queryKey });
        queryClient.invalidateQueries({ queryKey: ['st_accessory_stock_balance'] });
    };

    const receiveMutation = useMutation({
        mutationFn: (req: AccessoryReceiveRequest) => stAccessoryStockMovementAPI.receive(req),
        onSuccess: invalidate,
    });

    const transferMutation = useMutation({
        mutationFn: (req: AccessoryTransferRequest) => stAccessoryStockMovementAPI.transfer(req),
        onSuccess: invalidate,
    });

    return {
        data: query.data || [],
        loading: query.isLoading,
        error: query.isError ? 'เกิดข้อผิดพลาด' : null,
        loadData: query.refetch,
        receive: (req: AccessoryReceiveRequest) => receiveMutation.mutateAsync(req),
        transfer: (req: AccessoryTransferRequest) => transferMutation.mutateAsync(req),
        isSubmitting: receiveMutation.isPending || transferMutation.isPending,
    };
};
