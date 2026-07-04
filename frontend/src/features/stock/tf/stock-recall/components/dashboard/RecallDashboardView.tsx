import React, { useMemo } from 'react';
import { TbBan, TbSearch, TbRefresh, TbArrowBackUp } from 'react-icons/tb';
import { ScrollToTop } from '@/components';
import { VoidModal, ActionSpeedDial } from '@/features/stock/components';
import {
  StockFilterPanel,
  StockColumnPicker,
  StockHistoryTable,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import type { RememberPreferenceState } from '@/features/stock/hooks/useLocalStorageState';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import type { RecallHistoryItem } from '@/regionAPI/st/st_stock_recall/types';
import { formatDateCE } from '@/features/stock/utils/formatDate';
import {
  countRecallByDoneFilter,
  recallStatusLabel,
  type RecallHistoryFilters,
} from '../../lib/recallHistoryUtils';
import RecallViewModal from '../modals/RecallViewModal';

const ALL_COLUMN_KEYS = [
  'recall_no',
  'recall_date',
  'from_branch_name',
  'processed_date',
  'created_by',
  'total_vehicles',
  'status',
  'tools',
];

const DEFAULT_VISIBLE_KEYS = [
  'recall_no',
  'recall_date',
  'from_branch_name',
  'processed_date',
  'created_by',
  'total_vehicles',
  'status',
  'tools',
];

interface RecallDashboardViewProps {
  recallHistory: RecallHistoryItem[];
  filteredHistoryItems: RecallHistoryItem[];
  paginatedHistory: RecallHistoryItem[];
  totalVehicles: number;
  filters: RecallHistoryFilters;
  rememberPreferences: RememberPreferenceState;
  historyPage: number;
  setHistoryPage: (page: number) => void;
  historyPageSize: number;
  setHistoryPageSize: (size: number) => void;
  onFilterChange: (changes: Partial<RecallHistoryFilters>) => void;
  onResetFilters: () => void;
  fetchItems: () => void;
  scrollRef: React.RefObject<HTMLDivElement>;
  modals: { void: boolean };
  setModal: (key: 'void', open: boolean) => void;
  itemToVoid: string | null;
  setItemToVoid: (value: string | null) => void;
  viewItem: RecallHistoryItem | null;
  setViewItem: (item: RecallHistoryItem | null) => void;
  handleVoid: (remark: string) => void;
  onEdit: (item: RecallHistoryItem) => void;
  userName: string;
  today: string;
}

const docStatusBadge = (status: RecallHistoryItem['status']) => {
  const label = recallStatusLabel(status);
  const styles: Record<string, string> = {
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    branch_acknowledged: 'bg-blue-50 text-blue-700 border-blue-200',
    hq_requested: 'bg-amber-50 text-amber-700 border-amber-200',
    pending: 'bg-slate-50 text-slate-600 border-slate-200',
    cancelled: 'bg-red-50 text-red-600 border-red-200',
  };
  return (
    <BodyText
      as="span"
      className={`px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${styles[status] ?? 'bg-gray-50 text-gray-500 border-gray-200'}`}
    >
      {label}
    </BodyText>
  );
};

const RecallDashboardView: React.FC<RecallDashboardViewProps> = ({
  recallHistory,
  filteredHistoryItems,
  paginatedHistory,
  totalVehicles,
  filters,
  rememberPreferences,
  historyPage,
  setHistoryPage,
  historyPageSize,
  setHistoryPageSize,
  onFilterChange,
  onResetFilters,
  fetchItems,
  scrollRef,
  modals,
  setModal,
  itemToVoid,
  setItemToVoid,
  viewItem,
  setViewItem,
  handleVoid,
  onEdit,
  userName,
  today,
}) => {
  const pendingCount = countRecallByDoneFilter(recallHistory, 'pending');
  const doneCount = countRecallByDoneFilter(recallHistory, 'done');

  const columnDefs = useMemo(
    () => [
      {
        key: 'recall_no',
        header: 'เลขที่ใบเรียกเก็บ',
        render: (item: RecallHistoryItem) => (
          <BodyText
            as="span"
            className={`text-sm font-medium whitespace-nowrap ${item.status === 'cancelled' ? 'text-slate-500' : 'text-primary-600'}`}
          >
            {item.recall_no}
          </BodyText>
        ),
      },
      {
        key: 'recall_date',
        header: 'วันที่เรียกเก็บ',
        render: (item: RecallHistoryItem) => (
          <BodyText as="span" className="text-sm text-gray-950 tabular-nums whitespace-nowrap">
            {formatDateCE(item.recall_date)}
          </BodyText>
        ),
      },
      {
        key: 'from_branch_name',
        header: 'สาขาที่เรียกเก็บ',
        render: (item: RecallHistoryItem) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">
            {item.from_branch_name}
          </BodyText>
        ),
      },
      {
        key: 'processed_date',
        header: 'วันที่ดำเนินการ',
        render: (item: RecallHistoryItem) => (
          <BodyText as="span" className="text-sm text-gray-950 tabular-nums whitespace-nowrap">
            {item.processed_date ? formatDateCE(item.processed_date) : '-'}
          </BodyText>
        ),
      },
      {
        key: 'created_by',
        header: 'ผู้ทำรายการ',
        render: (item: RecallHistoryItem) => (
          <BodyText
            as="span"
            className={`text-sm font-medium whitespace-nowrap ${item.status === 'cancelled' ? 'text-gray-400' : 'text-gray-950'}`}
          >
            {item.created_by}
          </BodyText>
        ),
      },
      {
        key: 'total_vehicles',
        header: 'จำนวนรถ',
        render: (item: RecallHistoryItem) => (
          <BodyText as="span" className="text-sm font-medium text-gray-800 tabular-nums whitespace-nowrap">
            {item.total_vehicles} คัน
          </BodyText>
        ),
      },
      {
        key: 'status',
        header: 'สถานะ',
        render: (item: RecallHistoryItem) => docStatusBadge(item.status),
      },
      {
        key: 'tools',
        header: 'เครื่องมือ',
        render: (item: RecallHistoryItem) => (
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setViewItem(item);
              }}
              className="w-9 h-9 rounded-lg flex items-center justify-center border bg-slate-800 border-slate-800 text-white hover:bg-slate-700 transition-all"
              title="ดูรายละเอียด"
            >
              <TbSearch className="w-4 h-4" />
            </button>
            {item.status !== 'cancelled' && item.status !== 'completed' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setItemToVoid(item.recall_no);
                  setModal('void', true);
                }}
                className="w-9 h-9 rounded-lg flex items-center justify-center border border-slate-200 bg-white text-slate-400 hover:border-rose-300 hover:text-rose-500 transition-all"
                title="ยกเลิกใบเรียกเก็บ"
              >
                <TbBan className="w-4 h-4" />
              </button>
            )}
          </div>
        ),
      },
    ],
    [setViewItem, setItemToVoid, setModal],
  );

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: ALL_COLUMN_KEYS,
      defaultVisibleKeys: DEFAULT_VISIBLE_KEYS,
      storageKey: 'stock.recall.history.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

  const doneFilterSections = [
    {
      key: 'doneFilter',
      label: 'สถานะดำเนินการ',
      options: [
        { value: 'pending', label: `ยังไม่ดำเนินการ (${pendingCount})` },
        { value: 'done', label: `ดำเนินการแล้ว (${doneCount})` },
      ],
      selected: [filters.doneFilter],
      onChange: (next: string[]) => {
        if (next.length === 0) {
          onFilterChange({ doneFilter: 'pending' });
          return;
        }
        const toggled = next.find((v) => v !== filters.doneFilter) ?? next[next.length - 1];
        onFilterChange({ doneFilter: toggled as RecallHistoryFilters['doneFilter'] });
      },
      alwaysShow: true,
    },
  ];

  return (
    <div className="space-y-4 p-6 md:p-8 relative min-h-0 bg-white">
      <header className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="shrink-0 min-w-0">
          <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">
            ประวัติการเรียกเก็บรถเข้าสำนักงานใหญ่
          </SectionTitle>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">
            {filteredHistoryItems.length.toLocaleString('th-TH')} รายการ · {totalVehicles.toLocaleString('th-TH')} คัน
          </BodyText>
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:justify-end min-w-0">
          <StockFilterPanel
            variant="inline"
            showDateInToolbar
            dropdownId="recall-history-filter-dropdown"
            searchTerm={filters.searchTerm}
            onSearchChange={(v) => onFilterChange({ searchTerm: v })}
            dateFrom={filters.dateFrom}
            dateTo={filters.dateTo}
            onDateFromChange={(v) => onFilterChange({ dateFrom: v })}
            onDateToChange={(v) => onFilterChange({ dateTo: v })}
            onReset={onResetFilters}
            checkboxSections={doneFilterSections}
            extraActiveCount={filters.doneFilter === 'done' ? 1 : 0}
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
            onClick={() => fetchItems()}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition shrink-0 h-[38px]"
          >
            <TbRefresh className="h-4 w-4" />
            รีเฟรช
          </button>
        </div>
      </header>

      <StockHistoryTable
        title="รายการประวัติการเรียกเก็บรถ"
        subtitle={`${filteredHistoryItems.length} รายการ`}
        icon={TbArrowBackUp}
        data={paginatedHistory}
        visibleColumns={visibleColumns}
        onColumnOrderChange={handleColumnOrderChange}
        onRowClick={(item) => setViewItem(item)}
        rowClassName={(item) =>
          item.status === 'cancelled' ? 'bg-red-50/20 opacity-70' : ''
        }
        pagination={{
          currentPage: historyPage,
          totalItems: filteredHistoryItems.length,
          pageSize: historyPageSize,
          onPageChange: setHistoryPage,
          onPageSizeChange: (size) => {
            setHistoryPageSize(size);
            setHistoryPage(1);
          },
        }}
      />

      <RecallViewModal
        open={!!viewItem}
        item={viewItem}
        onClose={() => setViewItem(null)}
        onEdit={onEdit}
      />

      <VoidModal
        open={modals.void}
        onClose={() => {
          setModal('void', false);
          setItemToVoid(null);
        }}
        onConfirm={handleVoid}
        docNo={itemToVoid || ''}
        docType="ใบเรียกเก็บรถ"
        title="ยกเลิกใบเรียกเก็บ"
        requestedBy={userName}
        voidDate={today}
      />
      <ScrollToTop containerRef={scrollRef} />
      <ActionSpeedDial onAction={() => {}} />
    </div>
  );
};

export default RecallDashboardView;
