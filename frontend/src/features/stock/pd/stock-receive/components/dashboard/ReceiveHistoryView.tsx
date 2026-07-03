import React, { useMemo, useState, useCallback } from 'react';
import { TbBan, TbSearch, TbRefresh, TbTruckDelivery } from 'react-icons/tb';
import { DashboardMainTable, ColumnVisibilitySelector } from '@/components';
import { StockFilterPanel } from '@/features/stock/components/dashboard/StockFilterPanel';
import ReceiveCancelModal from '../modals/ReceiveCancelModal';
import { formatDate } from '@/utils/format';
import type { StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import type { ReceiveHistoryFilters, ReceiveHistoryRow, FilterOptionItem } from '../../lib/receiveHistoryUtils';

const ALL_COLUMN_KEYS = [
  'receive_id',
  'receive_date',
  'chassis_no',
  'brand',
  'model_desc',
  'sub_model',
  'color',
  'delivery_no',
  'creditor_name',
  'condition',
  'vehicle_source',
  'source_from',
  'status',
  'tools',
];

const DEFAULT_VISIBLE_KEYS = [
  'receive_id',
  'receive_date',
  'chassis_no',
  'brand',
  'model_desc',
  'sub_model',
  'color',
  'creditor_name',
  'status',
  'tools',
];

export interface ReceiveHistoryViewProps {
  stats: {
    totalVehicles: number;
    totalBills: number;
  };
  filteredRows: ReceiveHistoryRow[];
  paginatedRows: ReceiveHistoryRow[];
  filters: ReceiveHistoryFilters;
  filterOptions: {
    brandOptions: string[];
    sourceOptions: FilterOptionItem[];
    categoryOptions: FilterOptionItem[];
    conditionOptions: string[];
  };
  sortKey: string | null;
  sortDirection: 'asc' | 'desc';
  onSortChange: (key: string) => void;
  currentPage: number;
  pageSize: number;
  voidModalOpen: boolean;
  itemToVoid: StockReceiveItem | null;
  userName: string;
  statusBadge: (item: StockReceiveItem) => React.ReactNode;
  onRefresh: () => void;
  onFilterChange: (changes: Partial<ReceiveHistoryFilters>) => void;
  onResetFilters: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onRowClick: (row: ReceiveHistoryRow) => void;
  onView: (item: StockReceiveItem) => void;
  onCancelClick: (e: React.MouseEvent, item: StockReceiveItem) => void;
  onVoidClose: () => void;
  onVoidConfirm: (reason: string) => void;
}

export default function ReceiveHistoryView({
  stats,
  filteredRows,
  paginatedRows,
  filters,
  filterOptions,
  sortKey,
  sortDirection,
  onSortChange,
  currentPage,
  pageSize,
  voidModalOpen,
  itemToVoid,
  userName,
  statusBadge,
  onRefresh,
  onFilterChange,
  onResetFilters,
  onPageChange,
  onPageSizeChange,
  onRowClick,
  onView,
  onCancelClick,
  onVoidClose,
  onVoidConfirm,
}: ReceiveHistoryViewProps) {
  const [visibleKeys, setVisibleKeys] = useState<string[]>([...DEFAULT_VISIBLE_KEYS]);
  const [columnOrder, setColumnOrder] = useState<string[]>([...ALL_COLUMN_KEYS]);

  const columnDefs = useMemo(
    () => [
      {
        key: 'receive_id',
        header: 'เลขที่ใบรับรถ',
        render: (row: ReceiveHistoryRow) => (
          <BodyText
            as="span"
            className={`text-sm font-medium whitespace-nowrap ${row.receiveItem.status === 'cancelled' ? 'text-slate-500' : 'text-primary-600'}`}
          >
            {row.receiveItem.receive_id || '-'}
          </BodyText>
        ),
      },
      {
        key: 'receive_date',
        header: 'วันที่รับ',
        render: (row: ReceiveHistoryRow) => (
          <BodyText as="span" className="text-sm text-gray-950 tabular-nums whitespace-nowrap">
            {formatDate(row.receiveItem.receive_date)}
          </BodyText>
        ),
      },
      {
        key: 'chassis_no',
        header: 'เลขตัวถัง',
        render: (row: ReceiveHistoryRow) => (
          <BodyText as="span" className="text-sm font-medium text-slate-800 uppercase whitespace-nowrap">
            {row.vehicle.chassis_no || '-'}
          </BodyText>
        ),
      },
      {
        key: 'brand',
        header: 'ยี่ห้อ',
        render: (row: ReceiveHistoryRow) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">{row.vehicle.brand || '-'}</BodyText>
        ),
      },
      {
        key: 'model_desc',
        header: 'รุ่นรถ',
        render: (row: ReceiveHistoryRow) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">{row.vehicle.model_desc || '-'}</BodyText>
        ),
      },
      {
        key: 'sub_model',
        header: 'รุ่นย่อย',
        render: (row: ReceiveHistoryRow) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">{row.vehicle.sub_model || '-'}</BodyText>
        ),
      },
      {
        key: 'color',
        header: 'สี',
        render: (row: ReceiveHistoryRow) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">{row.vehicle.color || '-'}</BodyText>
        ),
      },
      {
        key: 'delivery_no',
        header: 'เลขที่ใบส่งสินค้า',
        render: (row: ReceiveHistoryRow) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">{row.receiveItem.delivery_no || '-'}</BodyText>
        ),
      },
      {
        key: 'creditor_name',
        header: 'ผู้จำหน่าย',
        render: (row: ReceiveHistoryRow) => (
          <BodyText as="span" className="text-sm text-gray-950 truncate max-w-[200px]" title={row.receiveItem.creditor_name}>
            {row.receiveItem.creditor_name || '-'}
          </BodyText>
        ),
      },
      {
        key: 'condition',
        header: 'ประเภทรถ',
        render: (row: ReceiveHistoryRow) => (
          <BodyText as="span" className="text-sm text-gray-700 whitespace-nowrap">
            {row.receiveItem.condition || row.vehicle.condition || '-'}
          </BodyText>
        ),
      },
      {
        key: 'vehicle_source',
        header: 'แหล่งที่มา',
        render: (row: ReceiveHistoryRow) => (
          <BodyText as="span" className="text-sm text-gray-700 whitespace-nowrap">
            {row.vehicle.vehicle_source || row.receiveItem.vehicle_source || '-'}
          </BodyText>
        ),
      },
      {
        key: 'source_from',
        header: 'หมวด',
        render: (row: ReceiveHistoryRow) => (
          <BodyText as="span" className="text-sm text-gray-700 whitespace-nowrap">
            {row.vehicle.source_from || row.receiveItem.source_from || '-'}
          </BodyText>
        ),
      },
      {
        key: 'status',
        header: 'สถานะ',
        render: (row: ReceiveHistoryRow) => statusBadge(row.receiveItem),
      },
      {
        key: 'tools',
        header: 'เครื่องมือ',
        render: (row: ReceiveHistoryRow) => {
          const item = row.receiveItem;
          return (
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onView(item);
                }}
                className="w-9 h-9 rounded-lg flex items-center justify-center border bg-slate-800 border-slate-800 text-white hover:bg-slate-700 transition-all"
                title="ดูรายละเอียด"
              >
                <TbSearch className="w-4 h-4" />
              </button>
              {item.status !== 'cancelled' && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCancelClick(e, item);
                  }}
                  className="w-9 h-9 rounded-lg flex items-center justify-center border border-slate-200 bg-white text-slate-400 hover:border-rose-300 hover:text-rose-500 transition-all"
                  title="ยกเลิกรายการ"
                >
                  <TbBan className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        },
      },
    ],
    [onView, onCancelClick, statusBadge],
  );

  const columnDefMap = useMemo(
    () => Object.fromEntries(columnDefs.map((c) => [c.key, c])),
    [columnDefs],
  );

  const visibleColumns = useMemo(() => {
    const visibleSet = new Set(visibleKeys);
    return columnOrder
      .filter((key) => visibleSet.has(key) && columnDefMap[key])
      .map((key) => columnDefMap[key]!);
  }, [columnOrder, visibleKeys, columnDefMap]);

  const handleColumnOrderChange = useCallback((orderedKeys: string[]) => {
    setColumnOrder((prev) => {
      const hidden = prev.filter((k) => !orderedKeys.includes(k));
      return [...orderedKeys, ...hidden];
    });
  }, []);

  const checkboxSections = [
    {
      key: 'conditions',
      label: 'ประเภทรถ',
      options: filterOptions.conditionOptions,
      selected: filters.conditions,
      onChange: (conditions: string[]) => onFilterChange({ conditions }),
      alwaysShow: true,
    },
    {
      key: 'brands',
      label: 'ยี่ห้อ',
      options: filterOptions.brandOptions,
      selected: filters.brands,
      onChange: (brands: string[]) => onFilterChange({ brands }),
      alwaysShow: true,
    },
    {
      key: 'sources',
      label: 'แหล่งที่มา',
      options: filterOptions.sourceOptions,
      selected: filters.sources,
      onChange: (sources: string[]) => onFilterChange({ sources }),
      alwaysShow: true,
    },
    {
      key: 'categories',
      label: 'หมวด',
      options: filterOptions.categoryOptions,
      selected: filters.categories,
      onChange: (categories: string[]) => onFilterChange({ categories }),
      alwaysShow: true,
    },
  ];

  return (
    <div className="space-y-4 p-6 md:p-8 relative min-h-0 bg-white">
      <header className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="shrink-0 min-w-0">
          <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">
            ประวัติการรับเข้าสต็อก
          </SectionTitle>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">
            {filteredRows.length.toLocaleString('th-TH')} คัน · {stats.totalBills.toLocaleString('th-TH')} ใบ
          </BodyText>
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:justify-end min-w-0">
          <StockFilterPanel
            variant="inline"
            showDateInToolbar
            dropdownId="receive-history-filter-dropdown"
            searchTerm={filters.searchTerm}
            onSearchChange={(v) => onFilterChange({ searchTerm: v })}
            dateFrom={filters.dateFrom}
            dateTo={filters.dateTo}
            onDateFromChange={(v) => onFilterChange({ dateFrom: v })}
            onDateToChange={(v) => onFilterChange({ dateTo: v })}
            onReset={onResetFilters}
            checkboxSections={checkboxSections}
            extraActions={
              <ColumnVisibilitySelector
                layout="triple"
                columns={columnDefs.filter((c) => c.key !== 'tools').map((c) => ({ key: c.key, header: c.header }))}
                visibleKeys={visibleKeys.filter((k) => k !== 'tools')}
                onChange={(keys) => setVisibleKeys([...keys, 'tools'])}
                buttonClassName="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-[13px] font-medium hover:bg-slate-50 transition-colors shadow-sm"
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

      <DashboardMainTable
        title="รายการรับรถ"
        subtitle={`${filteredRows.length} คัน`}
        icon={TbTruckDelivery}
        isWhiteHeader
        data={paginatedRows}
        onRowClick={onRowClick}
        enableColumnReorder
        onColumnOrderChange={handleColumnOrderChange}
        controlledSort={{
          sortKey,
          sortDirection: sortKey ? sortDirection : null,
          onSortChange,
        }}
        rowClassName={(row: ReceiveHistoryRow) =>
          row.receiveItem.status === 'cancelled' ? 'bg-red-50/20 opacity-70' : ''
        }
        columns={visibleColumns.map((col) => ({
          header: col.header,
          key: col.key,
          sortable: col.key !== 'tools',
          headerClassName: 'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
          render: col.render,
        }))}
        pagination={{
          currentPage,
          totalItems: filteredRows.length,
          pageSize,
          onPageChange,
          onPageSizeChange: (s) => {
            onPageSizeChange(s);
            onPageChange(1);
          },
        }}
      />

      <ReceiveCancelModal
        open={voidModalOpen}
        onClose={onVoidClose}
        onConfirm={onVoidConfirm}
        item={itemToVoid}
        requestedBy={userName}
        voidDate={formatDate(new Date().toISOString())}
      />
    </div>
  );
}
