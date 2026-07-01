import { useState, useMemo, useEffect } from 'react';
import { useStStockTransfer } from '@/regionAPI/st/st_stock_transfer/hook';
import type { SalesDashboardFilters } from '@/regionAPI/sl/pageHooks/sales-dashboard/types';
import {
  computeTransferHistorySummary,
  filterTransferHistoryItems,
} from '../../lib/transferHistoryFilters';
import TransferHistoryView from '../dashboard/TransferHistoryView';

export default function TransferHistoryContainer() {
  const { items, fetchItems } = useStStockTransfer();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilterVal, setDateFilterVal] = useState<{ from: string | null; to: string | null }>({ from: null, to: null });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    fetchItems(statusFilter === 'all' ? undefined : statusFilter as 'pending' | 'approved' | 'completed' | 'cancelled');
  }, [fetchItems, statusFilter]);

  const summary = useMemo(() => computeTransferHistorySummary(items), [items]);

  const filteredItems = useMemo(
    () => filterTransferHistoryItems(items, searchTerm, statusFilter, dateFilterVal),
    [items, searchTerm, statusFilter, dateFilterVal],
  );

  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const filters: SalesDashboardFilters = {
    searchTerm,
    dateFrom: dateFilterVal.from || '',
    dateTo: dateFilterVal.to || '',
    branch: 'all',
    documentType: 'all',
    vehicleType: 'all',
    vehicleCondition: 'all',
    source: 'all',
    status: statusFilter as SalesDashboardFilters['status'],
    openForSale: 'all',
  };

  const handleFilterChange = (changes: Partial<SalesDashboardFilters>) => {
    if (changes.searchTerm !== undefined) setSearchTerm(changes.searchTerm);
    if (changes.status !== undefined) setStatusFilter(changes.status);
    if (changes.dateFrom !== undefined || changes.dateTo !== undefined) {
      setDateFilterVal({
        from: changes.dateFrom !== undefined ? changes.dateFrom : dateFilterVal.from,
        to: changes.dateTo !== undefined ? changes.dateTo : dateFilterVal.to,
      });
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setDateFilterVal({ from: null, to: null });
  };

  return (
    <TransferHistoryView
      items={items}
      summary={summary}
      filteredItems={filteredItems}
      paginatedItems={paginatedItems}
      filters={filters}
      statusFilter={statusFilter}
      currentPage={currentPage}
      pageSize={pageSize}
      onRefresh={() => fetchItems()}
      onStatusFilterChange={setStatusFilter}
      onFilterChange={handleFilterChange}
      onResetFilters={handleResetFilters}
      onPageChange={setCurrentPage}
      onPageSizeChange={setPageSize}
    />
  );
}
