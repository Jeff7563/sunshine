import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '@/components';
import { useStStockReceive } from '@/regionAPI/st/st_stock_receive';
import type { StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { createAuditEntry } from '@/utils/audit/auditLogger';
import { Alert } from '@/utils/alerts/sweetalert';
import { useGlobalPresence } from '@/regionAPI/presence/queries';
import { useStockBranchScope } from '@/regionAPI/shared/useStockBranchScope';
import { useLocalStorageState, useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';
import { filterReceiveHistoryRows } from '@/regionAPI/st/st_stock_receive/utils/receiveFilters';
import {
  flattenReceiveToRows,
  buildReceiveFilterOptions,
  computeReceiveStats,
  sortReceiveHistoryRows,
  defaultReceiveHistoryFilters,
  type ReceiveHistoryFilters,
} from '@/regionAPI/st/st_stock_receive/utils/receiveHistoryUtils';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/queries';
import { usePdVehicleSource } from '@/regionAPI/pd/pd_product_vehicle_source/queries';
import { usePdProductTypeVehicle } from '@/regionAPI/pd/pd_product_type_vehicle/queries';
import ReceiveHistoryView from '../dashboard/ReceiveHistoryView';
import ReceiveViewModal from '../modals/ReceiveViewModal';

const getBadgeStatus = (status: string) => {
  if (status === 'received') return 'completed';
  if (status === 'pending') return 'pending';
  return 'cancelled';
};

export default function ReceiveHistoryContainer() {
  const navigate = useNavigate();
  const { items, deleteItem, requestCancel, fetchItems } = useStStockReceive();
  const { account } = useAuth();
  const { filterByBranch } = useStockBranchScope();
  const { data: brands = [] } = usePdProductBrand();
  const { data: vehicleSources = [] } = usePdVehicleSource();
  const { data: productTypes = [] } = usePdProductTypeVehicle();

  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'ไม่ระบุ'
    : 'ไม่ระบุ';

  const rememberPreferences = useRememberPreference('stock.receive.history.remember');

  const [filters, setFilters, resetFilters] = useLocalStorageState<ReceiveHistoryFilters>(
    'stock.receive.history.filters',
    defaultReceiveHistoryFilters(),
    { enabled: rememberPreferences.enabled },
  );
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [voidModalOpen, setVoidModalOpen] = useState(false);
  const [itemToVoid, setItemToVoid] = useState<StockReceiveItem | null>(null);
  const [viewItem, setViewItem] = useState<StockReceiveItem | null>(null);

  const globalActive = useGlobalPresence();

  const scopedItems = useMemo(() => filterByBranch(items), [items, filterByBranch]);

  const allRows = useMemo(() => flattenReceiveToRows(scopedItems), [scopedItems]);

  const filterOptions = useMemo(
    () => buildReceiveFilterOptions(scopedItems, { brands, vehicleSources, productTypes }),
    [scopedItems, brands, vehicleSources, productTypes],
  );

  const filteredRows = useMemo(
    () => filterReceiveHistoryRows(allRows, filters),
    [allRows, filters],
  );

  const stats = useMemo(
    () => computeReceiveStats(scopedItems, filteredRows),
    [scopedItems, filteredRows],
  );

  const sortedRows = useMemo(() => {
    if (!sortKey) return filteredRows;
    return sortReceiveHistoryRows(filteredRows, sortKey, sortDirection);
  }, [filteredRows, sortKey, sortDirection]);

  useEffect(() => {
    fetchItems('all');
  }, [fetchItems]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sortKey, sortDirection]);

  const paginatedRows = sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSortChange = (key: string) => {
    if (sortKey === key) {
      if (sortDirection === 'asc') setSortDirection('desc');
      else {
        setSortKey(null);
        setSortDirection('asc');
      }
      return;
    }
    setSortKey(key);
    setSortDirection('asc');
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete('คุณต้องการลบใบรับรถนี้หรือไม่?');
    if (result.isConfirmed) deleteItem(id);
  };

  const handleCancelRequest = (id: number, reason: string) => {
    const item = scopedItems.find((i) => i.id === id);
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

  const handleEdit = (item: StockReceiveItem) => {
    navigate('/stock/receive', { state: { editItem: item } });
  };

  const handleView = (item: StockReceiveItem) => {
    const fullItem = scopedItems.find((i) => i.id === item.id) || item;
    setViewItem(fullItem);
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

  const updateFilters = (changes: Partial<ReceiveHistoryFilters>) => {
    setFilters((prev) => ({ ...prev, ...changes }));
  };

  const handleResetFilters = () => {
    resetFilters();
    setSortKey(null);
    setSortDirection('asc');
  };

  return (
    <>
      <ReceiveHistoryView
      stats={stats}
      filteredRows={sortedRows}
      paginatedRows={paginatedRows}
      filters={filters}
      filterOptions={filterOptions}
      sortKey={sortKey}
      sortDirection={sortDirection}
      onSortChange={handleSortChange}
      currentPage={currentPage}
      pageSize={pageSize}
      voidModalOpen={voidModalOpen}
      itemToVoid={itemToVoid}
      rememberPreferences={rememberPreferences}
      userName={userName}
      statusBadge={statusBadge}
      onRefresh={() => fetchItems('all')}
      onFilterChange={updateFilters}
      onResetFilters={handleResetFilters}
      onPageChange={setCurrentPage}
      onPageSizeChange={setPageSize}
      onRowClick={(row) => handleView(row.receiveItem)}
      onView={handleView}
      onCancelClick={handleCancelClick}
      onVoidClose={() => setVoidModalOpen(false)}
      onVoidConfirm={(reason) => {
        if (itemToVoid) {
          handleCancelRequest(itemToVoid.id, reason);
          setVoidModalOpen(false);
        }
      }}
    />

      <ReceiveViewModal
        open={!!viewItem}
        item={viewItem}
        onClose={() => setViewItem(null)}
        onEdit={handleEdit}
      />
    </>
  );
}

