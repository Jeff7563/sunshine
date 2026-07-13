import React, { useMemo } from 'react';
import { FaCheck } from 'react-icons/fa6';
import { TbChecklist, TbClockBolt, TbFolder, TbTrash } from 'react-icons/tb';
import {
  StockHistoryTable,
  StockFilterPanel,
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import type { RecallVehicle } from '@/regionAPI/st/st_stock_recall/types';
import type { StockStatus } from '@/regionAPI/st/st_stock_shared/types';
import { useRememberPreference, useLocalStorageState } from '@/regionAPI/shared/useLocalStorageState';
import { BodyText } from '@/components/data-display/Typography';
import {
  buildRecallStatusFilterOptions,
  matchesRecallFieldFilters,
  matchesRecallWarehouseFilters,
  recallStockStatusLabel,
} from '@/regionAPI/st/st_stock_recall/utils/recallStockStatus';

const RECALL_ALL_COLUMN_KEYS = [
  'select', 'chassis_no', 'engine_no', 'license_plate', 'brand_name',
  'model_name', 'color_name', 'warehouse_id', 'aging_days', 'stock_status', 'status_date',
];
const RECALL_DEFAULT_VISIBLE_KEYS = [...RECALL_ALL_COLUMN_KEYS];
interface SelectionSummary {
  count: number;
  avgAging: number;
  warehouses: string[];
}

interface RecallStockTableProps {
  vehicles: RecallVehicle[];
  filteredVehicles: RecallVehicle[];
  paginatedVehicles: RecallVehicle[];
  selectedIds: Set<number>;
  setSelectedIds: React.Dispatch<React.SetStateAction<Set<number>>>;
  selectionSummary: SelectionSummary | null;
  vehicleSearch: string;
  setVehicleSearch: (val: string) => void;
  agingSort: 'asc' | 'desc' | 'none';
  setAgingSort: (val: 'asc' | 'desc' | 'none') => void;
  dateSort: 'asc' | 'desc' | 'none';
  setDateSort: (val: 'asc' | 'desc' | 'none') => void;
  vehiclePage: number;
  setVehiclePage: (page: number) => void;
  vehiclePageSize: number;
  setVehiclePageSize: (size: number) => void;
  onConfirmSelection: () => void;
  onRemoveManualVehicle?: (id: number) => void;
  isReadOnly?: boolean;
}

const agingBadge = (days: number) => {
  if (days > 180) return <BodyText as="span" className="px-3 py-1.5 rounded-full text-sm font-medium bg-gray-50 text-gray-400 border border-gray-200 uppercase tracking-tighter">DEAD STOCK ({days} วัน)</BodyText>;
  if (days > 90) return <BodyText as="span" className="px-3 py-1.5 rounded-full text-sm font-medium bg-primary-50 text-primary-600 border border-primary-200 uppercase tracking-tighter">{days} วัน</BodyText>;
  return <BodyText as="span" className="px-3 py-1.5 rounded-full text-sm font-medium bg-gray-50 text-gray-500 border border-gray-100 uppercase tracking-tighter">{days} วัน</BodyText>;
};

const statusBadge = (status: StockStatus) => {
  const label = recallStockStatusLabel(status);
  const styles: Record<string, string> = {
    'พร้อมขาย': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    'เทิร์น': 'bg-amber-50 text-amber-700 border-amber-100',
    'ยึด': 'bg-red-50 text-red-600 border-red-100',
    'จองแล้ว': 'bg-blue-50 text-blue-600 border-blue-100',
    'ขายแล้ว': 'bg-slate-50 text-slate-500 border-slate-200',
  };
  return (
    <BodyText as="span" className={`px-3 py-1 rounded text-xs font-semibold border uppercase shadow-sm whitespace-nowrap ${styles[label] ?? 'bg-gray-50 text-gray-400 border-gray-200'}`}>
      {label}
    </BodyText>
  );
};

const conditionBadge = (condition?: string) => {
  const base = "px-2.5 py-1 rounded text-sm font-semibold shadow-sm whitespace-nowrap";
  if (condition === 'ใหม่' || condition === 'รถใหม่') return <BodyText as="span" className={`${base} bg-primary-600 text-white px-3 py-1.5`}>รถใหม่</BodyText>;
  return <BodyText as="span" className={`${base} bg-slate-500 text-white px-3 py-1.5`}>มือสอง</BodyText>;
};

const RecallStockTable = ({
  vehicles, filteredVehicles, paginatedVehicles: _paginatedVehicles,
  selectedIds, setSelectedIds, selectionSummary,
  vehicleSearch, setVehicleSearch,
  agingSort, setAgingSort, dateSort, setDateSort,
  vehiclePage, setVehiclePage, vehiclePageSize, setVehiclePageSize,
  onConfirmSelection,
  onRemoveManualVehicle,
  isReadOnly = false,
}: RecallStockTableProps) => {
  const rememberPreferences = useRememberPreference('stock.recall.form.remember');
  const [selectedBrandFilters, setSelectedBrandFilters] = useLocalStorageState('stock.recall.form.brand', [] as string[], { enabled: rememberPreferences.enabled });
  const [selectedModelFilters, setSelectedModelFilters] = useLocalStorageState('stock.recall.form.model', [] as string[], { enabled: rememberPreferences.enabled });
  const [selectedColorFilters, setSelectedColorFilters] = useLocalStorageState('stock.recall.form.color', [] as string[], { enabled: rememberPreferences.enabled });
  const [selectedStatusFilters, setSelectedStatusFilters] = useLocalStorageState('stock.recall.form.status', [] as string[], { enabled: rememberPreferences.enabled });
  const [selectedWarehouseFilters, setSelectedWarehouseFilters] = useLocalStorageState('stock.recall.form.warehouse', [] as string[], { enabled: rememberPreferences.enabled });

  const filterSource = useMemo(() => vehicles.filter((v) => !v.is_manual), [vehicles]);

  const brandOptions = useMemo(() => {
    const names = Array.from(new Set(filterSource.map((v) => v.brand_name).filter((n) => n && n !== '-' && n !== 'Unknown')));
    return names.sort().map((n) => ({ value: n, label: n }));
  }, [filterSource]);

  const modelOptions = useMemo(() => {
    const names = Array.from(new Set(filterSource.map((v) => v.model_name).filter((n) => n && n !== '-' && n !== 'Unknown')));
    return names.sort().map((n) => ({ value: n, label: n }));
  }, [filterSource]);

  const colorOptions = useMemo(() => {
    const names = Array.from(new Set(filterSource.map((v) => v.color_name).filter((n) => n && n !== '-')));
    return names.sort().map((n) => ({ value: n, label: n }));
  }, [filterSource]);

  const warehouseOptions = useMemo(() => {
    const ids = Array.from(new Set(filterSource.map((v) => v.warehouse_id).filter((id) => id && id !== '-')));
    return ids.map((id) => ({
      value: id,
      label: `${id} - ${filterSource.find((v) => v.warehouse_id === id)?.warehouse_name ?? id}`,
    }));
  }, [filterSource]);

  const statusOptions = useMemo(
    () => buildRecallStatusFilterOptions(filterSource),
    [filterSource],
  );

  const tableFilteredVehicles = useMemo(
    () =>
      filteredVehicles.filter(
        (v) =>
          matchesRecallFieldFilters(v.brand_name, selectedBrandFilters) &&
          matchesRecallFieldFilters(v.model_name, selectedModelFilters) &&
          matchesRecallFieldFilters(v.color_name, selectedColorFilters) &&
          matchesRecallFieldFilters(v.stock_status, selectedStatusFilters) &&
          matchesRecallWarehouseFilters(v.warehouse_id, selectedWarehouseFilters),
      ),
    [filteredVehicles, selectedBrandFilters, selectedModelFilters, selectedColorFilters, selectedStatusFilters, selectedWarehouseFilters],
  );

  const paginated = tableFilteredVehicles.slice(
    (vehiclePage - 1) * vehiclePageSize,
    vehiclePage * vehiclePageSize,
  );

  const handleResetFilters = () => {
    setVehicleSearch('');
    setSelectedBrandFilters([]);
    setSelectedModelFilters([]);
    setSelectedColorFilters([]);
    setSelectedStatusFilters([]);
    setSelectedWarehouseFilters([]);
    setVehiclePage(1);
  };

  const toggleSelected = (id: number) => {
    if (isReadOnly) return;
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  const columnDefs = useMemo(
    () => [
      {
        key: 'select',
        header: 'เลือก',
        align: 'center' as const,
        width: '56px',
        sortable: false,
        render: (v: RecallVehicle) => {
          const isSelected = selectedIds.has(v.id);
          return (
            <div className={`w-5 h-5 mx-auto rounded border flex items-center justify-center transition-all ${isSelected ? 'bg-primary-500 border-primary-500 text-white shadow-sm' : 'border-zinc-300 bg-white'} ${isReadOnly && isSelected ? 'opacity-50' : ''}`}>
              {isSelected && <FaCheck size={8} />}
            </div>
          );
        },
      },
      {
        key: 'chassis_no',
        header: 'เลขตัวถัง',
        render: (v: RecallVehicle) => (
          <div className="flex items-center gap-2 font-semibold text-primary-600 tracking-tight text-xs tabular-nums">
            {v.chassis_no}
            {v.is_manual && (
              <BodyText as="span" className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                นอกระบบ
              </BodyText>
            )}
          </div>
        ),
      },
      {
        key: 'engine_no',
        header: 'เลขเครื่อง',
        render: (v: RecallVehicle) => <span className="font-semibold text-zinc-600 text-xs tabular-nums">{v.engine_no}</span>,
      },
      {
        key: 'license_plate',
        header: 'เลขทะเบียน',
        render: (v: RecallVehicle) => <span className="font-semibold text-zinc-700 text-xs">{v.license_plate || '-'}</span>,
      },
      {
        key: 'brand_name',
        header: 'ยี่ห้อ',
        render: (v: RecallVehicle) => (
          <div className="flex items-center gap-2">
            {conditionBadge(v.condition)}
            <BodyText as="span" className="text-xs font-medium text-zinc-800">{v.brand_name}</BodyText>
          </div>
        ),
      },
      {
        key: 'model_name',
        header: 'รุ่นสินค้าย่อย',
        render: (v: RecallVehicle) => <span className="text-xs font-semibold text-zinc-800">{v.model_name}</span>,
      },
      {
        key: 'color_name',
        header: 'สีรถ',
        render: (v: RecallVehicle) => <span className="text-xs font-semibold text-zinc-600 uppercase">{v.color_name}</span>,
      },
      {
        key: 'warehouse_id',
        header: 'คลังสินค้า',
        align: 'center' as const,
        render: (v: RecallVehicle) => <span className="text-xs font-semibold text-zinc-600 tabular-nums">{v.warehouse_id}</span>,
      },
      {
        key: 'aging_days',
        header: 'จำนวนวันที่รถอยู่สต็อก',
        align: 'center' as const,
        render: (v: RecallVehicle) => agingBadge(v.aging_days),
      },
      {
        key: 'stock_status',
        header: 'สถานะ',
        align: 'center' as const,
        render: (v: RecallVehicle) => statusBadge(v.stock_status),
      },
      {
        key: 'status_date',
        header: 'วันที่ปิด/วันที่โอน',
        align: 'center' as const,
        render: (v: RecallVehicle) => (
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-zinc-600 tabular-nums">
            {v.status_date || '-'}
            {v.is_manual && !isReadOnly && onRemoveManualVehicle && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onRemoveManualVehicle(v.id); }}
                className="p-1 text-red-500 hover:bg-red-50 rounded"
                title="ลบรายการนอกระบบ"
              >
                <TbTrash size={14} />
              </button>
            )}
          </div>
        ),
      },
    ],
    [selectedIds, isReadOnly, onRemoveManualVehicle],
  );

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: RECALL_ALL_COLUMN_KEYS,
      defaultVisibleKeys: RECALL_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['select'],
      storageKey: 'stock.recall.form.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

  const sortKey = agingSort !== 'none' ? 'aging_days' : dateSort !== 'none' ? 'status_date' : null;
  const sortDirection = agingSort !== 'none' ? agingSort : dateSort !== 'none' ? dateSort : null;
  const handleSortChange = (key: string) => {
    if (key === 'aging_days') {
      setDateSort('none');
      setAgingSort(agingSort === 'desc' ? 'asc' : agingSort === 'asc' ? 'none' : 'desc');
    } else if (key === 'status_date') {
      setAgingSort('none');
      setDateSort(dateSort === 'desc' ? 'asc' : dateSort === 'asc' ? 'none' : 'desc');
    }
  };

  return (
    <div className="space-y-4 group/table relative">
      <StockFilterPanel
        variant="bar"
        dropdownId="recall-stock-table-filter"
        searchTerm={vehicleSearch}
        onSearchChange={(v) => {
          setVehicleSearch(v);
          setVehiclePage(1);
        }}
        searchPlaceholder="ค้นหาเลขตัวถัง, ทะเบียน..."
        dateFrom=""
        dateTo=""
        onDateFromChange={() => {}}
        onDateToChange={() => {}}
        showDateInToolbar={false}
        checkboxSections={[
          {
            key: 'brand',
            label: 'ยี่ห้อ',
            options: brandOptions,
            selected: selectedBrandFilters,
            onChange: (next) => {
              setSelectedBrandFilters(next);
              setVehiclePage(1);
            },
            alwaysShow: true,
          },
          {
            key: 'model',
            label: 'รุ่นสินค้าย่อย',
            options: modelOptions,
            selected: selectedModelFilters,
            onChange: (next) => {
              setSelectedModelFilters(next);
              setVehiclePage(1);
            },
            alwaysShow: true,
          },
          {
            key: 'color',
            label: 'สีรถ',
            options: colorOptions,
            selected: selectedColorFilters,
            onChange: (next) => {
              setSelectedColorFilters(next);
              setVehiclePage(1);
            },
            alwaysShow: true,
          },
          {
            key: 'stock_status',
            label: 'สถานะรถ',
            options: statusOptions,
            selected: selectedStatusFilters,
            onChange: (next) => {
              setSelectedStatusFilters(next);
              setVehiclePage(1);
            },
            alwaysShow: true,
          },
          {
            key: 'warehouse',
            label: 'คลัง',
            options: warehouseOptions,
            selected: selectedWarehouseFilters,
            onChange: (next) => {
              setSelectedWarehouseFilters(next);
              setVehiclePage(1);
            },
            alwaysShow: true,
          },
        ]}
        onReset={handleResetFilters}
        rememberOptions={{
          enabled: rememberPreferences.enabled,
          onChange: rememberPreferences.setEnabled,
          label: 'จำค่าตัวกรอง/คอลัมน์',
        }}
        extraActions={
          <div className="shrink-0">
            <StockColumnPicker
              {...columnPickerProps}
              rememberOptions={{
                enabled: rememberPreferences.enabled,
                onChange: rememberPreferences.setEnabled,
                label: 'จำค่าคอลัมน์ของหน้านี้',
              }}
            />
          </div>
        }
      />

      {selectionSummary && !isReadOnly && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-white border border-slate-200 rounded-xl shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary-50 border border-primary-100 text-sm">
              <TbChecklist className="text-primary-600 shrink-0" size={16} />
              <span className="text-slate-600">เลือกแล้ว</span>
              <span className="font-bold text-primary-700 tabular-nums">{selectionSummary.count} คัน</span>
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm">
              <TbClockBolt className="text-slate-500 shrink-0" size={16} />
              <span className="text-slate-600">เฉลี่ยค้าง</span>
              <span className="font-bold text-slate-800 tabular-nums">{selectionSummary.avgAging} วัน</span>
            </span>
            {selectionSummary.warehouses.length > 0 && (
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm min-w-0">
                <TbFolder className="text-slate-500 shrink-0" size={16} />
                <span className="text-slate-600 shrink-0">คลัง</span>
                <span className="font-semibold text-slate-800 truncate max-w-[180px]" title={selectionSummary.warehouses.join(', ')}>
                  {selectionSummary.warehouses.join(', ')}
                </span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              ล้างการเลือก
            </button>
            <button
              type="button"
              onClick={onConfirmSelection}
              className="px-5 py-2 text-sm font-semibold text-primary-text bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors"
            >
              ยืนยันรายการ
            </button>
          </div>
        </div>
      )}

      <StockHistoryTable
        data={paginated}
        visibleColumns={visibleColumns}
        onColumnOrderChange={handleColumnOrderChange}
        onRowClick={isReadOnly ? undefined : (v) => toggleSelected(v.id)}
        rowClassName={(v) => selectedIds.has(v.id) ? 'bg-primary-50/40' : ''}
        emptyMessage="ไม่พบรถในคลัง"
        controlledSort={{ sortKey, sortDirection, onSortChange: handleSortChange }}
        pagination={{
          currentPage: vehiclePage,
          totalItems: tableFilteredVehicles.length,
          pageSize: vehiclePageSize,
          onPageChange: setVehiclePage,
          onPageSizeChange: (size) => {
            setVehiclePageSize(size);
            setVehiclePage(1);
          },
        }}
      />
    </div>
  );
};

export default RecallStockTable;
