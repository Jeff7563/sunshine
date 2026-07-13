import { useMemo } from 'react';
import { FaListUl } from 'react-icons/fa6';
import {
  TbBan,
  TbBuildingWarehouse,
  TbDownload,
  TbFileCheck,
  TbFileDescription,
  TbRefresh,
  TbSearch,
} from 'react-icons/tb';
import { Button, DashboardMainTable, StatusBadge } from '@/components';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { formatDate } from '@/regionAPI/shared/formatDate';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import type { RememberPreferenceState } from '@/regionAPI/shared/useLocalStorageState';
import {
  StockColumnPicker,
  StockFilterPanel,
  useStockTableColumns,
  type StockTableColumnDef,
} from '@/features/stock/components/dashboard';
import type { StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';
import { TransferDocumentViewModal } from '../inquiry/LifecycleDetailModal';
import { getTransferTypeLabel, getTransferStatusLabel as getStatusLabel } from '@/regionAPI/st/st_stock_transfer/utils/transferStatusLabels';
import HistoryFilterSelect from './HistoryFilterSelect';
import TransferExportStatusCard, { type TransferHistoryExportState } from './TransferExportStatusCard';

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

