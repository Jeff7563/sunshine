import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStStockCost } from '@/regionAPI/st/st_stock_cost';
import type { StockCostItem } from '@/regionAPI/st/st_stock_cost/types';
import type { SalesDashboardFilters } from '@/features/sales/sales-dashboard/types';
import type { DateFilterValue } from '@/components/data-display';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { Alert } from '@/utils/sweetalert';
import { filterCostItems } from '../../lib/costFilters';
import CostHistoryView from '../dashboard/CostHistoryView';

export default function CostHistoryContainer() {
  const navigate = useNavigate();
  const { items, requestCancel, fetchItems } = useStStockCost();
  const { items: branches } = useSetupBranch();
  const { account } = useAuth();

  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'pending' | 'cancelled'>('all');
  const [branchFilter, setBranchFilter] = useState('all');
  const [dateFilterVal, setDateFilterVal] = useState<DateFilterValue>({ mode: 'all', from: '', to: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [voidModalOpen, setVoidModalOpen] = useState(false);
  const [itemToVoid, setItemToVoid] = useState<StockCostItem | null>(null);

  useEffect(() => {
    fetchItems(statusFilter === 'all' ? undefined : statusFilter);
  }, [fetchItems, statusFilter]);

  const filteredItems = useMemo(
    () => filterCostItems(items, searchTerm, statusFilter, dateFilterVal, branchFilter, branches),
    [items, searchTerm, statusFilter, dateFilterVal, branchFilter, branches],
  );

  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const totalVehiclesCount = items.reduce((sum, item) => sum + (item.vehicles?.length || 0), 0);
  const totalCostAmount = items.reduce(
    (sum, item) => sum + (item.status === 'recorded' ? (Number(item.total_amount_inc_tax) || 0) : 0),
    0,
  );

  const handleEdit = (row: StockCostItem) => {
    navigate('/stock/cost', { state: { editItem: row } });
  };

  const handleCancelClick = (e: React.MouseEvent, item: StockCostItem) => {
    e.stopPropagation();

    if (item.status === 'cancelled') {
      Alert.confirm('ลบรายการถาวร?', 'คุณต้องการลบรายการที่ยกเลิกแล้วออกจากระบบ?').then((r) => {
        if (r.isConfirmed) {
          Alert.info('ลบข้อมูล', 'ไม่สามารถลบรายการประวัติถาวรจากหน้านี้ได้');
        }
      });
      return;
    }

    setItemToVoid(item);
    setVoidModalOpen(true);
  };

  const filters: SalesDashboardFilters = {
    searchTerm,
    dateFrom: dateFilterVal.from || '',
    dateTo: dateFilterVal.to || '',
    branch: branchFilter,
    documentType: 'all',
    vehicleType: 'all',
    vehicleCondition: 'all',
    source: 'all',
    status: statusFilter as SalesDashboardFilters['status'],
    openForSale: 'all',
  };

  const handleFilterChange = (changes: Partial<SalesDashboardFilters>) => {
    if (changes.searchTerm !== undefined) setSearchTerm(changes.searchTerm);
    if (changes.status !== undefined) setStatusFilter(changes.status as typeof statusFilter);
    if (changes.branch !== undefined) setBranchFilter(changes.branch);
    if (changes.dateFrom !== undefined || changes.dateTo !== undefined) {
      setDateFilterVal({
        ...dateFilterVal,
        from: changes.dateFrom !== undefined ? changes.dateFrom : dateFilterVal.from,
        to: changes.dateTo !== undefined ? changes.dateTo : dateFilterVal.to,
        mode: 'custom',
      });
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setBranchFilter('all');
    setDateFilterVal({ from: '', to: '', mode: 'all' });
  };

  return (
    <CostHistoryView
      items={items}
      filteredItems={filteredItems}
      paginatedItems={paginatedItems}
      totalVehiclesCount={totalVehiclesCount}
      totalCostAmount={totalCostAmount}
      searchTerm={searchTerm}
      statusFilter={statusFilter}
      dateFilterVal={dateFilterVal}
      filters={filters}
      currentPage={currentPage}
      pageSize={pageSize}
      voidModalOpen={voidModalOpen}
      itemToVoid={itemToVoid}
      userName={userName}
      onStatusFilterChange={setStatusFilter}
      onFilterChange={handleFilterChange}
      onResetFilters={handleResetFilters}
      onPageChange={setCurrentPage}
      onPageSizeChange={setPageSize}
      onRowClick={handleEdit}
      onEdit={handleEdit}
      onCancelClick={handleCancelClick}
      onVoidClose={() => setVoidModalOpen(false)}
      onVoidConfirm={(reason) => {
        if (itemToVoid) {
          requestCancel(itemToVoid.id, reason);
          setVoidModalOpen(false);
          Alert.success('ยกเลิกรายการสำเร็จ');
        }
      }}
    />
  );
}
