import { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import { TbCar, TbTrash, TbBuildingWarehouse, TbPlus } from 'react-icons/tb';
import { FaCheck } from 'react-icons/fa6';
import { BodyText } from '@/components/data-display/Typography';
import {
  StockFilterPanel,
  StockColumnPicker,
  StockHistoryTable,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import { useRememberPreference, useLocalStorageState } from '@/regionAPI/shared/useLocalStorageState';
import type { BranchTransferVehicleRow } from '@/regionAPI/st/st_stock_transfer/utils/transferVehicleMappers';

type VehicleRow = BranchTransferVehicleRow & { _isSelected: boolean };

interface TransferBranchVehicleTableProps {
  recallVehicles: BranchTransferVehicleRow[];
  addedVehicles: BranchTransferVehicleRow[];
  recallNo?: string;
  warehouses?: { id: number; warehouse_name?: string }[];
  fromWarehouseName?: string;
  toWarehouseName?: string;
  fromBranchName?: string;
  toBranchName?: string;
  onRemoveRecall: (id: number) => void;
  onRemoveAdded: (id: number) => void;
  onOpenAddVehicle?: () => void;
  onOpenWarehousePicker?: () => void;
  selectedIds: Set<number>;
  onSelectedIdsChange: (ids: Set<number>) => void;
  isReadOnly?: boolean;
}

const ALL_COLUMN_KEYS = [
  'select',
  'transfer_source',
  'from_warehouse_id',
  'brand',
  'model_name',
  'color',
  'type_code',
  'engine_size',
  'chassis_no',
  'condition',
  'transfer_status',
];

const DEFAULT_VISIBLE_KEYS = ALL_COLUMN_KEYS;

const SOURCE_LABEL: Record<string, string> = {
  recall: 'ใบเรียกเก็บ',
  added: 'เพิ่มเอง',
};

const rowId = (id: number | string) => Number(id);

const resolveWarehouseName = (
  v: VehicleRow,
  warehouses: { id: number; warehouse_name?: string }[],
) => {
  const wId = Number((v as { warehouse_id?: number }).warehouse_id || v.from_warehouse_id);
  if (!wId || Number.isNaN(wId)) return v.is_manual ? 'นอกระบบ' : '-';
  return warehouses.find((w) => Number(w.id) === wId)?.warehouse_name || `ID: ${wId}`;
};

const matchesCheckbox = (selected: string[], value: string | undefined) => {
  if (selected.length === 0) return true;
  return selected.includes(value || '');
};

const transferStatusLabel = (v: VehicleRow) => {
  const isPending = v.transfer_status === 'Pending' || v.transfer_status === 'รอโอนย้าย';
  if ((v as { contract_no?: string }).contract_no) return 'ขายแล้ว';
  if (isPending) return 'รอโอนย้าย';
  return 'เตรียมโอนย้าย';
};

const TransferBranchVehicleTable = ({
  recallVehicles,
  addedVehicles,
  recallNo,
  warehouses = [],
  fromWarehouseName,
  toWarehouseName,
  fromBranchName,
  toBranchName,
  onRemoveRecall,
  onRemoveAdded,
  onOpenAddVehicle,
  onOpenWarehousePicker,
  selectedIds,
  onSelectedIdsChange,
  isReadOnly = false,
}: TransferBranchVehicleTableProps) => {
  const rememberPreferences = useRememberPreference('stock.transfer.branchVehicle.remember');
  const [internalSearch, setInternalSearch] = useLocalStorageState('stock.transfer.branchVehicle.search', '', { enabled: rememberPreferences.enabled });
  const [brandFilters, setBrandFilters] = useLocalStorageState('stock.transfer.branchVehicle.brand', [] as string[], { enabled: rememberPreferences.enabled });
  const [modelFilters, setModelFilters] = useLocalStorageState('stock.transfer.branchVehicle.model', [] as string[], { enabled: rememberPreferences.enabled });
  const [colorFilters, setColorFilters] = useLocalStorageState('stock.transfer.branchVehicle.color', [] as string[], { enabled: rememberPreferences.enabled });
  const [warehouseFilters, setWarehouseFilters] = useLocalStorageState('stock.transfer.branchVehicle.warehouse', [] as string[], { enabled: rememberPreferences.enabled });
  const [sourceFilters, setSourceFilters] = useLocalStorageState('stock.transfer.branchVehicle.source', [] as string[], { enabled: rememberPreferences.enabled });
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const allVehicles = useMemo(
    () => [...recallVehicles, ...addedVehicles],
    [recallVehicles, addedVehicles],
  );

  const rows = useMemo<VehicleRow[]>(
    () => allVehicles.map((v) => ({ ...v, _isSelected: selectedIds.has(rowId(v.id)) })),
    [allVehicles, selectedIds],
  );

  const brandOptions = useMemo(() => {
    const names = Array.from(new Set(rows.map((v) => v.brand).filter((n): n is string => Boolean(n))));
    return names.sort().map((n) => ({ value: n, label: n }));
  }, [rows]);

  const modelOptions = useMemo(() => {
    const names = Array.from(
      new Set(rows.map((v) => v.model_desc || v.model_name).filter(Boolean) as string[]),
    );
    return names.sort().map((n) => ({ value: n, label: n }));
  }, [rows]);

  const colorOptions = useMemo(() => {
    const names = Array.from(new Set(rows.map((v) => v.color).filter((n): n is string => Boolean(n))));
    return names.sort().map((n) => ({ value: n, label: n }));
  }, [rows]);

  const warehouseOptions = useMemo(() => {
    const ids = Array.from(
      new Set(
        rows
          .map((v) => String((v as { warehouse_id?: number }).warehouse_id || v.from_warehouse_id || ''))
          .filter(Boolean),
      ),
    );
    return ids.map((id) => {
      const wh = warehouses.find((w) => String(w.id) === id);
      return { value: id, label: (wh?.warehouse_name || id) as string };
    });
  }, [rows, warehouses]);

  const sourceOptions = useMemo(
    () => [
      { value: 'recall', label: SOURCE_LABEL.recall || '' },
      { value: 'added', label: SOURCE_LABEL.added || '' },
    ],
    [],
  );

  const filteredRows = useMemo(() => {
    const term = internalSearch.trim().toLowerCase();
    return rows.filter((v) => {
      const model = v.model_desc || v.model_name || '';
      const whId = String((v as { warehouse_id?: number }).warehouse_id || v.from_warehouse_id || '');
      const sourceKey = v._transfer_source || 'added';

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
        matchesCheckbox(sourceFilters, sourceKey)
      );
    });
  }, [rows, internalSearch, brandFilters, modelFilters, colorFilters, warehouseFilters, sourceFilters]);

  const sortedRows = useMemo(() => {
    const base = [...filteredRows].sort((a, b) => {
      const sourceOrder = (s: string) => (s === 'recall' ? 0 : 1);
      const sa = sourceOrder(a._transfer_source || 'added');
      const sb = sourceOrder(b._transfer_source || 'added');
      if (sa !== sb) return sa - sb;
      return 0;
    });

    if (!sortKey) return base;

    const dir = sortDirection === 'asc' ? 1 : -1;
    return [...base].sort((a, b) => {
      const getVal = (row: VehicleRow): string | number => {
        switch (sortKey) {
          case 'transfer_source':
            return SOURCE_LABEL[row._transfer_source || 'added'] || '';
          case 'from_warehouse_id':
            return warehouses.find(
              (w) => w.id === Number((row as { warehouse_id?: number }).warehouse_id || row.from_warehouse_id),
            )?.warehouse_name || '';
          case 'model_name':
            return row.model_desc || row.model_name || '';
          case 'transfer_status':
            return transferStatusLabel(row);
          default:
            return String((row as unknown as Record<string, unknown>)[sortKey] ?? '');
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
    () => filteredRows.length > 0 && filteredRows.every((v) => selectedIds.has(rowId(v.id))),
    [filteredRows, selectedIds],
  );

  const someFilteredSelected = useMemo(
    () => filteredRows.some((v) => selectedIds.has(rowId(v.id))),
    [filteredRows, selectedIds],
  );

  const selectAllRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someFilteredSelected && !allFilteredSelected;
    }
  }, [someFilteredSelected, allFilteredSelected]);

  const hasActiveFilters =
    internalSearch.trim().length > 0 ||
    brandFilters.length > 0 ||
    modelFilters.length > 0 ||
    colorFilters.length > 0 ||
    warehouseFilters.length > 0 ||
    sourceFilters.length > 0;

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
    setSourceFilters([]);
    setCurrentPage(1);
    setSortKey(null);
    setSortDirection('asc');
  };

  const handleRemoveSelected = useCallback(() => {
    if (isReadOnly || selectedIds.size === 0) return;

    const toRemove = allVehicles.filter((v) => selectedIds.has(rowId(v.id)));
    toRemove.forEach((v) => {
      if (v._transfer_source === 'recall') onRemoveRecall(v.id);
      else onRemoveAdded(v.id);
    });
    onSelectedIdsChange(new Set());
  }, [
    isReadOnly,
    selectedIds,
    allVehicles,
    onRemoveRecall,
    onRemoveAdded,
    onSelectedIdsChange,
  ]);

  const toggleRowSelection = useCallback(
    (id: number | string) => {
      if (isReadOnly) return;
      const nid = rowId(id);
      const next = new Set(selectedIds);
      if (next.has(nid)) next.delete(nid);
      else next.add(nid);
      onSelectedIdsChange(next);
    },
    [isReadOnly, selectedIds, onSelectedIdsChange],
  );

  const handleToggleSelectAllFiltered = useCallback(() => {
    if (isReadOnly || filteredRows.length === 0) return;
    const filteredIdList = filteredRows.map((v) => rowId(v.id));
    const allSelected = filteredIdList.every((id) => selectedIds.has(id));
    const next = new Set(selectedIds);
    if (allSelected) {
      filteredIdList.forEach((id) => next.delete(id));
    } else {
      filteredIdList.forEach((id) => next.add(id));
    }
    onSelectedIdsChange(next);
  }, [isReadOnly, filteredRows, selectedIds, onSelectedIdsChange]);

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
          const isSelected = selectedIds.has(rowId(v.id));
          return (
            <div
              role="checkbox"
              aria-checked={isSelected}
              onClick={(e) => {
                e.stopPropagation();
                if (!isReadOnly) toggleRowSelection(v.id);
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
        key: 'transfer_source',
        header: 'แหล่งที่มา',
        align: 'center' as const,
        render: (v: VehicleRow) => {
          const isRecall = v._transfer_source === 'recall';
          return (
            <div className="flex justify-center">
              <BodyText
                as="span"
                className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  isRecall
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                }`}
              >
                {SOURCE_LABEL[v._transfer_source || 'added']}
              </BodyText>
            </div>
          );
        },
      },
      {
        key: 'from_warehouse_id',
        header: 'คลังปัจจุบัน',
        align: 'center' as const,
        render: (v: VehicleRow) => {
          const label = resolveWarehouseName(v, warehouses);
          return (
            <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap text-center block">
              {label}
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
        header: 'รุ่นสินค้าย่อย',
        align: 'center' as const,
        render: (v: VehicleRow) => (
          <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap text-center block">
            {v.model_desc || v.model_name || '-'}
          </BodyText>
        ),
      },
      {
        key: 'color',
        header: 'สีรถ',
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
        key: 'chassis_no',
        header: 'เลขตัวถัง',
        align: 'center' as const,
        render: (v: VehicleRow) => (
          <div className="flex items-center justify-center gap-2">
            <BodyText as="span" className="text-sm font-medium text-slate-800 uppercase whitespace-nowrap">
              {v.chassis_no || '-'}
            </BodyText>
            {v.is_manual && (
              <BodyText as="span" className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                นอกระบบ
              </BodyText>
            )}
          </div>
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
    {
      allKeys: ALL_COLUMN_KEYS,
      defaultVisibleKeys: DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['select'],
      storageKey: 'stock.transfer.branchVehicle.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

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
          <div className="flex flex-wrap items-center gap-2">
            <BodyText as="span" className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
              ใบเรียกเก็บ {recallVehicles.length}
            </BodyText>
            <BodyText as="span" className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
              เพิ่มเอง {addedVehicles.length}
            </BodyText>
            <BodyText as="span" className="text-sm text-gray-600">
              รวม <span className="font-semibold text-gray-800">{allVehicles.length.toLocaleString('th-TH')}</span> คัน
            </BodyText>
            {recallNo && recallVehicles.length > 0 && (
              <BodyText as="span" className="text-xs font-medium text-indigo-600 bg-indigo-50/80 px-2 py-0.5 rounded-md border border-indigo-100">
                {recallNo}
              </BodyText>
            )}
            {selectedIds.size > 0 && selectedIds.size !== allVehicles.length && (
              <BodyText as="span" className="text-sm text-primary-600">
                · เลือก {selectedIds.size.toLocaleString('th-TH')} คัน
              </BodyText>
            )}
          </div>
          {(hasActiveFilters || filteredRows.length !== allVehicles.length) && allVehicles.length > 0 && (
            <BodyText as="p" className="text-sm text-gray-500 mt-1.5">
              แสดงผล {filteredRows.length.toLocaleString('th-TH')} คัน
              {filteredRows.length !== allVehicles.length &&
                ` (จากทั้งหมด ${allVehicles.length.toLocaleString('th-TH')} คัน)`}
            </BodyText>
          )}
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
            checkboxSections={[
              {
                key: 'source',
                label: 'แหล่งที่มา',
                options: sourceOptions,
                selected: sourceFilters,
                onChange: (next: string[]) => {
                  setSourceFilters(next);
                  setCurrentPage(1);
                },
                alwaysShow: true,
              },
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
                label: 'รุ่นสินค้าย่อย',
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
                label: 'สีรถ',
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
            ]}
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
        </div>
      </header>

      <StockHistoryTable
        title="รายการรถในใบสั่งโอนย้าย"
        subtitle={`เลือก ${selectedIds.size.toLocaleString('th-TH')} / ${filteredRows.length.toLocaleString('th-TH')} คัน`}
        icon={TbCar}
        headerActions={
          !isReadOnly ? (
            <div className="flex items-center gap-2 flex-wrap justify-end">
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
              {onOpenWarehousePicker && (
                <button
                  type="button"
                  onClick={onOpenWarehousePicker}
                  className="inline-flex items-center gap-1.5 h-9 px-3 text-[13px] font-semibold rounded-lg border border-gray-200 bg-white text-gray-700 hover:border-primary-300 hover:text-primary-700 transition shadow-sm shrink-0"
                >
                  <TbBuildingWarehouse className="w-4 h-4" />
                  เลือกจากคลัง
                </button>
              )}
              {onOpenAddVehicle && (
                <button
                  type="button"
                  onClick={onOpenAddVehicle}
                  className="inline-flex items-center gap-1.5 h-9 px-3 text-[13px] font-semibold rounded-lg bg-primary-500 text-primary-text hover:bg-primary-600 transition shadow-sm shrink-0"
                >
                  <TbPlus className="w-4 h-4" />
                  เพิ่มรถ
                </button>
              )}
            </div>
          ) : undefined
        }
        data={paginatedRows}
        visibleColumns={visibleColumns}
        onColumnOrderChange={handleColumnOrderChange}
        onRowClick={(v) => toggleRowSelection(v.id)}
        controlledSort={{
          sortKey,
          sortDirection: sortKey ? sortDirection : null,
          onSortChange: handleSortChange,
        }}
        nonSortableKeys={['select']}
        rowClassName={(v: VehicleRow) => {
          const sourceTint =
            v._transfer_source === 'recall' ? 'bg-indigo-50/20' : 'bg-emerald-50/10';
          return selectedIds.has(rowId(v.id)) ? `${sourceTint} !bg-primary-50/60` : sourceTint;
        }}
        emptyMessage={
          recallNo
            ? 'ยังไม่มีรถในรายการ — เลือกจากใบเรียกเก็บหรือเพิ่มด้วยเลขตัวถัง'
            : 'ยังไม่มีรถในรายการ — เลือกใบเรียกเก็บ (ถ้ามี) หรือเพิ่มด้วยเลขตัวถัง / เลือกจากคลัง'
        }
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
};

export default TransferBranchVehicleTable;
