import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { stSparePartStockMovementAPI } from './api';
import type { SparePartReceiveRequest, SparePartTransferRequest } from './types';

export const useStSparePartStockMovement = () => {
    const queryClient = useQueryClient();
    const queryKey = ['stSparePartStockMovement'];

    const query = useQuery({
        queryKey,
        queryFn: () => stSparePartStockMovementAPI.list(),
    });

    // รับเข้า/ย้าย แล้วดึงรายการใหม่ เพราะยอดคงเหลือเปลี่ยนไปด้วย
    const invalidate = () => {
        queryClient.invalidateQueries({ queryKey });
        queryClient.invalidateQueries({ queryKey: ['st_spare_part_stock_balance'] });
    };

    const receiveMutation = useMutation({
        mutationFn: (req: SparePartReceiveRequest) => stSparePartStockMovementAPI.receive(req),
        onSuccess: invalidate,
    });

    const transferMutation = useMutation({
        mutationFn: (req: SparePartTransferRequest) => stSparePartStockMovementAPI.transfer(req),
        onSuccess: invalidate,
    });

    return {
        data: query.data || [],
        loading: query.isLoading,
        error: query.isError ? 'เกิดข้อผิดพลาด' : null,
        loadData: query.refetch,
        receive: (req: SparePartReceiveRequest) => receiveMutation.mutateAsync(req),
        transfer: (req: SparePartTransferRequest) => transferMutation.mutateAsync(req),
        isSubmitting: receiveMutation.isPending || transferMutation.isPending,
    };
};
