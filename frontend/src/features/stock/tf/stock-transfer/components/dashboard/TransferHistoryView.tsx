import { useEffect, useMemo, useState } from 'react';
import { FaListUl } from 'react-icons/fa6';
import {
  TbBan,
  TbBuildingWarehouse,
  TbDownload,
  TbFileSpreadsheet,
  TbFileCheck,
  TbFileDescription,
  TbRefresh,
  TbSearch,
  TbX,
} from 'react-icons/tb';
import { Button, DashboardMainTable, StatusBadge } from '@/components';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { formatDate } from '@/features/stock/utils/formatDate';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import type { RememberPreferenceState } from '@/features/stock/hooks/useLocalStorageState';
import {
  StockColumnPicker,
  StockFilterPanel,
  useStockTableColumns,
  type StockTableColumnDef,
} from '@/features/stock/components/dashboard';
import type { StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';
import { TransferDocumentViewModal } from '../inquiry/LifecycleDetailModal';

const ALL_COLUMN_KEYS = [
  'select',
  'transfer_no',
  'transfer_date',
  'transfer_type',
  'from_location',
  'to_location',
  'vehicle_count',
  'receive_date',
  'approver_id',
  'status',
  'tools',
];

const DEFAULT_VISIBLE_KEYS = [
  'select',
  'transfer_no',
  'transfer_date',
  'from_location',
  'to_location',
  'vehicle_count',
  'status',
  'tools',
];

interface FilterOption {
  value: string;
  label: string;
}

interface TransferHistoryExportState {
  isOpen: boolean;
  status: 'idle' | 'processing' | 'ready';
  progress: number;
  fileName: string;
  fileLabel: string;
  generatedAt: string;
  downloadUrl: string;
}

export interface TransferHistoryViewProps {
  summary: { totalTransfers: number; totalVehicles: number; completed: number; cancelled: number };
  filteredItems: StockTransferItem[];
  paginatedItems: StockTransferItem[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  statusFilter: string;
  dateFilterVal: { from: string | null; to: string | null };
  fromBranchId: string;
  toBranchId: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  fromBranchOptions: FilterOption[];
  toBranchOptions: FilterOption[];
  fromWarehouseOptions: FilterOption[];
  toWarehouseOptions: FilterOption[];
  selectedIds: Set<number>;
  selectedCount: number;
  allFilteredSelected: boolean;
  selectedTransfer: StockTransferItem | null;
  exportState: TransferHistoryExportState;
  currentPage: number;
  pageSize: number;
  rememberPreferences: RememberPreferenceState;
  onRefresh: () => void | Promise<void>;
  onSearchTermChange: (value: string) => void;
  onStatusFilterChange: (status: string) => void;
  onDateFilterChange: (value: { from: string | null; to: string | null }) => void;
  onFromBranchChange: (value: string) => void;
  onToBranchChange: (value: string) => void;
  onFromWarehouseChange: (value: string) => void;
  onToWarehouseChange: (value: string) => void;
  onResetFilters: () => void;
  onToggleRowSelection: (itemId: number, checked: boolean) => void;
  onToggleSelectAll: (checked: boolean) => void;
  onOpenDetail: (item: StockTransferItem) => void;
  onCloseDetail: () => void;
  onExportSelected: () => void;
  onCloseExportPanel: () => void;
  onDownloadPreparedExport: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const getBadgeStatus = (status: string) => {
  if (status === 'completed' || status === 'recorded' || status === 'approved' || status === 'received') return 'recorded';
  if (status === 'pending') return 'pending';
  return 'cancelled';
};

const getTransferTypeLabel = (transferType?: string) => {
  if (transferType === 'warehouse') return 'โอนระหว่างคลัง';
  if (transferType === 'branch') return 'โอนระหว่างสาขา';
  return transferType || '-';
};

const getStatusLabel = (status?: string) => {
  switch (status) {
    case 'pending':
      return 'รออนุมัติ';
    case 'approved':
      return 'อนุมัติแล้ว';
    case 'received':
      return 'รับโอนแล้ว';
    case 'completed':
      return 'เสร็จสิ้น';
    case 'cancelled':
      return 'ยกเลิก';
    default:
      return status || '-';
  }
};

const HistoryFilterSelect = ({
  label,
  value,
  options,
  allLabel,
  onChange,
}: {
  label: string;
  value: string;
  options: FilterOption[];
  allLabel: string;
  onChange: (value: string) => void;
}) => (
  <label className="flex w-full flex-col gap-1.5">
    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-400">
      {label}
    </span>
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10"
    >
      <option value="all">{allLabel}</option>
      {options.map((option) => (
        <option key={`${label}-${option.value}`} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);

const TransferExportStatusCard = ({
  exportState,
  onClose,
  onDownload,
}: {
  exportState: TransferHistoryExportState;
  onClose: () => void;
  onDownload: () => void;
}) => {
  const [shouldRender, setShouldRender] = useState(exportState.isOpen);
  const [isVisible, setIsVisible] = useState(exportState.isOpen);
  const [displayState, setDisplayState] = useState(exportState);

  useEffect(() => {
    if (exportState.isOpen) {
      setDisplayState(exportState);
    }
  }, [exportState]);

  useEffect(() => {
    if (exportState.isOpen) {
      setShouldRender(true);
      window.setTimeout(() => setIsVisible(true), 10);
      return;
    }

    setIsVisible(false);
    const timeoutId = window.setTimeout(() => {
      setShouldRender(false);
    }, 320);

    return () => window.clearTimeout(timeoutId);
  }, [exportState.isOpen]);

  if (!shouldRender) return null;

  const isReady = displayState.status === 'ready';

  return (
    <div className="fixed inset-0 z-[100120] pointer-events-none">
      <div
        className={`absolute bottom-4 right-4 w-[360px] max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-2xl pointer-events-auto transition-all duration-300 ease-out ${
          isVisible
            ? 'translate-y-0 opacity-100'
            : 'translate-y-6 opacity-0'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <BodyText as="p" className="text-lg font-semibold text-slate-900">
              {isReady ? 'ไฟล์ส่งออกพร้อมดาวน์โหลด' : 'กำลังเตรียมไฟล์ส่งออก'}
            </BodyText>
            <BodyText as="p" className="mt-1 text-sm text-slate-500">
              {isReady
                ? 'ระบบประมวลผลไฟล์เสร็จแล้ว คุณสามารถดาวน์โหลดไฟล์ลงเครื่องได้ทันที'
                : 'ระบบกำลังประมวลผลไฟล์ Excel สำหรับรายการที่เลือก โปรดรอสักครู่'}
            </BodyText>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="close export status"
          >
            <TbX className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-primary-100 bg-primary-50/60 p-3">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-lg bg-white p-2 text-primary-600 shadow-sm ring-1 ring-primary-100">
              <TbFileSpreadsheet className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <BodyText as="p" className="truncate text-sm font-semibold text-slate-900">
                  {displayState.fileLabel || displayState.fileName}
                </BodyText>
                <BodyText as="span" className="text-xs font-semibold text-primary-600">
                  {Math.round(displayState.progress)}%
                </BodyText>
              </div>
              <BodyText as="p" className="mt-1 text-xs text-slate-500">
                {isReady
                  ? `สร้างเมื่อ ${displayState.generatedAt || '-'}`
                  : 'กำลังสร้างไฟล์และเตรียมลิงก์ดาวน์โหลด'}
              </BodyText>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white ring-1 ring-primary-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${isReady ? 'bg-primary-400' : 'bg-primary-500'}`}
                  style={{ width: `${displayState.progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDownload}
          disabled={!isReady || !displayState.downloadUrl}
          className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-500 px-4 text-sm font-semibold text-primary-text shadow-sm transition hover:bg-primary-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
        >
          <TbDownload className="h-4 w-4" />
          ดาวน์โหลดไฟล์
        </button>
      </div>
    </div>
  );
};

export default function TransferHistoryView({
  summary,
  filteredItems,
  paginatedItems,
  loading,
  error,
  searchTerm,
  statusFilter,
  dateFilterVal,
  fromBranchId,
  toBranchId,
  fromWarehouseId,
  toWarehouseId,
  fromBranchOptions,
  toBranchOptions,
  fromWarehouseOptions,
  toWarehouseOptions,
  selectedIds,
  selectedCount,
  allFilteredSelected,
  selectedTransfer,
  exportState,
  currentPage,
  pageSize,
  rememberPreferences,
  onRefresh,
  onSearchTermChange,
  onStatusFilterChange,
  onDateFilterChange,
  onFromBranchChange,
  onToBranchChange,
  onFromWarehouseChange,
  onToWarehouseChange,
  onResetFilters,
  onToggleRowSelection,
  onToggleSelectAll,
  onOpenDetail,
  onCloseDetail,
  onExportSelected,
  onCloseExportPanel,
  onDownloadPreparedExport,
  onPageChange,
  onPageSizeChange,
}: TransferHistoryViewProps) {
  const activeExtraFilterCount = [
    statusFilter,
    fromBranchId,
    toBranchId,
    fromWarehouseId,
    toWarehouseId,
  ].filter((value) => value !== 'all').length;

  const columnDefs = useMemo<StockTableColumnDef<StockTransferItem>[]>(() => [
    {
      key: 'select',
      header: (
        <input
          type="checkbox"
          checked={allFilteredSelected}
          onChange={(event) => onToggleSelectAll(event.target.checked)}
          aria-label="เลือกทั้งหมด"
          className="h-4 w-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
        />
      ),
      align: 'center',
      sortable: false,
      render: (item) => (
        <div className="flex justify-center">
          <input
            type="checkbox"
            checked={selectedIds.has(item.id)}
            onClick={(event) => event.stopPropagation()}
            onChange={(event) => onToggleRowSelection(item.id, event.target.checked)}
            aria-label={`เลือก ${item.transfer_no}`}
            className="h-4 w-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
          />
        </div>
      ),
    },
    {
      key: 'transfer_no',
      header: 'เลขที่โอนย้าย',
      render: (item) => (
        <div className="flex flex-col">
          <BodyText as="span" className={`text-sm font-medium whitespace-nowrap ${item.status === 'cancelled' ? 'text-slate-500' : 'text-primary-600'}`}>
            {item.transfer_no}
          </BodyText>
          <BodyText as="span" className="text-[11px] text-gray-500">
            {getTransferTypeLabel(item.transfer_type)}
          </BodyText>
        </div>
      ),
    },
    {
      key: 'transfer_date',
      header: 'วันที่โอนย้าย',
      render: (item) => (
        <BodyText as="span" className="text-sm text-gray-950 tabular-nums whitespace-nowrap">
          {formatDate(item.transfer_date)}
        </BodyText>
      ),
    },
    {
      key: 'transfer_type',
      header: 'ประเภท',
      render: (item) => (
        <BodyText as="span" className="text-sm text-gray-700 whitespace-nowrap">
          {getTransferTypeLabel(item.transfer_type)}
        </BodyText>
      ),
    },
    {
      key: 'from_location',
      header: 'ต้นทาง',
      sortable: false,
      render: (item) => (
        <div className="flex flex-col">
          <BodyText as="span" className="text-sm font-medium text-gray-850">{item.from_warehouse_name || '-'}</BodyText>
          <BodyText as="span" className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{item.from_branch_name || '-'}</BodyText>
        </div>
      ),
    },
    {
      key: 'to_location',
      header: 'ปลายทาง',
      sortable: false,
      render: (item) => (
        <div className="flex flex-col">
          <BodyText as="span" className="text-sm font-medium text-gray-850">{item.to_warehouse_name || '-'}</BodyText>
          <BodyText as="span" className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{item.to_branch_name || '-'}</BodyText>
        </div>
      ),
    },
    {
      key: 'vehicle_count',
      header: 'จำนวนรถ',
      align: 'center',
      sortable: false,
      render: (item) => (
        <BodyText as="span" className="bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-200 shadow-sm whitespace-nowrap">
          {(item.vehicles || []).length} คัน
        </BodyText>
      ),
    },
    {
      key: 'receive_date',
      header: 'วันที่รับโอน',
      render: (item) => (
        <BodyText as="span" className="text-sm text-gray-700 tabular-nums whitespace-nowrap">
          {item.receive_date ? formatDate(item.receive_date) : '-'}
        </BodyText>
      ),
    },
    {
      key: 'approver_id',
      header: 'ผู้อนุมัติ',
      render: (item) => (
        <BodyText as="span" className="text-sm text-gray-700 whitespace-nowrap">
          {item.approver_id || '-'}
        </BodyText>
      ),
    },
    {
      key: 'status',
      header: 'สถานะโอนย้าย',
      align: 'center',
      render: (item) => <StatusBadge status={getBadgeStatus(item.status)} label={getStatusLabel(item.status)} />,
    },
    {
      key: 'tools',
      header: 'เครื่องมือ',
      align: 'center',
      sortable: false,
      render: (item) => (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpenDetail(item);
            }}
            className="w-9 h-9 rounded-lg flex items-center justify-center border bg-slate-800 border-slate-800 text-white hover:bg-slate-700 transition-all"
            title="ดูรายละเอียด"
          >
            <TbSearch className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ], [allFilteredSelected, onOpenDetail, onToggleRowSelection, onToggleSelectAll, selectedIds]);

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: ALL_COLUMN_KEYS,
      defaultVisibleKeys: DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['select', 'tools'],
      storageKey: 'stock.transfer.history.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

  const dropdownFilters = (
    <div className="grid gap-3 md:grid-cols-2">
      <HistoryFilterSelect
        label="สถานะ"
        value={statusFilter}
        options={[
          { value: 'pending', label: 'รออนุมัติ' },
          { value: 'completed', label: 'สำเร็จแล้ว' },
          { value: 'cancelled', label: 'ยกเลิก' },
        ]}
        allLabel="ทุกสถานะ"
        onChange={onStatusFilterChange}
      />
      <HistoryFilterSelect
        label="สาขาต้นทาง"
        value={fromBranchId}
        options={fromBranchOptions}
        allLabel="ทุกสาขาต้นทาง"
        onChange={onFromBranchChange}
      />
      <HistoryFilterSelect
        label="คลังต้นทาง"
        value={fromWarehouseId}
        options={fromWarehouseOptions}
        allLabel="ทุกคลังต้นทาง"
        onChange={onFromWarehouseChange}
      />
      <HistoryFilterSelect
        label="สาขาปลายทาง"
        value={toBranchId}
        options={toBranchOptions}
        allLabel="ทุกสาขาปลายทาง"
        onChange={onToBranchChange}
      />
      <HistoryFilterSelect
        label="คลังปลายทาง"
        value={toWarehouseId}
        options={toWarehouseOptions}
        allLabel="ทุกคลังปลายทาง"
        onChange={onToWarehouseChange}
      />
    </div>
  );

  const tableActions = (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex h-9 items-center px-1 text-xs font-medium text-slate-500">
        <span className="font-semibold text-slate-700">{selectedCount}/{filteredItems.length}</span>&nbsp;รายการ
      </div>
      <Button
        variant="primary"
        icon={TbDownload}
        onClick={onExportSelected}
        disabled={selectedCount === 0 || exportState.status === 'processing'}
      >
        {exportState.status === 'processing' ? 'Preparing...' : 'Export Excel'}
      </Button>
    </div>
  );

  return (
    <div className="space-y-4 p-6 md:p-8 relative min-h-0 bg-white">
      <header className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="shrink-0 min-w-0">
          <div className="flex items-center gap-2">
            <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">
              ประวัติการโอนย้ายสินค้า
            </SectionTitle>
            <BodyText as="span" className="px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-medium">
              Stock Transfer
            </BodyText>
          </div>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">
            {filteredItems.length.toLocaleString('th-TH')} รายการ · {summary.totalVehicles.toLocaleString('th-TH')} คัน
          </BodyText>
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:justify-end min-w-0">
          <StockFilterPanel
            variant="inline"
            showDateInToolbar
            dropdownId="transfer-history-filter-dropdown"
            searchTerm={searchTerm}
            onSearchChange={onSearchTermChange}
            searchPlaceholder="ค้นหาเลขที่โอนย้าย, สาขา, คลัง, เลขตัวถัง..."
            dateFrom={dateFilterVal.from || ''}
            dateTo={dateFilterVal.to || ''}
            onDateFromChange={(value) => onDateFilterChange({ from: value || null, to: dateFilterVal.to })}
            onDateToChange={(value) => onDateFilterChange({ from: dateFilterVal.from, to: value || null })}
            onReset={onResetFilters}
            checkboxSections={[]}
            dropdownExtra={dropdownFilters}
            extraActiveCount={activeExtraFilterCount}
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
            onClick={() => void onRefresh()}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition shrink-0 h-[38px]"
          >
            <TbRefresh className="h-4 w-4" />
            รีเฟรช
          </button>
        </div>
      </header>

      <section aria-labelledby="transfer-dashboard-summary-heading" className="space-y-4">
        <SectionTitle as="h2" id="transfer-dashboard-summary-heading" className="sr-only">Transfer dashboard summary</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <div onClick={() => onStatusFilterChange('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbFileDescription size={20} />} title="บิลโอนย้ายทั้งหมด" value={`${summary.totalTransfers} รายการ`} trend="บิลรายการรออนุมัติหรือเคลื่อนย้าย" trendUp={false} />
          </div>
          <div onClick={() => onStatusFilterChange('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbBuildingWarehouse size={20} />} title="จำนวนรถที่โอนย้าย" value={`${summary.totalVehicles} คัน`} trend="จำนวนรถที่เคลื่อนย้ายสะสม" trendUp={true} />
          </div>
          <div onClick={() => onStatusFilterChange('completed')} className={`cursor-pointer transition-all ${statusFilter === 'completed' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbFileCheck size={20} />} title="โอนย้ายสำเร็จ" value={`${summary.completed} รายการ`} trend="ยืนยันการรับโอนย้ายเข้าคลังแล้ว" trendUp={true} />
          </div>
          <div onClick={() => onStatusFilterChange('cancelled')} className={`cursor-pointer transition-all ${statusFilter === 'cancelled' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbBan size={20} />} title="ยกเลิกรายการ" value={`${summary.cancelled} รายการ`} trend="รายการที่ไม่สำเร็จหรือยกเลิก" trendUp={false} />
          </div>
        </div>
      </section>

      <section aria-labelledby="transfer-dashboard-table-heading">
        <SectionTitle as="h2" id="transfer-dashboard-table-heading" className="sr-only">
          Transfer dashboard table
        </SectionTitle>
        <DashboardMainTable
          title="รายการประวัติโอนย้าย"
          subtitle={`${filteredItems.length} รายการ`}
          icon={FaListUl}
          isWhiteHeader={true}
          loading={loading}
          error={error}
          data={paginatedItems}
          headerActions={tableActions}
          onRowClick={onOpenDetail}
          rowClassName={(item: StockTransferItem) =>
            item.status === 'cancelled'
              ? 'bg-red-50/10 opacity-70 grayscale-[0.2]'
              : ''
          }
          columns={visibleColumns.map((col) => ({
            header: col.header,
            key: col.key,
            sortable: col.sortable ?? !['select', 'tools', 'from_location', 'to_location', 'vehicle_count'].includes(col.key),
            align: col.align,
            headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
            render: (item: StockTransferItem, index: number) => col.render(item, index),
          }))}
          enableColumnReorder={true}
          onColumnOrderChange={handleColumnOrderChange}
          pagination={{
            currentPage,
            totalItems: filteredItems.length,
            pageSize,
            onPageChange,
            onPageSizeChange: (s) => {
              onPageSizeChange(s);
              onPageChange(1);
            },
          }}
        />
      </section>

      {selectedTransfer && (
        <TransferDocumentViewModal
          item={selectedTransfer}
          open={Boolean(selectedTransfer)}
          onClose={onCloseDetail}
        />
      )}

      <TransferExportStatusCard
        exportState={exportState}
        onClose={onCloseExportPanel}
        onDownload={onDownloadPreparedExport}
      />
    </div>
  );
}
