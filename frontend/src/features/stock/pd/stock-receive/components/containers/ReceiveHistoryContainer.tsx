import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '@/components';
import { useStStockReceive } from '@/regionAPI/st/st_stock_receive';
import type { StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';
import type { SalesDashboardFilters } from '@/features/sales/sales-dashboard/types';
import type { DateFilterValue } from '@/components/data-display';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { createAuditEntry } from '@/features/stock/utils/auditLogger';
import { Alert } from '@/utils/sweetalert';
import { useGlobalPresence } from '@/regionAPI/presence/hook';
import { filterReceiveItems } from '../../lib/receiveFilters';
import ReceiveHistoryView from '../dashboard/ReceiveHistoryView';

const getBadgeStatus = (status: string) => {
  if (status === 'received') return 'completed';
  if (status === 'pending') return 'pending';
  return 'cancelled';
};

export default function ReceiveHistoryContainer() {
  const navigate = useNavigate();
  const { items, deleteItem, requestCancel, fetchItems } = useStStockReceive();
  const { account } = useAuth();

  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'ไม่ระบุ'
    : 'ไม่ระบุ';

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'received' | 'pending' | 'cancelled'>('all');
  const [dateFilterVal, setDateFilterVal] = useState<DateFilterValue>({ mode: 'range', from: '', to: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [voidModalOpen, setVoidModalOpen] = useState(false);
  const [itemToVoid, setItemToVoid] = useState<StockReceiveItem | null>(null);

  const globalActive = useGlobalPresence();

  const filteredItems = useMemo(
    () => filterReceiveItems(items, searchTerm, statusFilter, dateFilterVal),
    [items, searchTerm, statusFilter, dateFilterVal],
  );

  useEffect(() => {
    fetchItems(statusFilter);
  }, [fetchItems, statusFilter]);

  const totalVehicles = items.reduce((sum, item) => sum + (item.vehicles?.length || 0), 0);
  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณต้องการลบใบรับรถนี้หรือไม่?');
    if (result.isConfirmed) deleteItem(id);
  };

  const handleCancelRequest = (id: number, reason: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    const hasSoldVehicle = item.vehicles.some((v) => !!v.contract_no);
    if (hasSoldVehicle) {
      Alert.error(
        'ไม่สามารถยกเลิกได้',
        'ใบรับรถนี้มีรถบางคันที่เปิดขายไปแล้ว จึงไม่อนุญาตให้ยกเลิกเอกสารได้',
      );
      return;
    }

    const auditLog = createAuditEntry({
      action_type: 'CANCEL',
      module_name: 'stock-receive',
      ref_no: item.receive_id || String(id),
      performed_by: userName,
      reason,
    });
    console.log('[CANCEL AUDIT LOG]:', auditLog);

    requestCancel(id, reason);
  };

  const statusBadge = (item: StockReceiveItem) => {
    const activeUsersOnItem = globalActive[item.receive_id] || [];
    const editingUser = activeUsersOnItem.find((u) => u.status === 'editing');

    if (editingUser) {
      return <StatusBadge status="pending" label={`กำลังแก้ไขโดย [${editingUser.name}]`} />;
    }

    const label =
      item.status === 'pending'
        ? 'รอดำเนินการ'
        : item.status === 'received'
          ? 'รับเข้าสต็อกแล้ว'
          : item.status === 'cancelled'
            ? 'ยกเลิก'
            : item.status;
    return <StatusBadge status={getBadgeStatus(item.status)} label={label} />;
  };

  const handleEdit = (row: StockReceiveItem) => {
    navigate('/stock/receive', { state: { editItem: row } });
  };

  const handleCancelClick = (e: React.MouseEvent, item: StockReceiveItem) => {
    e.stopPropagation();

    if (item.status === 'cancelled') {
      Alert.confirm('ลบรายการถาวร?', 'คุณต้องการลบรายการที่ยกเลิกแล้วออกจากระบบ?').then((r) => {
        if (r.isConfirmed) handleDelete(item.id);
      });
      return;
    }

    const hasSoldVehicle = (item.vehicles || []).some((v) => !!v.contract_no);
    if (hasSoldVehicle) {
      Alert.error(
        'ไม่สามารถยกเลิกได้',
        'ใบรับรถนี้มีรถบางคันที่ถูกเปิดสัญญาขายไปแล้ว จึงไม่สามารถยกเลิกได้',
      );
      return;
    }

    setItemToVoid(item);
    setVoidModalOpen(true);
  };

  const filters: SalesDashboardFilters = {
    searchTerm,
    dateFrom: dateFilterVal.from || '',
    dateTo: dateFilterVal.to || '',
    branch: 'all',
    documentType: 'all',
    vehicleType: 'all',
    vehicleCondition: 'all',
    source: 'all',
    status: statusFilter as any,
    openForSale: 'all',
  };

  const handleFilterChange = (changes: Partial<SalesDashboardFilters>) => {
    if (changes.searchTerm !== undefined) setSearchTerm(changes.searchTerm);
    if (changes.status !== undefined) setStatusFilter(changes.status as any);
    if (changes.dateFrom !== undefined || changes.dateTo !== undefined) {
      setDateFilterVal({
        ...dateFilterVal,
        from: changes.dateFrom !== undefined ? changes.dateFrom : dateFilterVal.from,
        to: changes.dateTo !== undefined ? changes.dateTo : dateFilterVal.to,
        mode: 'range',
      });
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setDateFilterVal({ from: undefined, to: undefined, mode: 'all' });
  };

  return (
    <ReceiveHistoryView
      items={items}
      filteredItems={filteredItems}
      paginatedItems={paginatedItems}
      totalVehicles={totalVehicles}
      searchTerm={searchTerm}
      statusFilter={statusFilter}
      dateFilterVal={dateFilterVal}
      filters={filters}
      currentPage={currentPage}
      pageSize={pageSize}
      voidModalOpen={voidModalOpen}
      itemToVoid={itemToVoid}
      userName={userName}
      statusBadge={statusBadge}
      onRefresh={() => fetchItems(statusFilter)}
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
          handleCancelRequest(itemToVoid.id, reason);
          setVoidModalOpen(false);
        }
      }}
    />
  );
}
