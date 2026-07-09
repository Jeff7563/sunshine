import { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import { TbCar, TbTrash } from 'react-icons/tb';
import { FaCheck } from 'react-icons/fa6';
import { BodyText } from '@/components/data-display/Typography';
import {
  StockFilterPanel,
  StockColumnPicker,
  StockHistoryTable,
} from '@/features/stock/components/dashboard';
import { useStockTableColumns } from '@/regionAPI/hooks';

interface Vehicle {
  id: number;
  chassis_no: string;
  brand: string;
  model_desc?: string;
  model_name?: string;
  color: string;
  type_code?: string;
  engine_size?: string;
  condition: string;
  transfer_status?: string;
  from_warehouse_id?: number;
  to_warehouse_id?: number;
  contract_no?: string;
  warehouse_id?: number;
  [key: string]: any;
}

type VehicleRow = Vehicle & { _isSelected: boolean };

interface TransferVehicleSelectionProps<T extends Vehicle> {
  sourceVehicles?: T[];
  targetVehicles: T[];
  searchTerm?: string;
  onSearchChange?: (value: string) => void;
  moveItemToTarget?: (id: number) => void;
  moveItemToSource?: (id: number) => void;
  warehouses?: { id: number; warehouse_name?: string }[];
  fromWarehouseName?: string;
  toWarehouseName?: string;
  fromBranchName?: string;
  toBranchName?: string;
  onAddVehicles?: () => void;
  isReadOnly?: boolean;
}

const ALL_COLUMN_KEYS = [
  'select',
  'chassis_no',
  'from_warehouse_id',
  'brand',
  'model_name',
  'color',
  'type_code',
  'engine_size',
  'condition',
  'transfer_status',
];

const DEFAULT_VISIBLE_KEYS = [
  'select',
  'chassis_no',
  'from_warehouse_id',
  'brand',
  'model_name',
  'color',
  'type_code',
  'engine_size',
  'condition',
  'transfer_status',
];

const matchesCheckbox = (selected: string[], value: string | undefined) => {
  if (selected.length === 0) return true;
  return selected.includes(value || '');
};

const transferStatusLabel = (v: VehicleRow) => {
  if (v._isSelected) return 'เตรียมโอนย้าย';
  const isPending = v.transfer_status === 'Pending' || v.transfer_status === 'รอโอนย้าย';
  if (v.contract_no) return 'ขายแล้ว';
  if (isPending) return 'รอโอนย้าย';
  return 'พร้อมขาย';
};

function TransferVehicleSelection<T extends Vehicle>({
  targetVehicles,
  moveItemToSource,
  warehouses = [],
  fromWarehouseName,
  toWarehouseName,
  fromBranchName,
  toBranchName,
  onAddVehicles,
  isReadOnly = false,
}: TransferVehicleSelectionProps<T>) {
  const [internalSearch, setInternalSearch] = useState('');
  const [brandFilters, setBrandFilters] = useState<string[]>([]);
  const [modelFilters, setModelFilters] = useState<string[]>([]);
  const [colorFilters, setColorFilters] = useState<string[]>([]);
  const [warehouseFilters, setWarehouseFilters] = useState<string[]>([]);
  const [statusFilters, setStatusFilters] = useState<string[]>([]);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const rows = useMemo<VehicleRow[]>(
    () => targetVehicles.map((v) => ({ ...v, _isSelected: true })),
    [targetVehicles],
  );

  useEffect(() => {
    const validIds = new Set(rows.map((v) => v.id));
    setSelectedIds((prev) => {
      const next = new Set<number>();
      prev.forEach((id) => {
        if (validIds.has(id)) next.add(id);
      });
      return next;
    });
  }, [rows]);

  const brandOptions = useMemo(() => {
    const names = Array.from(new Set(rows.map((v) => v.brand).filter(Boolean)));
    return names.sort().map((n) => ({ value: n, label: n }));
  }, [rows]);

  const modelOptions = useMemo(() => {
    const names = Array.from(
      new Set(rows.map((v) => v.model_desc || v.model_name).filter(Boolean) as string[]),
    );
    return names.sort().map((n) => ({ value: n, label: n }));
  }, [rows]);

  const colorOptions = useMemo(() => {
    const names = Array.from(new Set(rows.map((v) => v.color).filter(Boolean)));
    return names.sort().map((n) => ({ value: n, label: n }));
  }, [rows]);

  const warehouseOptions = useMemo(() => {
    const ids = Array.from(
      new Set(
        rows
          .map((v) => String((v as Vehicle).warehouse_id || v.from_warehouse_id || ''))
          .filter(Boolean),
      ),
    );
    return ids.map((id) => {
      const wh = warehouses.find((w) => String(w.id) === id);
      return { value: id, label: wh?.warehouse_name || id };
    });
  }, [rows, warehouses]);

  const statusOptions = useMemo(() => {
    const labels = Array.from(new Set(rows.map((v) => transferStatusLabel(v))));
    return labels.sort().map((n) => ({ value: n, label: n }));
  }, [rows]);

  const filteredRows = useMemo(() => {
    const term = internalSearch.trim().toLowerCase();
    return rows.filter((v) => {
      const model = v.model_desc || v.model_name || '';
      const whId = String((v as Vehicle).warehouse_id || v.from_warehouse_id || '');
      const status = transferStatusLabel(v);

      const matchesSearch =
        !term ||
        v.chassis_no?.toLowerCase().includes(term) ||
        v.brand?.toLowerCase().includes(term) ||
        model.toLowerCase().includes(term) ||
        v.color?.toLowerCase().includes(term);

      return (
        matchesSearch &&
        matchesCheckbox(brandFilters, v.brand) &&
        matchesCheckbox(modelFilters, model) &&
        matchesCheckbox(colorFilters, v.color) &&
        matchesCheckbox(warehouseFilters, whId) &&
        matchesCheckbox(statusFilters, status)
      );
    });
  }, [rows, internalSearch, brandFilters, modelFilters, colorFilters, warehouseFilters, statusFilters]);

  const sortedRows = useMemo(() => {
    if (!sortKey) return filteredRows;
    const dir = sortDirection === 'asc' ? 1 : -1;
    return [...filteredRows].sort((a, b) => {
      const getVal = (row: VehicleRow): string | number => {
        switch (sortKey) {
          case 'from_warehouse_id':
            return warehouses.find(
              (w) => w.id === Number((row as Vehicle).warehouse_id || row.from_warehouse_id),
            )?.warehouse_name || '';
          case 'model_name':
            return row.model_desc || row.model_name || '';
          case 'transfer_status':
            return transferStatusLabel(row);
          default:
            return String((row as Record<string, unknown>)[sortKey] ?? '');
        }
      };
      const av = getVal(a);
      const bv = getVal(b);
      if (av < bv) return -1 * dir;
      if (av > bv) return 1 * dir;
      return 0;
    });
  }, [filteredRows, sortKey, sortDirection, warehouses]);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, currentPage, pageSize]);

  const allFilteredSelected = useMemo(
    () => filteredRows.length > 0 && filteredRows.every((v) => selectedIds.has(v.id)),
    [filteredRows, selectedIds],
  );

  const someFilteredSelected = useMemo(
    () => filteredRows.some((v) => selectedIds.has(v.id)),
    [filteredRows, selectedIds],
  );

  const selectAllRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someFilteredSelected && !allFilteredSelected;
    }
  }, [someFilteredSelected, allFilteredSelected]);

  const handleSortChange = useCallback(
    (key: string) => {
      if (sortKey === key) {
        setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortKey(key);
        setSortDirection('asc');
      }
    },
    [sortKey],
  );

  const handleResetFilters = () => {
    setInternalSearch('');
    setBrandFilters([]);
    setModelFilters([]);
    setColorFilters([]);
    setWarehouseFilters([]);
    setStatusFilters([]);
    setCurrentPage(1);
    setSortKey(null);
    setSortDirection('asc');
  };

  const toggleRowSelection = useCallback(
    (id: number) => {
      if (isReadOnly) return;
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [isReadOnly],
  );

  const handleToggleSelectAllFiltered = useCallback(() => {
    if (isReadOnly || filteredRows.length === 0) return;
    const filteredIdList = filteredRows.map((v) => v.id);
    const allSelected = filteredIdList.every((id) => selectedIds.has(id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        filteredIdList.forEach((id) => next.delete(id));
      } else {
        filteredIdList.forEach((id) => next.add(id));
      }
      return next;
    });
  }, [isReadOnly, filteredRows, selectedIds]);

  const handleRemoveSelected = useCallback(() => {
    if (isReadOnly || !moveItemToSource || selectedIds.size === 0) return;
    selectedIds.forEach((id) => moveItemToSource(id));
    setSelectedIds(new Set());
  }, [isReadOnly, moveItemToSource, selectedIds]);

  const columnDefs = useMemo(
    () => [
      {
        key: 'select',
        sortable: false,
        header: (
          <input
            ref={selectAllRef}
            type="checkbox"
            checked={allFilteredSelected}
            disabled={isReadOnly || filteredRows.length === 0}
            onChange={(e) => {
              e.stopPropagation();
              handleToggleSelectAllFiltered();
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
            title="เลือกทั้งหมด"
            aria-label="เลือกทั้งหมด"
          />
        ),
        align: 'center' as const,
        render: (v: VehicleRow) => {
          const isSelected = selectedIds.has(v.id);
          return (
            <div
              role="checkbox"
              aria-checked={isSelected}
              onClick={(e) => {
                e.stopPropagation();
                toggleRowSelection(v.id);
              }}
              className={`w-5 h-5 mx-auto rounded border flex items-center justify-center transition-all select-none ${
                isReadOnly ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
              } ${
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
        key: 'chassis_no',
        header: 'เลขตัวถัง',
        align: 'center' as const,
        render: (v: VehicleRow) => (
          <BodyText as="span" className="text-sm font-medium text-slate-800 uppercase whitespace-nowrap text-center block">
            {v.chassis_no || '-'}
          </BodyText>
        ),
      },
      {
        key: 'from_warehouse_id',
        header: 'คลังปัจจุบัน',
        align: 'center' as const,
        render: (v: VehicleRow) => {
          const wId = (v as Vehicle).warehouse_id || v.from_warehouse_id;
          const wName = warehouses.find((w) => w.id === wId)?.warehouse_name;
          return (
            <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap text-center block">
              {wName || fromWarehouseName || (wId ? `ID: ${wId}` : '-')}
            </BodyText>
          );
        },
      },
      {
        key: 'brand',
        header: 'ยี่ห้อ',
        align: 'center' as const,
        render: (v: VehicleRow) => (
          <BodyText as="span" className="text-sm font-medium text-gray-950 whitespace-nowrap uppercase text-center block">
            {v.brand || '-'}
          </BodyText>
        ),
      },
      {
        key: 'model_name',
        header: 'รุ่น',
        align: 'center' as const,
        render: (v: VehicleRow) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap text-center block">
            {v.model_desc || v.model_name || '-'}
          </BodyText>
        ),
      },
      {
        key: 'color',
        header: 'สี',
        align: 'center' as const,
        render: (v: VehicleRow) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap uppercase text-center block">
            {v.color || '-'}
          </BodyText>
        ),
      },
      {
        key: 'type_code',
        header: 'แบบ',
        align: 'center' as const,
        render: (v: VehicleRow) => (
          <BodyText as="span" className="text-sm text-primary-600 whitespace-nowrap uppercase text-center block">
            {v.type_code || '-'}
          </BodyText>
        ),
      },
      {
        key: 'engine_size',
        header: 'CC',
        align: 'center' as const,
        render: (v: VehicleRow) => (
          <BodyText as="span" className="text-sm text-gray-500 tabular-nums whitespace-nowrap text-center block">
            {v.engine_size ? `${v.engine_size} CC` : '-'}
          </BodyText>
        ),
      },
      {
        key: 'condition',
        header: 'กลุ่มสินค้า',
        align: 'center' as const,
        render: (v: VehicleRow) => (
          <div className="flex justify-center">
            <BodyText
              as="span"
              className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold uppercase ${
                v.condition === 'รถใหม่'
                  ? 'bg-amber-50 text-amber-600 border border-amber-100'
                  : 'bg-gray-50 text-gray-500 border border-gray-200'
              }`}
            >
              {v.condition || '-'}
            </BodyText>
          </div>
        ),
      },
      {
        key: 'transfer_status',
        header: 'สถานะโอนย้าย',
        align: 'center' as const,
        render: (v: VehicleRow) => {
          const label = transferStatusLabel(v);
          const styles: Record<string, string> = {
            เตรียมโอนย้าย: 'bg-primary-500 text-primary-text shadow-sm',
            ขายแล้ว: 'bg-red-50 text-red-600 border border-red-100',
            รอโอนย้าย: 'bg-indigo-50 text-indigo-600 border border-indigo-100',
            พร้อมขาย: 'bg-primary-50 text-primary-600 border border-primary-100',
          };
          return (
            <div className="flex justify-center">
              <BodyText
                as="span"
                className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold uppercase whitespace-nowrap ${styles[label] ?? 'bg-gray-50 text-gray-500 border border-gray-200'}`}
              >
                {label}
              </BodyText>
            </div>
          );
        },
      },
    ],
    [
      warehouses,
      fromWarehouseName,
      isReadOnly,
      selectedIds,
      toggleRowSelection,
      allFilteredSelected,
      filteredRows.length,
      handleToggleSelectAllFiltered,
    ],
  );

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    { allKeys: ALL_COLUMN_KEYS, defaultVisibleKeys: DEFAULT_VISIBLE_KEYS, pinnedKeys: ['select'] },
  );

  const checkboxSections = [
    {
      key: 'brand',
      label: 'ยี่ห้อ',
      options: brandOptions,
      selected: brandFilters,
      onChange: (next: string[]) => {
        setBrandFilters(next);
        setCurrentPage(1);
      },
      alwaysShow: true,
    },
    {
      key: 'model',
      label: 'รุ่น',
      options: modelOptions,
      selected: modelFilters,
      onChange: (next: string[]) => {
        setModelFilters(next);
        setCurrentPage(1);
      },
      alwaysShow: true,
    },
    {
      key: 'color',
      label: 'สี',
      options: colorOptions,
      selected: colorFilters,
      onChange: (next: string[]) => {
        setColorFilters(next);
        setCurrentPage(1);
      },
      alwaysShow: true,
    },
    {
      key: 'warehouse',
      label: 'คลัง',
      options: warehouseOptions,
      selected: warehouseFilters,
      onChange: (next: string[]) => {
        setWarehouseFilters(next);
        setCurrentPage(1);
      },
      alwaysShow: true,
    },
    {
      key: 'transfer_status',
      label: 'สถานะโอนย้าย',
      options: statusOptions,
      selected: statusFilters,
      onChange: (next: string[]) => {
        setStatusFilters(next);
        setCurrentPage(1);
      },
      alwaysShow: true,
    },
  ];

  return (
    <div className="w-full flex flex-col pt-6 px-2 pb-10 space-y-4">
      {(fromBranchName || fromWarehouseName || toBranchName || toWarehouseName) && (
        <div className="bg-primary-50/50 border border-primary-100/50 rounded-2xl p-4 flex flex-col md:flex-row items-center gap-4 text-[13px] font-medium shadow-sm">
          <div className="flex items-center gap-2.5 text-gray-800">
            <span className="bg-white text-primary-600 border border-primary-200 px-3 py-1 rounded-lg text-[11px] font-semibold uppercase tracking-widest shadow-sm">
              ต้นทาง
            </span>
            {fromBranchName && (
              <span>
                สาขา: <span className="text-primary-700 font-semibold">{fromBranchName}</span>
              </span>
            )}
            {fromBranchName && fromWarehouseName && <span className="text-gray-300">|</span>}
            {fromWarehouseName && (
              <span>
                คลังส่งออก: <span className="text-primary-700 font-semibold">{fromWarehouseName}</span>
              </span>
            )}
          </div>

          <div className="hidden md:flex flex-1 items-center justify-center">
            <div className="w-full max-w-[100px] h-px bg-gradient-to-r from-transparent via-primary-300 to-transparent" />
            <div className="text-primary-400 mx-2 text-[10px] uppercase tracking-widest font-semibold">To</div>
            <div className="w-full max-w-[100px] h-px bg-gradient-to-r from-transparent via-primary-300 to-transparent" />
          </div>

          <div className="flex items-center gap-2.5 text-gray-800">
            <span className="bg-white text-primary-600 border border-primary-200 px-3 py-1 rounded-lg text-[11px] font-semibold uppercase tracking-widest shadow-sm">
              ปลายทาง
            </span>
            {toBranchName && (
              <span>
                สาขา: <span className="text-primary-700 font-semibold">{toBranchName}</span>
              </span>
            )}
            {toBranchName && toWarehouseName && <span className="text-gray-300">|</span>}
            {toWarehouseName && (
              <span>
                คลังรับรถ: <span className="text-primary-700 font-semibold">{toWarehouseName}</span>
              </span>
            )}
          </div>
        </div>
      )}

      <header className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="shrink-0 min-w-0">
          <BodyText as="p" className="text-sm text-gray-500">
            {filteredRows.length.toLocaleString('th-TH')} คัน
            {targetVehicles.length !== filteredRows.length &&
              ` (จากทั้งหมด ${targetVehicles.length.toLocaleString('th-TH')} คัน)`}
          </BodyText>
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:justify-end min-w-0">
          <StockFilterPanel
            variant="inline"
            showDateInToolbar={false}
            dropdownId="transfer-vehicle-filter-dropdown"
            searchTerm={internalSearch}
            onSearchChange={(v) => {
              setInternalSearch(v);
              setCurrentPage(1);
            }}
            searchPlaceholder="ค้นหาเลขตัวถัง, รุ่น, ยี่ห้อ..."
            dateFrom=""
            dateTo=""
            onDateFromChange={() => {}}
            onDateToChange={() => {}}
            onReset={handleResetFilters}
            checkboxSections={checkboxSections}
            extraActions={
              <>
                <StockColumnPicker {...columnPickerProps} />
                {onAddVehicles && !isReadOnly && (
                  <button
                    type="button"
                    onClick={onAddVehicles}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold rounded-xl border border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100 transition-colors h-[38px]"
                  >
                    + เลือกรถจากคลัง
                  </button>
                )}
              </>
            }
          />
        </div>
      </header>

      <StockHistoryTable
        title="รายการรถในใบสั่งโอนย้าย"
        subtitle={`เลือก ${selectedIds.size.toLocaleString('th-TH')} / ${filteredRows.length.toLocaleString('th-TH')} คัน`}
        icon={TbCar}
        headerActions={
          !isReadOnly && moveItemToSource ? (
            <button
              type="button"
              onClick={handleRemoveSelected}
              disabled={selectedIds.size === 0}
              className="inline-flex items-center gap-1.5 h-9 px-3 text-[13px] font-semibold rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 hover:border-rose-300 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm shrink-0"
            >
              <TbTrash className="w-4 h-4" />
              ลบรายการ
              {selectedIds.size > 0 && ` (${selectedIds.size})`}
            </button>
          ) : undefined
        }
        data={paginatedRows}
        visibleColumns={visibleColumns}
        onColumnOrderChange={handleColumnOrderChange}
        onRowClick={(v) => toggleRowSelection(v.id)}
        rowClassName={(v) =>
          selectedIds.has(v.id) ? 'bg-primary-50/60' : ''
        }
        controlledSort={{
          sortKey,
          sortDirection: sortKey ? sortDirection : null,
          onSortChange: handleSortChange,
        }}
        nonSortableKeys={['select']}
        emptyMessage="ยังไม่มีการเลือกรถเพื่อโอนย้าย หรือไม่พบข้อมูลในระบบ"
        pagination={{
          currentPage,
          totalItems: filteredRows.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setCurrentPage(1);
          },
        }}
      />
    </div>
  );
}

export default TransferVehicleSelection;
