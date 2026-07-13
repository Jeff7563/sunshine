import type { RecallVehicle, ManualVehicleFormData } from '@/regionAPI/st/st_stock_recall/types';
import type { TransferBranchVehicle, TransferVehicle, StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';
import type { MasterVehicle } from '@/regionAPI/st/st_stock_shared/types';

export type TransferVehicleSource = 'recall' | 'added';

/** หาชื่อสาขาจาก branch id — useSetupBranch() เติมทั้ง branch_name และ og_branch_name เหมือนกันเสมอ */
export function resolveBranchName(
  branches: Array<{ id?: number; branch_id?: number; branch_name?: string; og_branch_name?: string }>,
  branchId?: number,
  fallbackName?: string,
): string {
  const found = branches.find(
    (branch) => Number(branch.id || branch.branch_id || 0) === Number(branchId || 0),
  );
  return found?.og_branch_name || found?.branch_name || fallbackName || '-';
}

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

/**
 * รวมข้อมูลรถหลักกับสถานะโอนย้ายล่าสุดจากเอกสารที่บันทึกไว้แล้ว (savedItems) แล้วกรองให้เหลือ
 * เฉพาะคันที่อยู่ในคลังของสาขาต้นทางที่เลือก — ใช้ในหน้าสร้างใบโอนย้ายระหว่างสาขา
 */
export function buildBranchTransferVehicles(
  vehicles: MasterVehicle[],
  savedItems: StockTransferItem[],
  fromWarehouses: Array<{ id?: number | string; warehouse_code?: string }>,
  fromBranchId: number,
): TransferVehicle[] {
  const branchWhIds = new Set(fromWarehouses.map((w) => Number(w.id)));
  const branchWhCodes = new Set(
    fromWarehouses.map((w) => w.warehouse_code).filter(Boolean) as string[],
  );

  const inBranchWarehouse = (warehouseId: unknown) => {
    if (branchWhIds.size === 0) return false;
    const idNum = Number(warehouseId);
    if (!Number.isNaN(idNum) && branchWhIds.has(idNum)) return true;
    return branchWhCodes.has(String(warehouseId));
  };

  return vehicles
    .map((v) => {
      let currentStatus = 'PS';
      let currentWarehouse = (v as { warehouse_id?: number }).warehouse_id;

      savedItems.forEach((item) => {
        const vehicleInDoc = item.vehicles?.find((iv) => iv.chassis_no === (v as { chassis_no?: string }).chassis_no);
        if (vehicleInDoc) {
          if (item.status === 'pending' || item.status === 'approved') {
            currentStatus = 'รอโอนย้าย';
          } else if (item.status === 'completed') {
            currentWarehouse = item.to_warehouse_id;
            currentStatus = 'PS';
          } else if (item.status === 'cancelled') {
            currentStatus = 'PS';
          }
        }
      });

      return {
        ...v,
        id: (v as unknown as { vehicle_id?: number }).vehicle_id || (v as unknown as { chassis_no?: string }).chassis_no || Date.now(),
        brand: v.brand_name || '',
        model_name: v.model_name || '',
        model_desc: v.model_name || '',
        color: v.color_name || '',
        type_code: '',
        engine_size: v.engine_size?.toString() || '0',
        condition: v.condition || 'รถใหม่',
        from_warehouse_id: currentWarehouse,
        transfer_status: (v as { stock_status?: string }).stock_status === 'พร้อมขาย' ? currentStatus : (v as { stock_status?: string }).stock_status,
      } as unknown as TransferVehicle;
    })
    .filter((v) => !fromBranchId || inBranchWarehouse(v.from_warehouse_id));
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
