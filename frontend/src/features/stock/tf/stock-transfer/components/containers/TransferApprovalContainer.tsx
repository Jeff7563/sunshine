import React, { useState, useMemo } from 'react';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { Alert } from '@/utils/sweetalert';
import type { SalesDashboardFilters } from '@/regionAPI/sl/pageHooks/sales-dashboard/types';
import { useStStockTransfer } from '@/regionAPI/st/st_stock_transfer/hook';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';
import type { TransferApprovalItem } from '@/regionAPI/st/pageHooks/tf_stock-transfer/types';
import TransferApprovalView from '../dashboard/TransferApprovalView';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm = {
  id: 0,
  approval_no: '', transfer_date: '', receive_date: '', transfer_no: '',
  from_branch_id: 0, to_branch_id: 0, to_warehouse_id: 0,
  sender_staff_id: '', from_warehouse_id: 0,
  vehicles: [], created_by: '', created_date: today,
} as unknown as TransferApprovalItem;

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch { return dateStr; }
};

export default function TransferApprovalContainer() {
  const auth = useAuth();
  const account = auth?.account;
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'User'
    : 'User';

  const { items: branches } = useSetupBranch();
  const { items: warehouses } = useSetupWarehouse();
  const { items: savedItems, updateItem, approveItem } = useStStockTransfer();
  const [formData, setFormData] = useState<any>({ ...emptyForm });
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [voidModalOpen, setVoidModalOpen] = useState(false);
  const [vehicleFilters, setVehicleFilters] = useState<Partial<SalesDashboardFilters>>({});
  const [visibleColumnKeys, setVisibleColumnKeys] = useState<string[]>(['row_number', 'brand', 'model_desc', 'type_code', 'engine_size', 'chassis_no', 'engine_no']);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [itemToApprove, setItemToApprove] = useState<{ item: any; vehicles: any[] }>({ item: null, vehicles: [] });

  const pendingApprovals = savedItems.filter(i => i.status === 'pending');
  const historyApprovals = savedItems.filter(i => i.status !== 'pending');
  const approvedToday = historyApprovals.filter(i => i.status === 'approved' && i.created_date === today).length;
  const rejectedToday = historyApprovals.filter(i => i.status === 'cancelled' && i.created_date === today).length;

  const tableData = useMemo(() => {
    const base = statusFilter === 'all'
      ? [...pendingApprovals, ...historyApprovals]
      : statusFilter === 'pending'
        ? pendingApprovals
        : historyApprovals.filter(i => statusFilter === 'approved' ? i.status === 'approved' : i.status === 'cancelled');

    return base.filter(i => {
      const matchSearch = i.transfer_no.toLowerCase().includes(searchTerm.toLowerCase());
      const matchDateFrom = dateFrom ? i.transfer_date >= dateFrom : true;
      const matchDateTo = dateTo ? i.transfer_date <= dateTo : true;
      return matchSearch && matchDateFrom && matchDateTo;
    });
  }, [pendingApprovals, historyApprovals, statusFilter, searchTerm, dateFrom, dateTo]);

  const filteredVehicles = useMemo(() => {
    let result = vehicles;
    if (vehicleFilters.searchTerm) {
      const term = vehicleFilters.searchTerm.toLowerCase();
      result = result.filter(v =>
        v.brand?.toLowerCase().includes(term) ||
        v.model_desc?.toLowerCase().includes(term) ||
        v.chassis_no?.toLowerCase().includes(term) ||
        v.engine_no?.toLowerCase().includes(term),
      );
    }
    if (vehicleFilters.numericFilters) {
      Object.entries(vehicleFilters.numericFilters).forEach(([key, filter]) => {
        result = result.filter(v => {
          let val = 0;
          if (key === 'cc') val = v.engine_size ? Number(v.engine_size) : 0;
          else if (key === 'year') val = v.manufacture_year ? Number(v.manufacture_year) : 0;

          if (filter.operator === 'gt') return val > filter.value;
          if (filter.operator === 'lt') return val < filter.value;
          if (filter.operator === 'eq') return val === filter.value;
          return true;
        });
      });
    }
    return result;
  }, [vehicles, vehicleFilters]);

  const handleSelect = (item: any) => {
    setFormData(item);
    setVehicles(item.vehicles || []);
    setDetailsModalOpen(true);
  };

  const executeApprove = (itemToApproveObj: any, itemVehicles: any[]) => {
    setItemToApprove({ item: itemToApproveObj, vehicles: itemVehicles });
    setTimeout(() => {
      document.getElementById('notifysave-submit-btn-approve')?.click();
    }, 100);
  };

  const performActualApprove = () => {
    const { item, vehicles: itemVehicles } = itemToApprove;
    if (!item) return;
    const autoApprovedVehicles = itemVehicles.map(v => ({ ...v, approved_status: 'Approved' }));
    approveItem(item.id, userName, autoApprovedVehicles);
    Alert.success('อนุมัติสำเร็จ');
    setDetailsModalOpen(false);
  };

  const handleBeforeApproveSubmit = () => {
    const { item, vehicles: itemVehicles } = itemToApprove;
    if (!item) return false;

    const fromBranchName = branches.find(b => b.id === item.from_branch_id || (b as { branch_id?: number }).branch_id === item.from_branch_id)?.branch_name || '-';
    const toBranchName = branches.find(b => b.id === item.to_branch_id || (b as { branch_id?: number }).branch_id === item.to_branch_id)?.branch_name || '-';
    const fromWarehouseName = warehouses.find(w => w.id === item.from_warehouse_id)?.warehouse_name || '-';
    const toWarehouseName = warehouses.find(w => w.id === item.to_warehouse_id)?.warehouse_name || '-';

    return {
      'เลขที่ใบโอนย้าย': item.transfer_no || '-',
      'วันที่โอนย้าย': item.transfer_date || '-',
      'ต้นทาง (สาขา / คลัง)': `${fromBranchName} / ${fromWarehouseName}`,
      'ปลายทาง (สาขา / คลัง)': `${toBranchName} / ${toWarehouseName}`,
      'ผู้ทำรายการ': item.sender_staff_id || item.created_by || '-',
      vehicleList: itemVehicles.map(v => ({
        ...v,
        remark: '✅ อนุมัติโอนย้าย',
      })),
    };
  };

  const handleReject = (itemToReject?: any) => {
    if (itemToReject && itemToReject.id) {
      setFormData(itemToReject);
    }
    setVoidModalOpen(true);
  };

  return (
    <TransferApprovalView
      branches={branches}
      warehouses={warehouses}
      savedItems={savedItems}
      pendingApprovals={pendingApprovals}
      historyApprovals={historyApprovals}
      tableData={tableData}
      approvedToday={approvedToday}
      rejectedToday={rejectedToday}
      searchTerm={searchTerm}
      statusFilter={statusFilter}
      dateFrom={dateFrom}
      dateTo={dateTo}
      formData={formData}
      vehicles={vehicles}
      filteredVehicles={filteredVehicles}
      vehicleFilters={vehicleFilters}
      visibleColumnKeys={visibleColumnKeys}
      detailsModalOpen={detailsModalOpen}
      voidModalOpen={voidModalOpen}
      userName={userName}
      formatMetaDate={formatMetaDate}
      onRefresh={() => window.location.reload()}
      onSearchChange={(c) => {
        if (c.searchTerm !== undefined) setSearchTerm(c.searchTerm);
        if (c.status !== undefined) setStatusFilter(c.status);
        if (c.dateFrom !== undefined) setDateFrom(c.dateFrom);
        if (c.dateTo !== undefined) setDateTo(c.dateTo);
      }}
      onResetFilters={() => { setSearchTerm(''); setStatusFilter('all'); setDateFrom(''); setDateTo(''); }}
      onStatusFilterChange={setStatusFilter}
      onViewDetails={handleSelect}
      onDirectApprove={(item) => executeApprove(item, item.vehicles || [])}
      onReject={handleReject}
      onApprove={() => executeApprove(formData, vehicles)}
      onCloseDetails={() => setDetailsModalOpen(false)}
      onVehicleFilterChange={(newFilters) => setVehicleFilters(prev => ({ ...prev, ...newFilters }))}
      onVehicleFilterReset={() => setVehicleFilters({})}
      onVisibleColumnKeysChange={setVisibleColumnKeys}
      onVoidClose={() => setVoidModalOpen(false)}
      onVoidConfirm={(reason) => {
        updateItem(formData.id, { status: 'cancelled', remark: reason, approver_id: userName, approved_date: new Date().toISOString() });
        Alert.info('ปฏิเสธ/ตีกลับแก้ไขรายการแล้ว');
        setDetailsModalOpen(false);
        setVoidModalOpen(false);
      }}
      onBeforeApproveSubmit={handleBeforeApproveSubmit}
      onPerformApprove={performActualApprove}
    />
  );
}
