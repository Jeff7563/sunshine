import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { FaCheck } from 'react-icons/fa6';
import { ScrollToTop } from '@/components';
import type { ColumnDefinition } from '@/components';
import { DashboardMainTable } from '@/components/data-display';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { useLocalStorageState, type RememberPreferenceState } from '@/regionAPI/shared/useLocalStorageState';
import {
  StockFilterPanel,
  StockColumnPicker,
  StockHistoryTable,
  useStockTableColumns,
  type StockCheckboxFilterSection,
  type StockTableColumnDef,
} from '@/features/stock/components/dashboard';
import { useRejectionReason } from '@/regionAPI/sl/sl_rejection_reason/hook';
import type { StockTransferItem, TransferVehicle } from '@/regionAPI/st/st_stock_transfer/types';
import { TbShieldCheck, TbX, TbClipboardList, TbPrinter, TbRefresh, TbBuildingWarehouse, TbCalendarSearch, TbBan, TbSearch } from 'react-icons/tb';
import ApprovalReviewHeader from '../form/ApprovalReviewHeader';
import TransferApprovalBatchPreviewModal from '../form/TransferApprovalBatchPreviewModal';
import TransferApprovalRejectModal, { type RejectReasonSelection } from '../form/TransferApprovalRejectModal';

const ALL_COLUMN_KEYS = [
  'select',
  'approval_no',
  'transfer_no',
  'transfer_date',
  'receive_date',
  'from_location',
  'to_location',
  'vehicle_count',
  'transfer_staff_id',
  'details',
  'approval_action',
  'print',
];

const DEFAULT_VISIBLE_KEYS = [
  'select',
  'approval_no',
  'transfer_no',
  'transfer_date',
  'from_location',
  'to_location',
  'vehicle_count',
  'transfer_staff_id',
  'details',
  'approval_action',
];

const DETAIL_ALL_COLUMN_KEYS = [
  'row_number',
  'brand',
  'model_desc',
  'type_code',
  'engine_size',
  'chassis_no',
  'engine_no',
  'transfer_status',
];

const getColumns = (
  branches: any[],
  warehouses: any[],
  selectedIds: Set<number>,
  selectAllRef: RefObject<HTMLInputElement>,
  allVisiblePendingSelected: boolean,
  visiblePendingCount: number,
  onToggleSelectAll: () => void,
  onToggleItem: (item: StockTransferItem) => void,
  onViewDetails: (item: StockTransferItem) => void,
  onApprove: (item: StockTransferItem) => void,
  onReject: (item: StockTransferItem) => void,
): StockTableColumnDef<StockTransferItem>[] => [
  {
    key: 'select',
    header: (
      <input
        ref={selectAllRef}
        type="checkbox"
        checked={allVisiblePendingSelected}
        disabled={visiblePendingCount === 0}
        onChange={(event) => {
          event.stopPropagation();
          onToggleSelectAll();
        }}
        onClick={(event) => event.stopPropagation()}
        className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 disabled:opacity-40"
        aria-label="เลือกทั้งหมด"
      />
    ),
    align: 'center',
    width: '52px',
    sortable: false,
    render: (item) => {
      if (item.status !== 'pending') {
        return <span className="text-slate-300">-</span>;
      }

      const isSelected = selectedIds.has(item.id);
      return (
        <div
          role="checkbox"
          aria-checked={isSelected}
          onClick={(event) => {
            event.stopPropagation();
            onToggleItem(item);
          }}
          className={`w-5 h-5 mx-auto rounded border flex items-center justify-center transition-all cursor-pointer ${
            isSelected
              ? 'bg-primary-500 border-primary-500 text-white shadow-sm'
              : 'border-zinc-300 bg-white hover:border-primary-400'
          }`}
        >
          {isSelected && <FaCheck size={8} />}
        </div>
      );
    },
  },
  {
    key: 'approval_no',
    header: 'เลขที่การอนุมัติ',
    render: (item) => (
      <BodyText as="span" className="font-medium text-slate-700 tracking-tight text-sm">
        {(item as { approval_no?: string }).approval_no || '-'}
      </BodyText>
    ),
  },
  {
    key: 'transfer_no',
    header: 'เลขที่ใบโอนย้าย',
    render: (item) => <BodyText as="span" className="font-medium text-primary-600 tracking-tight text-sm">{item.transfer_no}</BodyText>,
  },
  {
    key: 'transfer_date',
    header: 'วันที่โอนย้าย',
    align: 'center',
    render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-500 tabular-nums">{item.transfer_date}</BodyText>,
  },
  {
    key: 'receive_date',
    header: 'วันที่รับโอนย้าย',
    align: 'center',
    render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-500 tabular-nums">{item.receive_date || '-'}</BodyText>,
  },
  {
    key: 'from_location',
    header: 'จากสาขา/คลัง',
    render: (item) => {
      const fromBranch = branches.find(b => b.branch_id === item.from_branch_id || b.id === item.from_branch_id);
      const fromWH = warehouses.find(w => w.id === item.from_warehouse_id);
      const fromBranchName = fromBranch?.branch_name || item.from_branch_name || '-';
      const fromWarehouseName = fromWH?.warehouse_name || item.from_warehouse_name || '-';
      return (
        <div className="flex flex-col">
          <BodyText as="div" className="text-sm font-medium text-gray-800">สาขา: <BodyText as="span" className="font-medium">{fromBranchName}</BodyText></BodyText>
          <BodyText as="div" className="text-xs font-medium text-gray-500 mt-1">คลัง: <BodyText as="span" className="font-medium">{fromWarehouseName}</BodyText></BodyText>
        </div>
      );
    },
  },
  {
    key: 'to_location',
    header: 'ไปสาขา/คลัง',
    render: (item) => {
      const toBranch = branches.find(b => b.branch_id === item.to_branch_id || b.id === item.to_branch_id);
      const toWH = warehouses.find(w => w.id === item.to_warehouse_id);
      const toBranchName = toBranch?.branch_name || item.to_branch_name || '-';
      const toWarehouseName = toWH?.warehouse_name || item.to_warehouse_name || '-';
      return (
        <div className="flex flex-col">
          <BodyText as="div" className="text-sm font-medium text-gray-800">สาขา: <BodyText as="span" className="font-medium">{toBranchName}</BodyText></BodyText>
          <BodyText as="div" className="text-xs font-medium text-gray-500 mt-1">คลัง: <BodyText as="span" className="font-medium">{toWarehouseName}</BodyText></BodyText>
        </div>
      );
    },
  },
  {
    key: 'vehicle_count',
    header: 'จำนวนรถ',
    align: 'center',
    render: (item) => <BodyText as="span" className="font-medium text-gray-950 text-sm bg-gray-50/50 px-3 py-1.5 rounded-lg">{item.vehicles?.length || 0} คัน</BodyText>,
  },
  {
    key: 'transfer_staff_id',
    header: 'รหัสพนักงานที่โอน',
    align: 'center',
    render: (item) => (
      <BodyText as="span" className="text-sm font-medium text-gray-700">
        {item.transfer_staff_id || (item as { sender_staff_id?: string }).sender_staff_id || '-'}
      </BodyText>
    ),
  },
  {
    key: 'details',
    header: 'รายละเอียด',
    sortable: false,
    align: 'center',
    render: (item) => (
      <button
        onClick={(e) => { e.stopPropagation(); onViewDetails(item); }}
        className="px-4 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200 text-xs font-medium"
      >
        ดูรายละเอียด
      </button>
    ),
  },
  {
    key: 'approval_action',
    header: 'ผลการอนุมัติ',
    sortable: false,
    align: 'center',
    render: (item) => (
      item.status === 'pending' ? (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onApprove(item);
            }}
            className="px-3 py-1.5 bg-primary-600 text-white rounded-lg text-xs font-medium hover:bg-primary-700 shadow-sm shadow-primary-200"
          >
            อนุมัติ
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReject(item);
            }}
            className="px-3 py-1.5 bg-white text-red-600 border border-red-200 rounded-lg text-xs font-medium hover:bg-red-50 shadow-sm shadow-red-100"
          >
            ปฏิเสธ
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2">
          <div className={`p-2.5 rounded-xl border shadow-sm transition-all ${item.status === 'cancelled' ? 'bg-red-50 border-red-100 text-red-500' : 'bg-primary-50 border-primary-100 text-primary-500'}`}>
            {item.status === 'cancelled' ? <TbX size={20} /> : <TbShieldCheck size={20} />}
          </div>
          <BodyText as="span" className={`text-xs font-medium uppercase tracking-widest ${item.status === 'cancelled' ? 'text-red-600' : 'text-primary-600'}`}>
            {item.status === 'cancelled' ? 'ปฏิเสธ' : 'อนุมัติแล้ว'}
          </BodyText>
        </div>
      )
    ),
  },
  {
    key: 'print',
    header: 'ปริ้น',
    sortable: false,
    align: 'center',
    render: (item) => (
      item.status === 'approved' ? (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); }}
          className="p-1.5 bg-purple-50 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors border border-purple-200"
          title="พิมพ์ใบโอน"
        >
          <TbPrinter size={18} />
        </button>
      ) : <span className="text-gray-300">-</span>
    ),
  },
];

const getVehiclesColumns = (): ColumnDefinition<TransferVehicle>[] => [
  { key: 'row_number', header: 'ลำดับ', align: 'center', width: '50px', render: (_, i) => <BodyText className="text-xs font-medium text-slate-400">{i + 1}</BodyText> },
  { key: 'brand', header: 'ยี่ห้อ', render: (v) => <BodyText className="text-sm font-medium text-slate-800 uppercase tracking-tight leading-none">{v.brand}</BodyText> },
  {
    key: 'model_desc', header: 'รุ่นสินค้าย่อย',
    render: (v) => (
      <div className="flex flex-col">
        <BodyText className="text-sm font-medium text-slate-800 mb-0.5">{v.model_desc}</BodyText>
        <BodyText className="text-[11px] font-medium text-slate-500 uppercase tracking-widest">{v.color}</BodyText>
      </div>
    ),
  },
  { key: 'type_code', header: 'แบบ', render: (v) => <BodyText className="text-sm font-medium text-primary-600 uppercase tracking-widest">{(v as { type_code?: string }).type_code || '-'}</BodyText> },
  { key: 'engine_size', header: 'CC', align: 'center', render: (v) => <BodyText className="text-sm font-medium text-slate-500 tabular-nums">{v.engine_size ? `${v.engine_size} CC` : '-'}</BodyText> },
  { key: 'chassis_no', header: 'เลขตัวถัง', render: (v) => <BodyText className="text-sm font-medium text-slate-700 tracking-tight">{v.chassis_no}</BodyText> },
  { key: 'engine_no', header: 'เลขเครื่อง', render: (v) => <BodyText className="text-sm font-medium text-slate-500 tracking-tight">{v.engine_no || '-'}</BodyText> },
  {
    key: 'transfer_status',
    header: 'สถานะโอนย้าย',
    align: 'center',
    render: (v) => (
      (v.transfer_status === 'รอโอนย้าย' || v.transfer_status === 'Pending') ? (
        <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-500 border border-slate-200 text-[10px] font-bold uppercase tracking-widest shadow-sm">รอโอนย้าย</span>
      ) : (
        <span className="px-2.5 py-1 rounded-md bg-primary-50 text-primary-600 border border-primary-100 text-[10px] font-bold uppercase tracking-widest shadow-sm">พร้อมขาย</span>
      )
    ),
  },
];

const resolveBranchLabel = (
  branches: any[],
  branchId?: number,
  fallbackName?: string,
) =>
  branches.find(
    (branch) => Number(branch.id || branch.branch_id || 0) === Number(branchId || 0),
  )?.branch_name || fallbackName || '-';

export interface TransferApprovalViewProps {
  branches: any[];
  warehouses: any[];
  savedItems: StockTransferItem[];
  pendingApprovals: StockTransferItem[];
  tableData: StockTransferItem[];
  approvedToday: number;
  rejectedToday: number;
  searchTerm: string;
  dateFrom: string;
  dateTo: string;
  statusFilters: string[];
  fromBranchFilters: string[];
  toBranchFilters: string[];
  activeMetricStatus: string;
  formData: StockTransferItem;
  vehicles: TransferVehicle[];
  visibleColumnKeys: string[];
  rememberPreferences: RememberPreferenceState;
  selectedIds: Set<number>;
  selectedPendingItems: StockTransferItem[];
  detailsModalOpen: boolean;
  detailMode: 'view' | 'approve' | 'reject';
  batchPreviewItems: StockTransferItem[];
  rejectPreviewItems: StockTransferItem[];
  rejectReasonOverrides: Record<number, RejectReasonSelection>;
  activeSingleRejectReasonId: string;
  isEditingBatchRejectReason: boolean;
  isSubmitting: boolean;
  userName: string;
  formatMetaDate: (dateStr?: string) => string;
  onRefresh: () => void;
  onSearchChange: (value: string) => void;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  onStatusFiltersChange: (values: string[]) => void;
  onFromBranchFiltersChange: (values: string[]) => void;
  onToBranchFiltersChange: (values: string[]) => void;
  onResetFilters: () => void;
  onStatusFilterChange: (status: string) => void;
  onSelectedIdsChange: (ids: Set<number>) => void;
  onViewDetails: (item: StockTransferItem) => void;
  onDirectApprove: (item: StockTransferItem) => void;
  onApproveSelected: () => void;
  onReject: (items?: StockTransferItem[] | StockTransferItem) => void;
  onApprove: () => void;
  onOpenApproveDetails: () => void;
  onOpenRejectDetails: () => void;
  onCloseDetails: () => void;
  onEditBatchRejectItemReason: (item: StockTransferItem) => void;
  onSaveSingleRejectReason: (selection: RejectReasonSelection) => void;
  onVisibleColumnKeysChange: (keys: string[]) => void;
  onCloseBatchPreview: () => void;
  onConfirmBatchApprove: () => void;
  onCloseRejectPreview: () => void;
  onConfirmReject: (selection: RejectReasonSelection | null) => void;
}

export default function TransferApprovalView({
  branches,
  warehouses,
  savedItems,
  pendingApprovals,
  tableData,
  approvedToday,
  rejectedToday,
  searchTerm,
  dateFrom,
  dateTo,
  statusFilters,
  fromBranchFilters,
  toBranchFilters,
  activeMetricStatus,
  formData,
  vehicles,
  visibleColumnKeys,
  rememberPreferences,
  selectedIds,
  selectedPendingItems,
  detailsModalOpen,
  detailMode,
  batchPreviewItems,
  rejectPreviewItems,
  rejectReasonOverrides,
  activeSingleRejectReasonId,
  isEditingBatchRejectReason,
  isSubmitting,
  userName,
  formatMetaDate,
  onRefresh,
  onSearchChange,
  onDateFromChange,
  onDateToChange,
  onStatusFiltersChange,
  onFromBranchFiltersChange,
  onToBranchFiltersChange,
  onResetFilters,
  onStatusFilterChange,
  onSelectedIdsChange,
  onViewDetails,
  onDirectApprove,
  onApproveSelected,
  onReject,
  onApprove,
  onOpenApproveDetails,
  onOpenRejectDetails,
  onCloseDetails,
  onEditBatchRejectItemReason,
  onSaveSingleRejectReason,
  onVisibleColumnKeysChange,
  onCloseBatchPreview,
  onConfirmBatchApprove,
  onCloseRejectPreview,
  onConfirmReject,
}: TransferApprovalViewProps) {
  const isPending = formData.status === 'pending';
  const isApproveMode = detailMode === 'approve';
  const isRejectMode = detailMode === 'reject';
  const selectAllRef = useRef<HTMLInputElement>(null);
  const [detailSearchTerm, setDetailSearchTerm] = useState('');
  const [detailBrandFilters, setDetailBrandFilters] = useState<string[]>([]);
  const [detailModelFilters, setDetailModelFilters] = useState<string[]>([]);
  const [detailColorFilters, setDetailColorFilters] = useState<string[]>([]);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [detailColumnOrder, setDetailColumnOrder] = useLocalStorageState<string[]>(
    'stock.transfer.approval.detailColumnOrder',
    DETAIL_ALL_COLUMN_KEYS,
    { enabled: rememberPreferences.enabled },
  );
  const [rejectReasonSearch, setRejectReasonSearch] = useState('');
  const [selectedRejectReasonId, setSelectedRejectReasonId] = useState('');
  const { data: rejectionReasons = [], loading: loadingRejectionReasons } = useRejectionReason();

  const visiblePendingItems = useMemo(
    () => tableData.filter((item) => item.status === 'pending'),
    [tableData],
  );

  const fromBranchOptions = useMemo(
    () =>
      Array.from(
        new Set(
          savedItems
            .map((item) => resolveBranchLabel(branches, item.from_branch_id, item.from_branch_name))
            .filter(Boolean) as string[],
        ),
      ).sort(),
    [savedItems, branches],
  );

  const toBranchOptions = useMemo(
    () =>
      Array.from(
        new Set(
          savedItems
            .map((item) => resolveBranchLabel(branches, item.to_branch_id, item.to_branch_name))
            .filter(Boolean) as string[],
        ),
      ).sort(),
    [savedItems, branches],
  );

  const detailBrandOptions = useMemo(
    () => Array.from(new Set(vehicles.map((vehicle) => vehicle.brand).filter(Boolean) as string[])).sort(),
    [vehicles],
  );

  const detailModelOptions = useMemo(
    () =>
      Array.from(
        new Set(
          vehicles.map((vehicle) => (vehicle.model_desc || vehicle.model_name)).filter(Boolean) as string[],
        ),
      ).sort(),
    [vehicles],
  );

  const detailColorOptions = useMemo(
    () => Array.from(new Set(vehicles.map((vehicle) => vehicle.color).filter(Boolean) as string[])).sort(),
    [vehicles],
  );

  const filteredVehicles = useMemo(() => {
    const term = detailSearchTerm.trim().toLowerCase();

    return vehicles.filter((vehicle) => {
      const modelLabel = vehicle.model_desc || vehicle.model_name || '';
      const matchesSearch =
        !term ||
        vehicle.brand?.toLowerCase().includes(term) ||
        modelLabel.toLowerCase().includes(term) ||
        vehicle.chassis_no?.toLowerCase().includes(term) ||
        vehicle.engine_no?.toLowerCase().includes(term);

      const matchesBrand =
        detailBrandFilters.length === 0 || detailBrandFilters.includes(vehicle.brand || '');
      const matchesModel =
        detailModelFilters.length === 0 || detailModelFilters.includes(modelLabel);
      const matchesColor =
        detailColorFilters.length === 0 || detailColorFilters.includes(vehicle.color || '');

      return matchesSearch && matchesBrand && matchesModel && matchesColor;
    });
  }, [vehicles, detailSearchTerm, detailBrandFilters, detailModelFilters, detailColorFilters]);

  const detailCheckboxSections = useMemo<StockCheckboxFilterSection[]>(
    () => [
      {
        key: 'brand',
        label: 'ยี่ห้อ',
        options: detailBrandOptions,
        selected: detailBrandFilters,
        onChange: setDetailBrandFilters,
        alwaysShow: true,
      },
      {
        key: 'model',
        label: 'รุ่นสินค้าย่อย',
        options: detailModelOptions,
        selected: detailModelFilters,
        onChange: setDetailModelFilters,
        alwaysShow: true,
      },
      {
        key: 'color',
        label: 'สีรถ',
        options: detailColorOptions,
        selected: detailColorFilters,
        onChange: setDetailColorFilters,
        alwaysShow: true,
      },
    ],
    [
      detailBrandOptions,
      detailBrandFilters,
      detailModelOptions,
      detailModelFilters,
      detailColorOptions,
      detailColorFilters,
    ],
  );

  const activeRejectionReasons = useMemo(
    () => rejectionReasons.filter((reason) => reason.is_active !== false),
    [rejectionReasons],
  );

  const sortedTableData = useMemo(() => {
    if (!sortKey) return tableData;

    const dir = sortDirection === 'asc' ? 1 : -1;
    const getSortValue = (item: StockTransferItem): string | number => {
      switch (sortKey) {
        case 'approval_no':
          return item.approval_no || '';
        case 'transfer_no':
          return item.transfer_no || '';
        case 'transfer_date':
          return item.transfer_date || '';
        case 'receive_date':
          return item.receive_date || '';
        case 'from_location':
          return `${resolveBranchLabel(branches, item.from_branch_id, item.from_branch_name)} ${item.from_warehouse_name || ''}`.trim();
        case 'to_location':
          return `${resolveBranchLabel(branches, item.to_branch_id, item.to_branch_name)} ${item.to_warehouse_name || ''}`.trim();
        case 'vehicle_count':
          return item.vehicles?.length || 0;
        case 'transfer_staff_id':
          return item.transfer_staff_id || item.sender_staff_id || '';
        default:
          return String((item as unknown as Record<string, unknown>)[sortKey] ?? '');
      }
    };

    return [...tableData].sort((a, b) => {
      const av = getSortValue(a);
      const bv = getSortValue(b);
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av).localeCompare(String(bv), 'th') * dir;
    });
  }, [tableData, sortKey, sortDirection, branches]);

  const paginatedTableData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedTableData.slice(start, start + pageSize);
  }, [sortedTableData, currentPage, pageSize]);

  const filteredRejectionReasons = useMemo(() => {
    const query = rejectReasonSearch.trim().toLowerCase();
    if (!query) return activeRejectionReasons;

    return activeRejectionReasons.filter(
      (reason) =>
        reason.name.toLowerCase().includes(query) ||
        reason.reason_code.toLowerCase().includes(query) ||
        (reason.description?.toLowerCase().includes(query) ?? false),
    );
  }, [activeRejectionReasons, rejectReasonSearch]);

  const selectedRejectReason = useMemo(
    () => activeRejectionReasons.find((reason) => String(reason.id) === selectedRejectReasonId) || null,
    [activeRejectionReasons, selectedRejectReasonId],
  );

  const detailColumns = useMemo(() => getVehiclesColumns(), []);

  const orderedDetailColumns = useMemo(() => {
    const columnMap = Object.fromEntries(
      detailColumns
        .filter((column) => column.key)
        .map((column) => [column.key as string, column]),
    );

    return detailColumnOrder
      .map((key) => columnMap[key])
      .filter(Boolean) as ColumnDefinition<TransferVehicle>[];
  }, [detailColumns, detailColumnOrder]);

  const visibleDetailColumns = useMemo(() => {
    const visibleSet = new Set(visibleColumnKeys);
    return orderedDetailColumns.filter((column) => visibleSet.has(column.key as string));
  }, [orderedDetailColumns, visibleColumnKeys]);

  const handleDetailColumnOrderChange = (orderedKeys: string[]) => {
    setDetailColumnOrder((prev) => {
      const hidden = prev.filter((key) => !orderedKeys.includes(key));
      return [...orderedKeys, ...hidden];
    });
  };

  const allVisiblePendingSelected = useMemo(
    () =>
      visiblePendingItems.length > 0 &&
      visiblePendingItems.every((item) => selectedIds.has(item.id)),
    [selectedIds, visiblePendingItems],
  );

  const someVisiblePendingSelected = useMemo(
    () => visiblePendingItems.some((item) => selectedIds.has(item.id)),
    [selectedIds, visiblePendingItems],
  );

  const selectedVehicleCount = useMemo(
    () => selectedPendingItems.reduce((sum, item) => sum + (item.vehicles?.length || 0), 0),
    [selectedPendingItems],
  );

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate =
        someVisiblePendingSelected && !allVisiblePendingSelected;
    }
  }, [someVisiblePendingSelected, allVisiblePendingSelected]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, dateFrom, dateTo, statusFilters, fromBranchFilters, toBranchFilters]);

  useEffect(() => {
    if (!detailsModalOpen) {
      setDetailSearchTerm('');
      setDetailBrandFilters([]);
      setDetailModelFilters([]);
      setDetailColorFilters([]);
      setRejectReasonSearch('');
      setSelectedRejectReasonId('');
      return;
    }

    setDetailSearchTerm('');
    setDetailBrandFilters([]);
    setDetailModelFilters([]);
    setDetailColorFilters([]);

    if (detailMode !== 'reject') {
      setRejectReasonSearch('');
      setSelectedRejectReasonId('');
      return;
    }

    setRejectReasonSearch('');
    setSelectedRejectReasonId(activeSingleRejectReasonId || '');
  }, [detailsModalOpen, detailMode, formData.id, activeSingleRejectReasonId]);

  const toggleSelection = (item: StockTransferItem) => {
    if (item.status !== 'pending') return;

    const next = new Set(selectedIds);
    if (next.has(item.id)) next.delete(item.id);
    else next.add(item.id);
    onSelectedIdsChange(next);
  };

  const toggleSelectAll = () => {
    if (visiblePendingItems.length === 0) return;

    const next = new Set(selectedIds);
    const shouldClear = visiblePendingItems.every((item) => next.has(item.id));

    visiblePendingItems.forEach((item) => {
      if (shouldClear) next.delete(item.id);
      else next.add(item.id);
    });
    onSelectedIdsChange(next);
  };

  const detailFilterHasActive =
    detailSearchTerm.trim().length > 0 ||
    detailBrandFilters.length > 0 ||
    detailModelFilters.length > 0 ||
    detailColorFilters.length > 0;

  const handleConfirmSingleReject = () => {
    if (!selectedRejectReason) return;
    const selection = {
      reasonId: String(selectedRejectReason.id),
      reasonLabel: `[${selectedRejectReason.reason_code}] ${selectedRejectReason.name}`,
    } satisfies RejectReasonSelection;

    if (isEditingBatchRejectReason) {
      onSaveSingleRejectReason(selection);
      return;
    }

    onConfirmReject(selection);
  };

  const mainCheckboxSections: StockCheckboxFilterSection[] = [
    {
      key: 'status',
      label: 'สถานะ',
      options: [
        { value: 'pending', label: 'รออนุมัติ' },
        { value: 'approved', label: 'อนุมัติแล้ว' },
        { value: 'cancelled', label: 'ปฏิเสธ/ยกเลิก' },
      ],
      selected: statusFilters,
      onChange: onStatusFiltersChange,
      alwaysShow: true,
    },
    {
      key: 'from-branch',
      label: 'สาขาต้นทาง',
      options: fromBranchOptions,
      selected: fromBranchFilters,
      onChange: onFromBranchFiltersChange,
      alwaysShow: true,
    },
    {
      key: 'to-branch',
      label: 'สาขาปลายทาง',
      options: toBranchOptions,
      selected: toBranchFilters,
      onChange: onToBranchFiltersChange,
      alwaysShow: true,
    },
  ];

  const columnDefs = useMemo(
    () =>
      getColumns(
        branches,
        warehouses,
        selectedIds,
        selectAllRef,
        allVisiblePendingSelected,
        visiblePendingItems.length,
        toggleSelectAll,
        toggleSelection,
        onViewDetails,
        onDirectApprove,
        (item) => onReject(item),
      ),
    [
      branches,
      warehouses,
      selectedIds,
      allVisiblePendingSelected,
      visiblePendingItems.length,
      onViewDetails,
      onDirectApprove,
      onReject,
    ],
  );

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: ALL_COLUMN_KEYS,
      defaultVisibleKeys: DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['select'],
      storageKey: 'stock.transfer.approval.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      <div className="flex-1 p-4 sm:p-6 lg:p-8 w-full mx-auto">
        <div className="flex flex-col gap-6 pb-10 min-h-0 w-full relative z-10">
          <header className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 px-2">
            <div className="shrink-0 min-w-0">
              <div className="flex items-center gap-2">
                <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">เลือกรายการอนุมัติโอนย้าย</SectionTitle>
                <BodyText as="span" className="px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-medium">Transfer Approval</BodyText>
              </div>
              <BodyText as="p" className="mt-1 text-sm text-gray-500">ตรวจสอบและกรองเอกสารโอนย้ายทั้งหมดเพื่อดำเนินการอนุมัติ</BodyText>
            </div>

            <div className="flex flex-wrap items-center gap-2 xl:justify-end min-w-0">
              <StockFilterPanel
                variant="inline"
                showDateInToolbar
                dropdownId="transfer-approval-filter-dropdown"
                searchTerm={searchTerm}
                onSearchChange={onSearchChange}
                searchPlaceholder="ค้นหาเลขที่เอกสาร, รหัสพนักงาน, สาขา..."
                dateFrom={dateFrom}
                dateTo={dateTo}
                onDateFromChange={onDateFromChange}
                onDateToChange={onDateToChange}
                onReset={onResetFilters}
                checkboxSections={mainCheckboxSections}
                rememberOptions={{
                  enabled: rememberPreferences.enabled,
                  onChange: rememberPreferences.setEnabled,
                  label: 'จำค่าตัวกรอง/คอลัมน์',
                }}
                extraActions={
                  <StockColumnPicker
                    {...columnPickerProps}
                    rememberOptions={{
                      enabled: rememberPreferences.enabled,
                      onChange: rememberPreferences.setEnabled,
                      label: 'จำค่าคอลัมน์ของหน้านี้',
                    }}
                  />
                }
              />
              <button
                type="button"
                onClick={onRefresh}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition shrink-0 h-[38px]"
              >
                <TbRefresh className="h-4 w-4" />
                รีเฟรช
              </button>
            </div>
          </header>

          <section aria-labelledby="approval-summary-heading" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              <div onClick={() => onStatusFilterChange('all')} className={`cursor-pointer transition-all ${activeMetricStatus === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                <MetricCard icon={<TbBuildingWarehouse size={20} />} title="รายการโอนย้ายทั้งหมด" value={`${savedItems.length} รายการ`} trend="รวมประวัติและคิวรอ" trendUp={true} />
              </div>
              <div onClick={() => onStatusFilterChange('pending')} className={`cursor-pointer transition-all ${activeMetricStatus === 'pending' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                <MetricCard icon={<TbShieldCheck size={20} />} title="รายการรออนุมัติ" value={`${pendingApprovals.length} รายการ`} trend="รอตรวจสอบการโอนย้าย" trendUp={false} />
              </div>
              <div onClick={() => onStatusFilterChange('approved')} className={`cursor-pointer transition-all ${activeMetricStatus === 'approved' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                <MetricCard icon={<TbCalendarSearch size={20} />} title="อนุมัติแล้ว" value={`${approvedToday} รายการ`} trend="โอนย้ายสำเร็จ" trendUp={true} />
              </div>
              <div onClick={() => onStatusFilterChange('cancelled')} className={`cursor-pointer transition-all ${activeMetricStatus === 'cancelled' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                <MetricCard icon={<TbBan size={20} />} title="ปฏิเสธ/ยกเลิก" value={`${rejectedToday} รายการ`} trend="รายการที่ไม่ผ่านอนุมัติ" trendUp={false} />
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-4">
            <div className="w-full">
              <StockHistoryTable
                title="รายการประวัติโอนย้ายสต็อก"
                subtitle={`${tableData.length.toLocaleString('th-TH')} รายการ`}
                icon={TbClipboardList}
                data={paginatedTableData}
                visibleColumns={visibleColumns}
                onColumnOrderChange={handleColumnOrderChange}
                emptyMessage="ไม่มีรายการในขณะนี้"
                onRowClick={onViewDetails}
                rowClassName={(item) => item.status === 'cancelled' ? 'bg-red-50/20 opacity-70' : ''}
                controlledSort={{
                  sortKey,
                  sortDirection: sortKey ? sortDirection : null,
                  onSortChange: (key) => {
                    if (sortKey === key) {
                      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
                    } else {
                      setSortKey(key);
                      setSortDirection('asc');
                    }
                  },
                }}
                pagination={{
                  currentPage,
                  totalItems: sortedTableData.length,
                  pageSize,
                  onPageChange: setCurrentPage,
                  onPageSizeChange: (size) => {
                    setPageSize(size);
                    setCurrentPage(1);
                  },
                }}
                headerActions={
                  <div className="flex items-center gap-2 flex-wrap justify-end">
                    {selectedPendingItems.length > 0 && (
                      <>
                        <BodyText className="text-xs font-medium text-slate-500">
                          เลือก {selectedPendingItems.length.toLocaleString('th-TH')} ใบ / {selectedVehicleCount.toLocaleString('th-TH')} คัน
                        </BodyText>
                        <button
                          type="button"
                          onClick={onApproveSelected}
                          disabled={isSubmitting}
                          className="px-3 py-2 rounded-lg bg-primary-600 text-white text-xs font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          อนุมัติที่เลือก ({selectedPendingItems.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => onReject()}
                          disabled={isSubmitting}
                          className="px-3 py-2 rounded-lg bg-white border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          ปฏิเสธที่เลือก ({selectedPendingItems.length})
                        </button>
                      </>
                    )}
                  </div>
                }
              />
            </div>
          </div>
        </div>

        {detailsModalOpen && createPortal(
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div
              className={`bg-white rounded-[2rem] w-full overflow-hidden flex flex-col shadow-2xl ${
                isRejectMode
                  ? 'max-w-[min(1500px,98vw)] max-h-[94vh]'
                  : 'max-w-[min(1400px,96vw)] max-h-[92vh]'
              }`}
            >
              <div className="bg-white border-b border-slate-100 px-6 py-5 text-slate-800 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center border border-primary-100 text-primary-600">
                    <TbClipboardList size={22} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                      {isApproveMode
                        ? 'อนุมัติเอกสารโอนย้าย'
                        : isRejectMode
                          ? 'ปฏิเสธเอกสารโอนย้าย'
                          : 'รายละเอียดเอกสารโอนย้าย'}
                    </h3>
                    <div className="flex items-center gap-2 flex-wrap mt-0.5">
                      <p className="text-xs text-slate-500">เลขที่: {formData.transfer_no || '-'}</p>
                      <BodyText
                        as="span"
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-medium border ${
                          formData.status === 'cancelled'
                            ? 'bg-rose-50 text-rose-600 border-rose-200'
                            : ['approved', 'completed', 'received'].includes(formData.status)
                              ? 'bg-primary-50 text-primary-600 border-primary-200'
                              : 'bg-amber-50 text-amber-600 border-amber-200'
                        }`}
                      >
                        {formData.status === 'cancelled'
                          ? 'ปฏิเสธรายการ'
                          : ['approved', 'completed', 'received'].includes(formData.status)
                            ? 'อนุมัติแล้ว'
                            : 'รออนุมัติ'}
                      </BodyText>
                    </div>
                  </div>
                </div>
                <button
                  onClick={onCloseDetails}
                  className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 transition-all text-slate-400 hover:text-slate-600"
                >
                  <TbX size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {isRejectMode ? (
                  <div className="flex flex-col space-y-4">
                    <div className="flex min-h-[min(64vh,680px)] max-h-[min(64vh,680px)] flex-col lg:flex-row rounded-xl border border-slate-200 bg-white overflow-hidden">
                      <aside className="w-full lg:w-[360px] shrink-0 flex flex-col bg-slate-50/50 border-b lg:border-b-0 lg:border-r border-slate-200 min-h-[220px] lg:min-h-0">
                        <div className="shrink-0 px-4 py-3 border-b border-slate-200 bg-white space-y-3">
                          <BodyText className="text-sm font-bold text-slate-800">เหตุผลการปฏิเสธ</BodyText>
                          <div className="flex items-center justify-between gap-2">
                            <BodyText className="text-xs text-slate-400">
                              {filteredRejectionReasons.length.toLocaleString('th-TH')} รายการ
                            </BodyText>
                            {selectedRejectReason && (
                              <BodyText className="text-[11px] font-medium text-rose-600 truncate">
                                เลือกแล้ว
                              </BodyText>
                            )}
                          </div>
                          <div className="relative">
                            <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                              type="search"
                              value={rejectReasonSearch}
                              onChange={(event) => setRejectReasonSearch(event.target.value)}
                              placeholder="ค้นหาเหตุผล..."
                              className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary-200"
                            />
                          </div>
                        </div>

                        <div className="flex-1 overflow-y-auto min-h-0">
                          {loadingRejectionReasons ? (
                            <BodyText className="px-4 py-10 text-sm text-center text-slate-400">กำลังโหลด...</BodyText>
                          ) : filteredRejectionReasons.length === 0 ? (
                            <BodyText className="px-4 py-10 text-sm text-center text-slate-400">
                              ไม่พบเหตุผลที่ตรงกับคำค้นหา
                            </BodyText>
                          ) : (
                            filteredRejectionReasons.map((reason) => {
                              const isActive = String(reason.id) === selectedRejectReasonId;
                              return (
                                <button
                                  key={reason.id}
                                  type="button"
                                  onClick={() => setSelectedRejectReasonId(String(reason.id))}
                                  className={`w-full px-4 py-3 text-left border-b border-slate-100 transition-colors ${
                                    isActive
                                      ? 'bg-rose-50/70 text-rose-700'
                                      : 'bg-white text-slate-700 hover:bg-slate-50'
                                  }`}
                                >
                                  <BodyText className="text-sm font-medium">
                                    [{reason.reason_code}] {reason.name}
                                  </BodyText>
                                  {reason.description && (
                                    <BodyText className="text-xs text-slate-400 mt-1">
                                      {reason.description}
                                    </BodyText>
                                  )}
                                </button>
                              );
                            })
                          )}
                        </div>
                      </aside>

                      <div className="flex-1 min-w-0 flex flex-col bg-white min-h-0">
                        <div className="shrink-0 px-4 py-3 border-b border-slate-200 bg-white flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                          <div className="min-w-0">
                            <BodyText className="text-sm font-bold text-slate-800">Preview เอกสารที่จะปฏิเสธ</BodyText>
                            <BodyText className="text-xs text-slate-400 mt-0.5">
                              เลขที่ {formData.transfer_no || '-'} · {vehicles.length.toLocaleString('th-TH')} คัน
                            </BodyText>
                            <BodyText className="text-xs text-slate-500 mt-1">
                              เลือกเหตุผลทางซ้ายก่อนยืนยันปฏิเสธเอกสารนี้
                            </BodyText>
                          </div>
                          <BodyText
                            className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                              selectedRejectReason
                                ? 'bg-rose-50 text-rose-700 border-rose-100'
                                : 'bg-slate-50 text-slate-500 border-slate-200'
                            }`}
                          >
                            {selectedRejectReason
                              ? `[${selectedRejectReason.reason_code}] ${selectedRejectReason.name}`
                              : 'ยังไม่ได้เลือกเหตุผล'}
                          </BodyText>
                        </div>

                        <div className="flex-1 overflow-y-auto min-h-0 p-4 space-y-5">
                          <section>
                            <ApprovalReviewHeader formData={formData} branches={branches} warehouses={warehouses} />
                          </section>

                          <section className="border-t border-slate-200 pt-4">
                            <div className="flex flex-col gap-4">
                              <div className="flex w-full justify-end">
                                <StockFilterPanel
                                  variant="inline"
                                  showDateInToolbar={false}
                                  dropdownId="transfer-approval-detail-filter-dropdown"
                                  dropdownClassName="z-[100100]"
                                  searchTerm={detailSearchTerm}
                                  onSearchChange={setDetailSearchTerm}
                                  searchPlaceholder="ค้นหายี่ห้อ, รุ่น, เลขตัวถัง, เลขเครื่อง..."
                                  dateFrom=""
                                  dateTo=""
                                  onDateFromChange={() => {}}
                                  onDateToChange={() => {}}
                                  onReset={() => {
                                    setDetailSearchTerm('');
                                    setDetailBrandFilters([]);
                                    setDetailModelFilters([]);
                                    setDetailColorFilters([]);
                                  }}
                                  checkboxSections={detailCheckboxSections}
                                  rememberOptions={{
                                    enabled: rememberPreferences.enabled,
                                    onChange: rememberPreferences.setEnabled,
                                    label: 'จำค่าตัวกรอง/คอลัมน์',
                                  }}
                                  extraActions={
                                    <StockColumnPicker
                                      layout="triple"
                                      columns={detailColumns.filter(c => c.key).map(c => ({ key: c.key as string, header: c.header }))}
                                      visibleKeys={visibleColumnKeys}
                                      onChange={onVisibleColumnKeysChange}
                                      rememberOptions={{
                                        enabled: rememberPreferences.enabled,
                                        onChange: rememberPreferences.setEnabled,
                                        label: 'จำค่าคอลัมน์ของหน้านี้',
                                      }}
                                    />
                                  }
                                />
                              </div>
                              <DashboardMainTable
                                title="รายการรถที่จะถูกปฏิเสธในเอกสารนี้"
                                icon={TbClipboardList}
                                isWhiteHeader={true}
                                columns={visibleDetailColumns}
                                data={filteredVehicles}
                                emptyMessage="ไม่มีรายการรถ"
                                containerClassName="bg-white rounded-xl border border-slate-200 shadow-sm"
                                enableColumnReorder={true}
                                onColumnOrderChange={handleDetailColumnOrderChange}
                                headerActions={
                                  <div className="flex items-center gap-2">
                                    {detailFilterHasActive && (
                                      <BodyText className="text-xs text-slate-500">
                                        แสดง {filteredVehicles.length} / {vehicles.length} คัน
                                      </BodyText>
                                    )}
                                    <div className="px-3 py-1 bg-white rounded-lg border border-slate-200 shadow-sm">
                                      <BodyText className="text-[11px] font-medium text-slate-500 uppercase tracking-widest">{vehicles.length} Units</BodyText>
                                    </div>
                                  </div>
                                }
                              />
                            </div>
                          </section>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {isApproveMode && (
                      <div className="rounded-xl border border-primary-100 bg-primary-50/60 px-4 py-3">
                        <BodyText className="text-sm font-semibold text-primary-700">
                          ตรวจสอบข้อมูลและรายการรถก่อนยืนยันอนุมัติเอกสารนี้
                        </BodyText>
                      </div>
                    )}

                    <ApprovalReviewHeader formData={formData} branches={branches} warehouses={warehouses} />

                    <div className="flex flex-col gap-4">
                      <div className="flex w-full justify-end">
                        <StockFilterPanel
                          variant="inline"
                          showDateInToolbar={false}
                          dropdownId="transfer-approval-detail-filter-dropdown"
                          dropdownClassName="z-[100100]"
                          searchTerm={detailSearchTerm}
                          onSearchChange={setDetailSearchTerm}
                          searchPlaceholder="ค้นหายี่ห้อ, รุ่น, เลขตัวถัง, เลขเครื่อง..."
                          dateFrom=""
                          dateTo=""
                          onDateFromChange={() => {}}
                          onDateToChange={() => {}}
                          onReset={() => {
                            setDetailSearchTerm('');
                            setDetailBrandFilters([]);
                            setDetailModelFilters([]);
                            setDetailColorFilters([]);
                          }}
                          checkboxSections={detailCheckboxSections}
                          rememberOptions={{
                            enabled: rememberPreferences.enabled,
                            onChange: rememberPreferences.setEnabled,
                            label: 'จำค่าตัวกรอง/คอลัมน์',
                          }}
                          extraActions={
                            <StockColumnPicker
                              layout="triple"
                              columns={detailColumns.filter(c => c.key).map(c => ({ key: c.key as string, header: c.header }))}
                              visibleKeys={visibleColumnKeys}
                              onChange={onVisibleColumnKeysChange}
                              rememberOptions={{
                                enabled: rememberPreferences.enabled,
                                onChange: rememberPreferences.setEnabled,
                                label: 'จำค่าคอลัมน์ของหน้านี้',
                              }}
                            />
                          }
                        />
                      </div>
                      <DashboardMainTable
                        title="รายการรถที่โอนย้ายในเอกสารฉบับนี้"
                        icon={TbClipboardList}
                        isWhiteHeader={true}
                        columns={visibleDetailColumns}
                        data={filteredVehicles}
                        emptyMessage="ไม่มีรายการรถ"
                        containerClassName="bg-white rounded-xl border border-slate-200 shadow-sm"
                        enableColumnReorder={true}
                        onColumnOrderChange={handleDetailColumnOrderChange}
                        headerActions={
                          <div className="flex items-center gap-2">
                            {detailFilterHasActive && (
                              <BodyText className="text-xs text-slate-500">
                                แสดง {filteredVehicles.length} / {vehicles.length} คัน
                              </BodyText>
                            )}
                            <div className="px-3 py-1 bg-white rounded-lg border border-slate-200 shadow-sm">
                              <BodyText className="text-[11px] font-medium text-slate-500 uppercase tracking-widest">{vehicles.length} Units</BodyText>
                            </div>
                          </div>
                        }
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="p-5 border-t border-slate-100 bg-white flex justify-between items-center gap-3 shrink-0 rounded-b-[2rem]">
                <div className="flex flex-col">
                  <BodyText className="text-xs text-slate-500">
                    ผู้อนุมัติ: <span className="font-medium text-slate-700">{formData.approver_id || userName}</span>
                  </BodyText>
                  <BodyText className="text-xs text-slate-500">
                    เวลา: <span className="font-medium text-slate-700">{formatMetaDate(formData.approved_date || new Date().toISOString())}</span>
                  </BodyText>
                </div>

                {isPending && (
                  <div className="flex gap-3">
                    {detailMode === 'view' ? (
                      <>
                        <button
                          onClick={onOpenRejectDetails}
                          disabled={isSubmitting}
                          className="px-6 py-2.5 rounded-xl text-sm font-semibold border border-red-200 bg-white text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          ไปหน้าปฏิเสธรายการนี้
                        </button>
                        <button
                          onClick={onOpenApproveDetails}
                          disabled={isSubmitting}
                          className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-primary-600 text-white hover:bg-primary-700 shadow-md shadow-primary-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          ไปหน้าอนุมัติรายการนี้
                        </button>
                      </>
                    ) : isApproveMode ? (
                      <>
                        <button
                          onClick={() => onViewDetails(formData)}
                          disabled={isSubmitting}
                          className="px-6 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          กลับไปดูรายละเอียด
                        </button>
                        <button
                          onClick={onApprove}
                          disabled={isSubmitting}
                          className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-primary-600 text-white hover:bg-primary-700 shadow-md shadow-primary-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isSubmitting ? 'กำลังอนุมัติ...' : 'ยืนยันอนุมัติรายการนี้'}
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={isEditingBatchRejectReason ? onCloseDetails : () => onViewDetails(formData)}
                          disabled={isSubmitting}
                          className="px-6 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isEditingBatchRejectReason ? 'กลับไปหน้าปฏิเสธหลายรายการ' : 'กลับไปดูรายละเอียด'}
                        </button>
                        <button
                          onClick={handleConfirmSingleReject}
                          disabled={isSubmitting || !selectedRejectReason}
                          className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-rose-600 text-white hover:bg-rose-700 shadow-md shadow-rose-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isSubmitting ? 'กำลังปฏิเสธ...' : 'ยืนยันปฏิเสธรายการนี้'}
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}

        <ScrollToTop />

        <TransferApprovalBatchPreviewModal
          open={batchPreviewItems.length > 0}
          items={batchPreviewItems}
          branches={branches}
          warehouses={warehouses}
          onClose={onCloseBatchPreview}
          onConfirm={onConfirmBatchApprove}
          isSubmitting={isSubmitting}
        />

        <TransferApprovalRejectModal
          open={rejectPreviewItems.length > 0 && !detailsModalOpen}
          items={rejectPreviewItems}
          onClose={onCloseRejectPreview}
          onEditItemReason={onEditBatchRejectItemReason}
          reasonOverrides={rejectReasonOverrides}
          preserveSelectionOnClose={isEditingBatchRejectReason}
          onConfirm={onConfirmReject}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}

