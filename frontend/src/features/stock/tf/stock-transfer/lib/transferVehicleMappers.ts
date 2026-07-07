import type { RecallVehicle } from '@/regionAPI/st/st_stock_recall/types';
import type { TransferBranchVehicle, TransferVehicle } from '@/regionAPI/st/st_stock_transfer/types';
import type { ManualVehicleFormData } from '@/features/stock/tf/stock-recall/components/modals/RecallManualVehicleModal';

export type TransferVehicleSource = 'recall' | 'added';

export type BranchTransferVehicleRow = TransferBranchVehicle & {
  _transfer_source: TransferVehicleSource;
  is_manual?: boolean;
};

export function mapRecallVehicleToTransfer(v: RecallVehicle): BranchTransferVehicleRow {
  const whId = Number(v.warehouse_id);
  const resolvedWhId = Number.isNaN(whId) || whId <= 0 ? undefined : whId;
  return {
    id: v.id,
    chassis_no: v.chassis_no,
    brand: v.brand_name || '',
    model_name: v.model_name || '',
    model_desc: v.model_name || '',
    color: v.color_name || '',
    type_code: '',
    engine_size: '0',
    condition: v.condition || 'รถใหม่',
    from_warehouse_id: resolvedWhId,
    to_warehouse_id: resolvedWhId,
    transfer_status: v.stock_status || 'พร้อมขาย',
    _transfer_source: 'recall',
    is_manual: v.is_manual,
  };
}

export function mapMasterToAdded(v: TransferVehicle): BranchTransferVehicleRow {
  return {
    ...v,
    _transfer_source: 'added',
    _isSelected: true,
  } as BranchTransferVehicleRow;
}

export function mapManualToAdded(data: ManualVehicleFormData, id: number): BranchTransferVehicleRow {
  return {
    id,
    chassis_no: data.chassis_no,
    brand: data.brand_name || '-',
    model_name: data.model_name || '-',
    model_desc: data.model_name || '-',
    color: data.color_name || '-',
    type_code: '',
    engine_size: '0',
    condition: data.condition,
    from_warehouse_id: undefined,
    transfer_status: 'พร้อมขาย',
    _transfer_source: 'added',
    is_manual: true,
  };
}

export function loadRecallVehiclesForTransfer(
  recallNo: string,
  recallItems: { recall_no: string; vehicles?: RecallVehicle[] }[],
): BranchTransferVehicleRow[] {
  if (!recallNo.trim()) return [];
  const recall = recallItems.find((r) => r.recall_no === recallNo);
  if (!recall?.vehicles?.length) return [];
  return recall.vehicles.map(mapRecallVehicleToTransfer);
}
