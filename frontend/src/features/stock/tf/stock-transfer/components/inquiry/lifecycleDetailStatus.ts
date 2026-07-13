import type { StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';
import type { VehicleLifecycleEventStatus } from '@/regionAPI/st/st_vehicle_lifecycle/types';

export const getBadgeStatus = (status: VehicleLifecycleEventStatus) => {
  if (status === 'completed') return 'completed' as const;
  if (status === 'pending' || status === 'in_progress') return 'pending' as const;
  if (status === 'rejected' || status === 'cancelled') return 'cancelled' as const;
  return 'recorded' as const;
};

export const mapTransferStatusToLifecycleStatus = (status?: StockTransferItem['status']): VehicleLifecycleEventStatus => {
  switch (status) {
    case 'completed':
    case 'approved':
    case 'received':
      return 'completed';
    case 'pending':
      return 'pending';
    case 'cancelled':
      return 'cancelled';
    default:
      return 'info';
  }
};
