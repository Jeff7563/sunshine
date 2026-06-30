import type { StockCostItem } from '@/regionAPI/st/st_stock_cost/types';
import type { DateFilterValue } from '@/components/data-display';

type BranchRef = { branch_name?: string; branch_id?: number; id?: number };

export function filterCostItems(
  items: StockCostItem[],
  searchTerm: string,
  statusFilter: 'all' | 'recorded' | 'pending' | 'cancelled',
  dateFilterVal: DateFilterValue,
  branchFilter: string,
  branches: BranchRef[],
): StockCostItem[] {
  const sTerm = searchTerm.toLowerCase();

  return items.filter((item) => {
    const matchesSearch =
      item.cost_code.toLowerCase().includes(sTerm) ||
      item.receive_ref_no.toLowerCase().includes(sTerm) ||
      item.creditor_name.toLowerCase().includes(sTerm) ||
      (item.tax_invoice_no || '').toLowerCase().includes(sTerm) ||
      (item.delivery_no || '').toLowerCase().includes(sTerm) ||
      (item.vehicles?.some((v) => v.chassis_no.toLowerCase().includes(sTerm)) ?? false);

    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

    let matchesDate = true;
    if (item.record_date) {
      const rDate = item.record_date.split('T')[0] ?? '';
      if (dateFilterVal.from) {
        matchesDate = matchesDate && rDate >= dateFilterVal.from;
      }
      if (dateFilterVal.to) {
        matchesDate = matchesDate && rDate <= dateFilterVal.to;
      }
    }

    let matchesBranch = true;
    if (branchFilter !== 'all') {
      const selectedBranchObj = branches.find((b) => b.branch_name === branchFilter);
      if (selectedBranchObj) {
        matchesBranch = item.branch_id === selectedBranchObj.branch_id;
      }
    }

    return matchesSearch && matchesStatus && matchesDate && matchesBranch;
  });
}
