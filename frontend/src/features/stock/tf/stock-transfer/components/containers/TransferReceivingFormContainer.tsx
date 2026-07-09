import { usePresence } from '@/regionAPI/presence/hook';
import { InquiryButton, ScrollToTop, StepFormLayout, StatusBadge } from '@/components';
import { StockStickyFormHeader, STOCK_TOOLS_CATALOG } from '@/features/stock/components';
import { RecordCreatorInfo } from '@/features/stock/components';
import { useState, useMemo, useEffect } from 'react';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { TbPackageImport, TbArrowsLeftRight, TbRefresh, TbTruckDelivery } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/alerts/sweetalert';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/hook';
import { useTransferForm } from '../../lib/transferFormState';
import { useStStockTransfer } from '@/regionAPI/st/st_stock_transfer/hook';
import type { TransferReceivingFormData, TransferReceivingVehicle, StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';
import ReceivingHeaderForm from '../form/ReceivingHeaderForm';
import TransferReceivingLookupModal, { type TransferReceivingLookupItem } from '../form/TransferReceivingLookupModal';
import { BodyText } from '@/components/data-display/Typography';
import { useLocalStorageState } from '@/regionAPI/shared/useLocalStorageState';
import { useStockBranchScope } from '@/regionAPI/shared/useStockBranchScope';
import { getStockLoginUserDisplay } from '@/regionAPI/st/st_excel_utils/utils/loginUser';
import { formatDate } from '@/utils/core/format';
import {
  StockFilterPanel,
  StockColumnPicker,
  StockHistoryTable,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferReceivingFormData = {
  transfer_date: '', transfer_no: '', receive_date: today,
  dispatch_branch_id: 0, receiving_branch_id: 0, to_warehouse_id: 0,
  sender_staff_id: '', receiver_staff_id: '', approver_id: '',
  created_by: '', created_date: '',
};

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

type TransferReceivingVehicleRow = TransferReceivingVehicle & {
  transfer_no: string;
  transfer_date: string;
  from_branch_name?: string;
  from_warehouse_name?: string;
  to_branch_name?: string;
  to_warehouse_name?: string;
};

const ALL_COLUMN_KEYS = [
  'transfer_no',
  'transfer_date',
  'chassis_no',
  'brand',
  'model_desc',
  'color',
  'condition',
  'from_route',
  'to_route',
  'transfer_status',
  'engine_size',
  'engine_no',
  'aging_days',
];

const DEFAULT_VISIBLE_KEYS = [
  'transfer_no',
  'transfer_date',
  'chassis_no',
  'brand',
  'model_desc',
  'color',
  'from_route',
  'to_route',
  'transfer_status',
];

const matchesBranchId = (value: number | undefined, branchId: number | null | undefined) =>
  Number(value || 0) === Number(branchId || 0);

const resolveBranchName = (
  branches: Array<{ id?: number; branch_id?: number; branch_name?: string }>,
  branchId?: number,
  fallback?: string,
) =>
  branches.find((branch) => matchesBranchId(branch.id ?? branch.branch_id, branchId))?.branch_name ||
  fallback ||
  '-';

const resolveWarehouseName = (
  warehouses: Array<{ id?: number; warehouse_name?: string }>,
  warehouseId?: number,
  fallback?: string,
) =>
  warehouses.find((warehouse) => Number(warehouse.id || 0) === Number(warehouseId || 0))?.warehouse_name ||
  fallback ||
  '-';

const mapTransferVehicles = (item: TransferReceivingLookupItem): TransferReceivingVehicleRow[] =>
  item.vehicles.filter(v => v.approved_status !== 'Rejected').map(v => ({
    id: v.id,
    transfer_no: item.transfer_no,
    transfer_date: item.transfer_date,
    chassis_no: v.chassis_no,
    brand: v.brand,
    model_name: v.model_name || v.model || v.model_desc || '-',
    model_desc: v.model || v.model_desc || '-',
    color: v.color,
    engine_size: v.engine_size?.toString() || (v as { cc?: number }).cc?.toString() || '',
    type_code: v.type_code || (v as { type?: string }).type || '',
    engine_no: v.engine_no ?? '',
    condition: v.condition || 'รถใหม่',
    aging_days: v.aging_days || 0,
    transfer_status: v.transfer_status || 'Pending',
    from_branch_name: item.from_branch_name,
    from_warehouse_name: item.from_warehouse_name,
    to_branch_name: item.to_branch_name,
    to_warehouse_name: item.to_warehouse_name,
  }));

const TransferReceivingFormContainer = () => {
  const navigate = useNavigate();
  const { account, isAdmin } = useAuth();
  const { branchId } = useStockBranchScope();
  const canViewAllBranches = isAdmin() || String(account?.role ?? '').toLowerCase() === 'hq';
  const canEditReceiveDate = isAdmin();
  const userName = getStockLoginUserDisplay(account ?? null);
  const { items: branches } = useSetupBranch();
  const { items: warehouses } = useSetupWarehouse();
  const { items: savedItems, receiveItem, fetchItems } = useStStockTransfer();

  const [vehicles, setVehicles] = useState<TransferReceivingVehicleRow[]>([]);
  const [searchTerm, setSearchTerm] = useLocalStorageState('stock.transfer.receiving.searchTerm', '');
  const [dateFrom, setDateFrom] = useLocalStorageState('stock.transfer.receiving.dateFrom', '');
  const [dateTo, setDateTo] = useLocalStorageState('stock.transfer.receiving.dateTo', '');
  const [brandFilters, setBrandFilters] = useLocalStorageState<string[]>('stock.transfer.receiving.brandFilters', []);
  const [conditionFilters, setConditionFilters] = useLocalStorageState<string[]>('stock.transfer.receiving.conditionFilters', []);
  const [statusFilters, setStatusFilters] = useLocalStorageState<string[]>('stock.transfer.receiving.statusFilters', []);
  const [fromBranchFilters, setFromBranchFilters] = useLocalStorageState<string[]>('stock.transfer.receiving.fromBranchFilters', []);
  const [toBranchFilters, setToBranchFilters] = useLocalStorageState<string[]>('stock.transfer.receiving.toBranchFilters', []);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const {
    formData, setFormData, modals, setModal, handleInputChange, resetForm,
  } = useTransferForm<TransferReceivingFormData, Record<string, boolean>>(emptyForm, {
    transferNo: false,
  });

  useEffect(() => {
    setFormData(prev => (
      prev.receiver_staff_id === userName
        ? prev
        : { ...prev, receiver_staff_id: userName }
    ));
  }, [userName, setFormData]);

  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = _presenceAccount
    ? `${_presenceAccount.acc_fname || ''} ${_presenceAccount.acc_lname || ''}`.trim() || _presenceAccount.acc_user || 'User'
    : 'User';

  const _fd = typeof formData !== 'undefined' ? formData : null;
  const _presenceDocId = _fd
    ? (_fd.transfer_no || (_fd as { receive_id?: string }).receive_id || (_fd as { recall_no?: string }).recall_no || (_fd as { id?: string }).id || 'new-document')
    : 'new-document';

  const { users: activeUsers, myId: presenceMyId } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก',
  );

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: Boolean(formData.transfer_no),
    onConfirmLeave: () => {
      resetForm();
      setVehicles([]);
      setSortKey(null);
      setSortDirection('asc');
      setCurrentPage(1);
    },
    backUrl: '/stock/transfer',
  });

  const applyTransferSelection = (item: TransferReceivingLookupItem) => {
    setFormData((prev) => ({
      ...prev,
      transfer_no: item.transfer_no,
      transfer_date: item.transfer_date,
      dispatch_branch_id: item.from_branch_id,
      receiving_branch_id: item.to_branch_id || 0,
      to_warehouse_id: item.to_warehouse_id,
      sender_staff_id: item.transfer_staff_id,
      approver_id: item.approver_id || '',
      remark: item.remark,
    }));
    setVehicles(mapTransferVehicles(item));
    setCurrentPage(1);
  };

  const handleBeforeSubmit = () => {
    if (!formData.transfer_no || !formData.receive_date) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุเลขที่ใบสั่งโยกย้ายและวันที่รับรถ');
      return false;
    }

    const fromBranchName = branches.find(b => b.id === formData.dispatch_branch_id || (b as { branch_id?: number }).branch_id === formData.dispatch_branch_id)?.og_branch_name || '-';
    const toBranchName = branches.find(b => b.id === formData.receiving_branch_id || (b as { branch_id?: number }).branch_id === formData.receiving_branch_id)?.og_branch_name || '-';
    const toWarehouseName = warehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name || '-';

    return {
      'เลขที่ใบโอนย้าย': formData.transfer_no || '-',
      'วันที่โอนย้าย': formData.transfer_date || '-',
      'วันที่รับโอนย้าย': formData.receive_date || '-',
      'ต้นทาง': `${fromBranchName}`,
      'ปลายทาง': `${toBranchName} / ${toWarehouseName}`,
      'พนักงานที่โอน': formData.sender_staff_id || '-',
      'พนักงานที่รับโอน': formData.receiver_staff_id || '-',
      'จำนวนรถที่รับ': `${vehicles.length} คัน`,
      vehicleList: vehicles.map(v => ({
        ...v,
        remark: 'รับเข้าสินค้าจากการโอนย้าย',
      })),
    };
  };

  const handleSubmit = async () => {
    const transferDoc = savedItems.find(i => i.transfer_no === formData.transfer_no);

    if (transferDoc) {
      await receiveItem(transferDoc.id, formData.receiver_staff_id, formData.receive_date);
    }

    Alert.success('บันทึกรับโอนย้ายสำเร็จ');
    navigate('/stock/transfer');
  };

  const inquiryData = useMemo(() => {
    return savedItems.filter(i => {
      if (canViewAllBranches) return true;
      if (!branchId) return false;
      return matchesBranchId(i.to_branch_id, branchId) || matchesBranchId(i.from_branch_id, branchId);
    }).map(item => ({
      ...item,
      from_branch_name: resolveBranchName(branches || [], item.from_branch_id, item.from_branch_name),
      to_branch_name: resolveBranchName(branches || [], item.to_branch_id, item.to_branch_name),
      from_warehouse_name: resolveWarehouseName(warehouses || [], item.from_warehouse_id, item.from_warehouse_name),
      to_warehouse_name: resolveWarehouseName(warehouses || [], item.to_warehouse_id, item.to_warehouse_name),
    }));
  }, [savedItems, branches, warehouses, canViewAllBranches, branchId]);

  const pendingTransferData = useMemo(() => {
    return savedItems.filter(i => {
      if (i.status !== 'approved') return false;
      if (canViewAllBranches) return true;
      if (!branchId) return false;
      return matchesBranchId(i.to_branch_id, branchId);
    }).map(item => ({
      ...item,
      from_branch_name: resolveBranchName(branches || [], item.from_branch_id, item.from_branch_name),
      to_branch_name: resolveBranchName(branches || [], item.to_branch_id, item.to_branch_name),
      from_warehouse_name: resolveWarehouseName(warehouses || [], item.from_warehouse_id, item.from_warehouse_name),
      to_warehouse_name: resolveWarehouseName(warehouses || [], item.to_warehouse_id, item.to_warehouse_name),
      status_label: 'ยังไม่ดำเนินการ',
    }));
  }, [savedItems, branches, warehouses, canViewAllBranches, branchId]);

  const agingBadge = (days: number) => {
    if (days > 180) return <BodyText as="span" className="px-3 py-1 rounded-full text-[10px] font-medium bg-gray-50 text-gray-400 border border-gray-200 uppercase tracking-widest leading-none">DEAD STOCK ({days} วัน)</BodyText>;
    if (days > 90) return <BodyText as="span" className="px-3 py-1 rounded-full text-[10px] font-medium bg-primary-50 text-primary-600 border border-primary-200 uppercase tracking-widest leading-none">{days} วัน</BodyText>;
    return <BodyText as="span" className="px-3 py-1 rounded-full text-[10px] font-medium bg-gray-50 text-gray-500 border border-gray-100 uppercase tracking-widest leading-none">{days} วัน</BodyText>;
  };

  const brandOptions = useMemo(
    () => Array.from(new Set(vehicles.map((item) => item.brand).filter(Boolean))).sort(),
    [vehicles],
  );

  const conditionOptions = useMemo(
    () => Array.from(new Set(vehicles.map((item) => item.condition).filter(Boolean))).sort(),
    [vehicles],
  );

  const statusOptions = useMemo(
    () => Array.from(new Set(
      vehicles.map((item) =>
        item.transfer_status === 'Pending' || item.transfer_status === 'รอโอนย้าย'
          ? 'รอโอนย้าย'
          : 'พร้อมขาย',
      ),
    )).sort(),
    [vehicles],
  );

  const fromBranchOptions = useMemo(
    () => Array.from(new Set(vehicles.map((item) => item.from_branch_name).filter(Boolean) as string[])).sort(),
    [vehicles],
  );

  const toBranchOptions = useMemo(
    () => Array.from(new Set(vehicles.map((item) => item.to_branch_name).filter(Boolean) as string[])).sort(),
    [vehicles],
  );

  const matchesSelected = (selected: string[], value?: string) =>
    selected.length === 0 || selected.includes(value || '');

  const filteredRows = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return vehicles.filter((item) => {
      const statusLabel =
        item.transfer_status === 'Pending' || item.transfer_status === 'รอโอนย้าย'
          ? 'รอโอนย้าย'
          : 'พร้อมขาย';

      const matchesSearch =
        !term ||
        item.transfer_no?.toLowerCase().includes(term) ||
        item.brand?.toLowerCase().includes(term) ||
        item.model_desc?.toLowerCase().includes(term) ||
        item.chassis_no?.toLowerCase().includes(term) ||
        item.engine_no?.toLowerCase().includes(term) ||
        item.from_branch_name?.toLowerCase().includes(term) ||
        item.to_branch_name?.toLowerCase().includes(term) ||
        item.from_warehouse_name?.toLowerCase().includes(term) ||
        item.to_warehouse_name?.toLowerCase().includes(term);

      const matchesDateFrom = !dateFrom || (item.transfer_date || '') >= dateFrom;
      const matchesDateTo = !dateTo || (item.transfer_date || '') <= dateTo;

      return (
        matchesSearch &&
        matchesDateFrom &&
        matchesDateTo &&
        matchesSelected(brandFilters, item.brand) &&
        matchesSelected(conditionFilters, item.condition) &&
        matchesSelected(statusFilters, statusLabel) &&
        matchesSelected(fromBranchFilters, item.from_branch_name) &&
        matchesSelected(toBranchFilters, item.to_branch_name)
      );
    });
  }, [
    vehicles,
    searchTerm,
    dateFrom,
    dateTo,
    brandFilters,
    conditionFilters,
    statusFilters,
    fromBranchFilters,
    toBranchFilters,
  ]);

  const sortedRows = useMemo(() => {
    if (!sortKey) return filteredRows;
    const direction = sortDirection === 'asc' ? 1 : -1;

    return [...filteredRows].sort((a, b) => {
      const getValue = (row: TransferReceivingVehicleRow) => {
        switch (sortKey) {
          case 'from_route':
            return `${row.from_branch_name || ''} ${row.from_warehouse_name || ''}`.trim();
          case 'to_route':
            return `${row.to_branch_name || ''} ${row.to_warehouse_name || ''}`.trim();
          case 'transfer_status':
            return row.transfer_status === 'Pending' || row.transfer_status === 'รอโอนย้าย'
              ? 'รอโอนย้าย'
              : 'พร้อมขาย';
          case 'aging_days':
            return row.aging_days || 0;
          default:
            return String((row as unknown as Record<string, unknown>)[sortKey] ?? '');
        }
      };

      const left = getValue(a);
      const right = getValue(b);
      if (left < right) return -1 * direction;
      if (left > right) return 1 * direction;
      return 0;
    });
  }, [filteredRows, sortKey, sortDirection]);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, currentPage, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchTerm,
    dateFrom,
    dateTo,
    brandFilters,
    conditionFilters,
    statusFilters,
    fromBranchFilters,
    toBranchFilters,
    sortKey,
    sortDirection,
  ]);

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

  const handleResetFilters = () => {
    setSearchTerm('');
    setDateFrom('');
    setDateTo('');
    setBrandFilters([]);
    setConditionFilters([]);
    setStatusFilters([]);
    setFromBranchFilters([]);
    setToBranchFilters([]);
    setSortKey(null);
    setSortDirection('asc');
  };

  const columnDefs = useMemo(
    () => [
      {
        key: 'transfer_no',
        header: 'เลขที่ใบโอนย้าย',
        render: (row: TransferReceivingVehicleRow) => (
          <BodyText as="span" className="text-sm font-medium text-primary-600 whitespace-nowrap">
            {row.transfer_no || '-'}
          </BodyText>
        ),
      },
      {
        key: 'transfer_date',
        header: 'วันที่โอนย้าย',
        render: (row: TransferReceivingVehicleRow) => (
          <BodyText as="span" className="text-sm text-gray-950 tabular-nums whitespace-nowrap">
            {formatDate(row.transfer_date)}
          </BodyText>
        ),
      },
      {
        key: 'chassis_no',
        header: 'เลขตัวถัง',
        render: (row: TransferReceivingVehicleRow) => (
          <BodyText as="span" className="text-sm font-medium text-slate-800 uppercase whitespace-nowrap">
            {row.chassis_no || '-'}
          </BodyText>
        ),
      },
      {
        key: 'brand',
        header: 'ยี่ห้อ',
        render: (row: TransferReceivingVehicleRow) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">
            {row.brand || '-'}
          </BodyText>
        ),
      },
      {
        key: 'model_desc',
        header: 'รุ่นสินค้าย่อย',
        render: (row: TransferReceivingVehicleRow) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">
            {row.model_desc || row.model_name || '-'}
          </BodyText>
        ),
      },
      {
        key: 'color',
        header: 'สีรถ',
        render: (row: TransferReceivingVehicleRow) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">
            {row.color || '-'}
          </BodyText>
        ),
      },
      {
        key: 'condition',
        header: 'สภาพรถ',
        render: (row: TransferReceivingVehicleRow) => (
          <BodyText as="span" className="text-sm text-gray-700 whitespace-nowrap">
            {row.condition || '-'}
          </BodyText>
        ),
      },
      {
        key: 'from_route',
        header: 'ต้นทาง',
        render: (row: TransferReceivingVehicleRow) => (
          <div className="flex flex-col">
            <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">
              {row.from_branch_name || '-'}
            </BodyText>
            <BodyText as="span" className="text-xs text-slate-500 whitespace-nowrap">
              {row.from_warehouse_name || '-'}
            </BodyText>
          </div>
        ),
      },
      {
        key: 'to_route',
        header: 'ปลายทาง',
        render: (row: TransferReceivingVehicleRow) => (
          <div className="flex flex-col">
            <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">
              {row.to_branch_name || '-'}
            </BodyText>
            <BodyText as="span" className="text-xs text-slate-500 whitespace-nowrap">
              {row.to_warehouse_name || '-'}
            </BodyText>
          </div>
        ),
      },
      {
        key: 'transfer_status',
        header: 'สถานะ',
        render: (row: TransferReceivingVehicleRow) => (
          <StatusBadge
            status={row.transfer_status === 'Pending' || row.transfer_status === 'รอโอนย้าย' ? 'pending' : 'completed'}
            label={row.transfer_status === 'Pending' || row.transfer_status === 'รอโอนย้าย' ? 'รอโอนย้าย' : 'พร้อมขาย'}
          />
        ),
      },
      {
        key: 'engine_size',
        header: 'CC',
        align: 'center' as const,
        render: (row: TransferReceivingVehicleRow) => (
          <BodyText as="span" className="text-sm font-medium text-slate-500 tabular-nums">
            {row.engine_size ? `${row.engine_size} CC` : '-'}
          </BodyText>
        ),
      },
      {
        key: 'engine_no',
        header: 'เลขเครื่อง',
        render: (row: TransferReceivingVehicleRow) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">
            {row.engine_no || '-'}
          </BodyText>
        ),
      },
      {
        key: 'aging_days',
        header: 'จำนวนวันที่อยู่ในสต๊อค',
        align: 'center' as const,
        render: (row: TransferReceivingVehicleRow) => agingBadge(row.aging_days || 0),
      },
    ],
    [],
  );

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } =
    useStockTableColumns(columnDefs, {
      allKeys: ALL_COLUMN_KEYS,
      defaultVisibleKeys: DEFAULT_VISIBLE_KEYS,
      pinnedKeys: [],
      storageKey: 'stock.transfer.receiving.columns',
    });

  return (
    <div className="relative min-h-0 bg-slate-50/50">
      <StepFormLayout
        header={
          <StockStickyFormHeader
            topOffset="top-0"
            onCancel={handleGoBack}
            activeUsers={activeUsers}
            myPresenceId={presenceMyId}
            newLabel="เพิ่มรายการใหม่"
            onNew={() => window.location.reload()}
            onVoid={() => Alert.info('Coming Soon', 'ระบบยกเลิกกำลังพัฒนา')}
            voidLabel="ยกเลิกเอกสาร"
            title="บันทึกรับเข้าสินค้าจากการโอนย้ายระหว่างสาขา"
            icon={TbPackageImport}
            onBack={handleGoBack}
            notifySave={{
              triggerId: 'notifysave-submit-btn-receiving',
              editingId: null,
              onCancel: handleGoBack,
              onSubmit: handleSubmit,
              onBeforeSubmit: handleBeforeSubmit,
            }}
            recorderName={formData.created_by || userName || '-'}
            recordDate={formatMetaDate(formData.created_date) || '-'}
            docNo={formData.transfer_no || '--'}
            docLabel="เลขที่ใบโอนย้าย"
            saveLabel="บันทึกรับเข้า"
            leftActions={
              <div className="flex items-center gap-2">
                <InquiryButton
                  title="สอบถามการโอนย้าย (ส่วนกลาง)"
                  columns={[
                    { key: 'transfer_no', label: 'เลขที่โอน' },
                    { key: 'from_branch_name', label: 'โอนจาก' },
                    { key: 'to_branch_name', label: 'โอนไป' },
                    { key: 'status', label: 'สถานะ' },
                  ]}
                  data={inquiryData}
                  onSelect={(item: StockTransferItem) => applyTransferSelection(item as TransferReceivingLookupItem)}
                />
              </div>
            }
            toolsScope="stock-transfer-receiving"
            toolsFullCatalog={STOCK_TOOLS_CATALOG}
            toolsCatalog={[
              {
                id: 'print-transfer',
                label: 'พิมพ์ใบโอนย้าย',
                icon: TbArrowsLeftRight,
                onClick: () =>
                  Alert.info('กำลังพิมพ์ใบโอนย้าย...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด'),
              },
            ]}
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="p-6 space-y-8">
            <ReceivingHeaderForm
              formData={formData}
              handleInputChange={handleInputChange}
              canEditReceiveDate={canEditReceiveDate}
              onOpenTransferLookup={() => setModal('transferNo', true)}
            />

            <div className="pt-4 border-t border-gray-100 flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <header className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
                <div className="shrink-0 min-w-0">
                  <BodyText as="h2" className="text-2xl font-bold text-gray-900">
                    รายการรถรอรับโอน
                  </BodyText>
                  <BodyText as="p" className="mt-1 text-sm text-gray-500">
                    {sortedRows.length.toLocaleString('th-TH')} คัน
                    {formData.transfer_no ? ` ? ${formData.transfer_no}` : ''}
                  </BodyText>
                </div>

                <div className="flex flex-wrap items-center gap-2 xl:justify-end min-w-0">
                  <StockFilterPanel
                    variant="inline"
                    showDateInToolbar
                    dropdownId="transfer-receiving-filter-dropdown"
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    searchPlaceholder="ค้นหาเลขที่โอน, เลขตัวถัง, ยี่ห้อ, ต้นทาง..."
                    dateFrom={dateFrom}
                    dateTo={dateTo}
                    onDateFromChange={setDateFrom}
                    onDateToChange={setDateTo}
                    onReset={handleResetFilters}
                    checkboxSections={[
                      {
                        key: 'conditions',
                        label: 'สภาพรถ',
                        options: conditionOptions,
                        selected: conditionFilters,
                        onChange: setConditionFilters,
                        alwaysShow: true,
                      },
                      {
                        key: 'brands',
                        label: 'ยี่ห้อ',
                        options: brandOptions,
                        selected: brandFilters,
                        onChange: setBrandFilters,
                        alwaysShow: true,
                      },
                      {
                        key: 'statuses',
                        label: 'สถานะ',
                        options: statusOptions,
                        selected: statusFilters,
                        onChange: setStatusFilters,
                        alwaysShow: true,
                      },
                      {
                        key: 'from-branch',
                        label: 'สาขาต้นทาง',
                        options: fromBranchOptions,
                        selected: fromBranchFilters,
                        onChange: setFromBranchFilters,
                        alwaysShow: true,
                      },
                      {
                        key: 'to-branch',
                        label: 'สาขาปลายทาง',
                        options: toBranchOptions,
                        selected: toBranchFilters,
                        onChange: setToBranchFilters,
                        alwaysShow: true,
                      },
                    ]}
                    extraActions={<StockColumnPicker {...columnPickerProps} />}
                  />
                  <button
                    type="button"
                    onClick={() => fetchItems()}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition shrink-0 h-[38px]"
                  >
                    <TbRefresh className="h-4 w-4" />
                    รีเฟรช
                  </button>
                </div>
              </header>

              <StockHistoryTable
                title="รายการรับรถ"
                subtitle={`${sortedRows.length.toLocaleString('th-TH')} คัน`}
                icon={TbTruckDelivery}
                data={paginatedRows}
                visibleColumns={visibleColumns}
                onColumnOrderChange={handleColumnOrderChange}
                controlledSort={{
                  sortKey,
                  sortDirection: sortKey ? sortDirection : null,
                  onSortChange: handleSortChange,
                }}
                rowClassName={() => 'hover:bg-slate-50 transition-colors'}
                emptyMessage={
                  <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-slate-50/50">
                    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4 border border-slate-200 shadow-sm">
                      <svg className="text-2xl text-slate-400 w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                    </div>
                    <BodyText className="text-sm font-bold text-slate-700 mb-1">ยังไม่มีรายการรถ</BodyText>
                    <BodyText className="text-xs text-slate-500">กรุณาเลือกใบโอนที่รอรับเข้าเพื่อดึงข้อมูลรถ</BodyText>
                  </div>
                }
                pagination={{
                  currentPage,
                  totalItems: sortedRows.length,
                  pageSize,
                  onPageChange: setCurrentPage,
                  onPageSizeChange: (size) => {
                    setPageSize(size);
                    setCurrentPage(1);
                  },
                }}
              />
            </div>
          </div>
        </div>
        
        <RecordCreatorInfo 
          creatorName={formData.created_by || userName || '-'} 
          createdDate={formatMetaDate(formData.created_date) || '-'} 
        />

        <TransferReceivingLookupModal
          open={!!modals.transferNo}
          data={pendingTransferData}
          onSelect={applyTransferSelection}
          onClose={() => setModal('transferNo', false)}
        />
        <ScrollToTop />
      </StepFormLayout>
    </div>
  );
};

export default TransferReceivingFormContainer;

