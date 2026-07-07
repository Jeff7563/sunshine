import type { StockDashboardCase, StockDashboardFilters } from '../types';
import type { StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';
import type { StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';
import type { StockRepairItem } from '@/regionAPI/st/st_stock_repair/types';

export function buildDashboardCases(
  receives: StockReceiveItem[],
  transfers: StockTransferItem[],
  repairs: StockRepairItem[],
): StockDashboardCase[] {
  const unified: StockDashboardCase[] = [];

  receives.forEach((r) => {
    r.vehicles.forEach((v) => {
      unified.push({
        id: `REC-${v.id}`,
        documentNo: r.receive_id,
        documentType: 'รับเข้าสต็อก',
        date: r.receive_date,
        branch: r.branch_name,
        chassisNo: v.chassis_no,
        licensePlate: v.license_plate,
        status: r.status === 'received' ? 'completed' : (r.status as StockDashboardCase['status']),
        vehicleType: r.condition === 'มือสอง' ? 'used' : 'new',
        vehicleCondition: r.condition === 'รถใหม่' ? 'new' : 'old',
        destinationWarehouse: r.warehouse_name,
      });
    });
  });

  transfers.forEach((t) => {
    t.vehicles.forEach((v) => {
      unified.push({
        id: `TRF-${v.id}`,
        documentNo: t.transfer_no,
        documentType: 'โอนย้ายสต็อก',
        date: t.transfer_date,
        branch: t.from_branch_name || '-',
        chassisNo: v.chassis_no,
        licensePlate: (v as { license_plate?: string }).license_plate,
        status: t.status === 'completed' ? 'completed' : 'in_progress',
        vehicleType: v.condition === 'มือสอง' ? 'used' : 'new',
        vehicleCondition: v.condition === 'รถใหม่' ? 'new' : 'old',
        sourceWarehouse: t.from_warehouse_name,
        destinationWarehouse: t.to_warehouse_name,
      });
    });
  });

  repairs.forEach((rp) => {
    unified.push({
      id: `REP-${rp.id}`,
      documentNo: rp.job_no,
      documentType: 'แจ้งซ่อม/ต้นทุน',
      date: rp.record_date,
      branch: rp.branch_id.toString(),
      chassisNo: rp.chassis_no,
      licensePlate: rp.license_plate,
      status: rp.current_status === 'completed' ? 'completed' : 'pending',
      vehicleType: rp.condition === 'มือสอง' ? 'used' : 'new',
      vehicleCondition: rp.condition === 'รถใหม่' ? 'new' : 'old',
    });
  });

  return unified.sort((a, b) => b.date.localeCompare(a.date));
}

export function filterDashboardCases(
  cases: StockDashboardCase[],
  filters: StockDashboardFilters,
): StockDashboardCase[] {
  return cases.filter((c) => {
    if (filters.searchTerm) {
      const q = filters.searchTerm.toLowerCase();
      const docNo = c.documentNo.toLowerCase();
      const chassis = c.chassisNo.toLowerCase();
      const license = c.licensePlate?.toLowerCase() || '';
      if (!docNo.includes(q) && !chassis.includes(q) && !license.includes(q)) return false;
    }
    if (filters.branches.length > 0 && !filters.branches.includes(c.branch)) return false;
    if (filters.documentTypes.length > 0 && !filters.documentTypes.includes(c.documentType)) return false;
    if (filters.statuses.length > 0 && !filters.statuses.includes(c.status)) return false;
    if (filters.vehicleTypes.length > 0 && !filters.vehicleTypes.includes(c.vehicleType)) return false;
    if (filters.vehicleConditions.length > 0 && !filters.vehicleConditions.includes(c.vehicleCondition)) return false;
    if (filters.dateFrom && c.date < filters.dateFrom) return false;
    if (filters.dateTo && c.date > filters.dateTo) return false;
    return true;
  });
}

export function collectStockDashboardBranchOptions(cases: StockDashboardCase[]): string[] {
  const branches = new Set<string>();
  cases.forEach((c) => {
    if (c.branch) branches.add(c.branch);
  });
  return Array.from(branches).sort((a, b) => a.localeCompare(b, 'th'));
}
