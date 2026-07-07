import React, { useMemo, useState } from 'react';
import { FaCheck } from 'react-icons/fa6';
import { TbSortAscending, TbSortDescending, TbArrowsSort, TbChecklist, TbClockBolt, TbFolder, TbTrash } from 'react-icons/tb';
import { ColumnVisibilitySelector } from '@/components/data-display/ColumnVisibilitySelector';
import { Pagination } from '@/features/stock/components';
import { StockFilterPanel } from '@/features/stock/components/dashboard';
import type { RecallVehicle } from '@/regionAPI/st/st_stock_recall/types';
import type { StockStatus } from '@/regionAPI/st/st_stock_shared/types';
import { BodyText } from '@/components/data-display/Typography';
import {
  buildRecallStatusFilterOptions,
  matchesRecallFieldFilters,
  matchesRecallWarehouseFilters,
  recallStockStatusLabel,
} from '../../lib/recallStockStatus';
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
  const [selectedBrandFilters, setSelectedBrandFilters] = useState<string[]>([]);
  const [selectedModelFilters, setSelectedModelFilters] = useState<string[]>([]);
  const [selectedColorFilters, setSelectedColorFilters] = useState<string[]>([]);
  const [selectedStatusFilters, setSelectedStatusFilters] = useState<string[]>([]);
  const [selectedWarehouseFilters, setSelectedWarehouseFilters] = useState<string[]>([]);
  const ALL_COLUMNS = [
    { key: 'chassis_no', header: 'เลขตัวถัง' },
    { key: 'engine_no', header: 'เลขเครื่อง' },
    { key: 'license_plate', header: 'เลขทะเบียน' },
    { key: 'brand_name', header: 'ยี่ห้อ' },
    { key: 'model_name', header: 'รุ่นสินค้าย่อย' },
    { key: 'color_name', header: 'สีรถ' },
    { key: 'warehouse_id', header: 'คลังสินค้า' },
    { key: 'aging_days', header: 'จำนวนวันที่รถอยู่สต็อก' },
    { key: 'stock_status', header: 'สถานะ' },
    { key: 'status_date', header: 'วันที่ปิด/วันที่โอน' },
  ];
  const [visibleCols, setVisibleCols] = useState<string[]>(ALL_COLUMNS.map(c => c.key));

  const isColVisible = (key: string) => visibleCols.includes(key);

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
        extraActions={
          <div className="shrink-0">
            <ColumnVisibilitySelector
              columns={ALL_COLUMNS}
              visibleKeys={visibleCols}
              onChange={setVisibleCols}
              hideIcon={true}
              layout="triple"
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

      <div className="overflow-x-auto relative border border-zinc-200 rounded-xl bg-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-50 border-b border-zinc-200 text-xs font-semibold text-zinc-500 uppercase tracking-wide">
              <th className="px-4 py-3 w-14 text-center border-r border-zinc-200">เลือก</th>
              {isColVisible('chassis_no') && <th className="px-4 py-3 border-r border-zinc-200">เลขตัวถัง</th>}
              {isColVisible('engine_no') && <th className="px-4 py-3 border-r border-zinc-200">เลขเครื่อง</th>}
              {isColVisible('license_plate') && <th className="px-4 py-3 border-r border-zinc-200">เลขทะเบียน</th>}
              {isColVisible('brand_name') && <th className="px-4 py-3 border-r border-zinc-200">ยี่ห้อ</th>}
              {isColVisible('model_name') && <th className="px-4 py-3 border-r border-zinc-200">รุ่น</th>}
              {isColVisible('color_name') && <th className="px-4 py-3 border-r border-zinc-200">สี</th>}
              {isColVisible('warehouse_id') && <th className="px-4 py-3 text-center border-r border-zinc-200">คลัง</th>}
              {isColVisible('aging_days') && (
                <th className="px-4 py-3 text-center border-r border-zinc-200 cursor-pointer hover:bg-zinc-100 transition-colors group/sort" onClick={() => { setDateSort('none'); setAgingSort(agingSort === 'desc' ? 'asc' : agingSort === 'asc' ? 'none' : 'desc'); }}>
                  <div className="flex items-center justify-center gap-1.5">
                    จำนวนวันที่รถอยู่สต็อก
                    {agingSort === 'desc' && <TbSortDescending className="text-primary-500" size={14} />}
                    {agingSort === 'asc' && <TbSortAscending className="text-primary-500" size={14} />}
                    {agingSort === 'none' && <TbArrowsSort className="text-gray-300 group-hover/sort:text-primary-300" size={14} />}
                  </div>
                </th>
              )}
              {isColVisible('stock_status') && <th className="px-4 py-3 text-center border-r border-zinc-200">สถานะ</th>}
              {isColVisible('status_date') && (
                <th className="px-4 py-3 text-center cursor-pointer hover:bg-zinc-100 transition-colors group/sort" onClick={() => { setAgingSort('none'); setDateSort(dateSort === 'desc' ? 'asc' : dateSort === 'asc' ? 'none' : 'desc'); }}>
                  <div className="flex items-center justify-center gap-1.5">
                    วันที่ปิด/วันที่โอน
                    {dateSort === 'desc' && <TbSortDescending className="text-primary-500" size={14} />}
                    {dateSort === 'asc' && <TbSortAscending className="text-primary-500" size={14} />}
                    {dateSort === 'none' && <TbArrowsSort className="text-gray-300 group-hover/sort:text-primary-300" size={14} />}
                  </div>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 uppercase tracking-tight">
            {tableFilteredVehicles.length === 0 ? (
              <tr>
                <td colSpan={visibleCols.length + 1} className="px-4 py-12 text-center text-zinc-400 font-medium">
                  ไม่พบรถในคลัง
                </td>
              </tr>
            ) : paginated.map(v => {
              const isSelected = selectedIds.has(v.id);
              return (
                <tr key={v.id} className={`transition-all border-b border-zinc-100 last:border-0 ${isSelected ? 'bg-primary-50/40' : 'bg-white'} ${isReadOnly ? 'cursor-default' : 'cursor-pointer hover:bg-primary-50/20'}`}
                  onClick={() => { 
                    if (isReadOnly) return;
                    const n = new Set(selectedIds);
                    if (n.has(v.id)) {
                      n.delete(v.id);
                    } else {
                      n.add(v.id);
                    }
                    setSelectedIds(n); 
                  }}>
                  <td className="px-4 py-3 text-center border-r border-zinc-100">
                    <div className={`w-5 h-5 mx-auto rounded border flex items-center justify-center transition-all ${isSelected ? 'bg-primary-500 border-primary-500 text-white shadow-sm' : 'border-zinc-300 bg-white'} ${isReadOnly && isSelected ? 'opacity-50' : ''}`}>
                      {isSelected && <FaCheck size={8} />}
                    </div>
                  </td>
                  {isColVisible('chassis_no') && (
                    <td className="px-4 py-3 font-semibold text-primary-600 tracking-tight text-xs tabular-nums border-r border-zinc-100">
                      <div className="flex items-center gap-2">
                        {v.chassis_no}
                        {v.is_manual && (
                          <BodyText as="span" className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                            นอกระบบ
                          </BodyText>
                        )}
                      </div>
                    </td>
                  )}
                  {isColVisible('engine_no') && <td className="px-4 py-3 font-semibold text-zinc-600 text-xs tabular-nums border-r border-zinc-100">{v.engine_no}</td>}
                  {isColVisible('license_plate') && <td className="px-4 py-3 font-semibold text-zinc-700 text-xs border-r border-zinc-100">{v.license_plate || '-'}</td>}
                  {isColVisible('brand_name') && (
                    <td className="px-4 py-3 border-r border-zinc-100">
                      <div className="flex items-center gap-2">
                        {conditionBadge(v.condition)}
                        <BodyText as="span" className="text-xs font-medium text-zinc-800">{v.brand_name}</BodyText>
                      </div>
                    </td>
                  )}
                  {isColVisible('model_name') && <td className="px-4 py-3 text-xs font-semibold text-zinc-800 border-r border-zinc-100">{v.model_name}</td>}
                  {isColVisible('color_name') && <td className="px-4 py-3 text-xs font-semibold text-zinc-600 uppercase border-r border-zinc-100">{v.color_name}</td>}
                  {isColVisible('warehouse_id') && <td className="px-4 py-3 text-center text-xs font-semibold text-zinc-600 tabular-nums border-r border-zinc-100">{v.warehouse_id}</td>}
                  {isColVisible('aging_days') && <td className="px-4 py-3 text-center border-r border-zinc-100">{agingBadge(v.aging_days)}</td>}
                  {isColVisible('stock_status') && <td className="px-4 py-3 text-center border-r border-zinc-100">{statusBadge(v.stock_status)}</td>}
                  {isColVisible('status_date') && (
                    <td className="px-4 py-3 text-center text-xs font-semibold text-zinc-600 tabular-nums">
                      <div className="flex items-center justify-center gap-2">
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
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={vehiclePage}
        totalItems={tableFilteredVehicles.length}
        pageSize={vehiclePageSize}
        onPageChange={setVehiclePage}
        onPageSizeChange={(size) => {
          setVehiclePageSize(size);
          setVehiclePage(1);
        }}
      />

    </div>
  );
};

export default RecallStockTable;
