import React, { useState } from 'react';
import { FaCheck } from 'react-icons/fa6';
import { TbFolder, TbSortAscending, TbSortDescending, TbArrowsSort, TbSearch, TbChecklist, TbClockBolt } from 'react-icons/tb';
import { ColumnVisibilitySelector } from '@/components/data-display/ColumnVisibilitySelector';
import { Pagination } from '@/features/stock/components';
import type { RecallVehicle } from '@/regionAPI/st/st_stock_recall/types';
import type { StockStatus } from '@/regionAPI/st/st_stock_shared/types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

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
  whFilter: string;
  setWhFilter: (val: string) => void;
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
  isReadOnly?: boolean;
}

const agingBadge = (days: number) => {
  if (days > 180) return <BodyText as="span" className="px-3 py-1.5 rounded-full text-sm font-medium bg-gray-50 text-gray-400 border border-gray-200 uppercase tracking-tighter">DEAD STOCK ({days} วัน)</BodyText>;
  if (days > 90) return <BodyText as="span" className="px-3 py-1.5 rounded-full text-sm font-medium bg-primary-50 text-primary-600 border border-primary-200 uppercase tracking-tighter">{days} วัน</BodyText>;
  return <BodyText as="span" className="px-3 py-1.5 rounded-full text-sm font-medium bg-gray-50 text-gray-500 border border-gray-100 uppercase tracking-tighter">{days} วัน</BodyText>;
};

const statusBadge = (status: StockStatus) => {
  const styles: Record<string, string> = {
    'พร้อมขาย': 'bg-primary-50 text-primary-600 border-primary-100',
    'รับเทิร์น': 'bg-primary-50 text-primary-600 border-primary-100',
    'ประมูล': 'bg-purple-50 text-purple-600 border-purple-100',
    'รับซื้อ': 'bg-blue-50 text-blue-600 border-blue-100',
    'รถคืน': 'bg-red-50 text-red-500 border-red-100',
  };
  return <BodyText as="span" className={`px-4 py-1.5 rounded text-sm font-medium border uppercase shadow-sm ${styles[status] ?? 'bg-gray-50 text-gray-400 border-gray-200'}`}>{status}</BodyText>;
};

const conditionBadge = (condition?: string) => {
  const base = "px-2.5 py-1 rounded text-sm font-semibold shadow-sm whitespace-nowrap";
  if (condition === 'ใหม่' || condition === 'รถใหม่') return <BodyText as="span" className={`${base} bg-primary-600 text-white px-3 py-1.5`}>รถใหม่</BodyText>;
  return <BodyText as="span" className={`${base} bg-slate-500 text-white px-3 py-1.5`}>มือสอง</BodyText>;
};

const RecallStockTable = ({
  vehicles, filteredVehicles, paginatedVehicles,
  selectedIds, setSelectedIds, selectionSummary,
  whFilter, setWhFilter, vehicleSearch, setVehicleSearch,
  agingSort, setAgingSort, dateSort, setDateSort,
  vehiclePage, setVehiclePage, vehiclePageSize, setVehiclePageSize,
  onConfirmSelection,
  isReadOnly = false,
}: RecallStockTableProps) => {
  const ALL_COLUMNS = [
    { key: 'chassis_no', header: 'เลขตัวถัง' },
    { key: 'engine_no', header: 'เลขเครื่อง' },
    { key: 'license_plate', header: 'เลขทะเบียน' },
    { key: 'brand_name', header: 'ยี่ห้อ' },
    { key: 'model_name', header: 'รุ่น' },
    { key: 'color_name', header: 'สี' },
    { key: 'warehouse_id', header: 'คลัง' },
    { key: 'aging_days', header: 'จำนวนวันที่รถอยู่สต็อก' },
    { key: 'stock_status', header: 'สถานะ' },
    { key: 'status_date', header: 'วันที่ปิด/วันที่โอน' },
  ];
  const [visibleCols, setVisibleCols] = useState<string[]>(ALL_COLUMNS.map(c => c.key));

  const isColVisible = (key: string) => visibleCols.includes(key);

  return (
    <div className="space-y-4 group/table relative">
      {/* Table Header / Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-zinc-100 mb-2">
        <SectionTitle as="h3" className="text-zinc-800 font-semibold text-base uppercase shrink-0 tracking-wider">รายการรถในสต็อก</SectionTitle>
        <div className="flex items-center gap-3 flex-wrap">

          <select value={whFilter} onChange={e => setWhFilter(e.target.value)} className="bg-zinc-50 border border-zinc-200 text-zinc-700 rounded-lg px-3 py-1.5 text-sm font-normal outline-none focus:bg-white focus:border-primary-500 transition-all cursor-pointer min-w-[150px]">
            <option value="all">ทั้งหมดทุกคลัง</option>
            {Array.from(new Set(vehicles.map(v => v.warehouse_id))).map(id => (
              <option key={id} value={id}>{id} - {vehicles.find(v => v.warehouse_id === id)?.warehouse_name}</option>
            ))}
          </select>
          <div className="relative w-full sm:w-64">
            <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <input type="text" placeholder="ค้นหาเลขตัวถัง, ทะเบียน..." value={vehicleSearch} onChange={e => setVehicleSearch(e.target.value)} className="w-full bg-zinc-50 border border-zinc-200 text-zinc-800 placeholder-zinc-400 rounded-lg pl-9 pr-3 py-1.5 text-sm outline-none focus:bg-white focus:border-primary-500 transition-all" />
          </div>
          <ColumnVisibilitySelector
            columns={ALL_COLUMNS}
            visibleKeys={visibleCols}
            onChange={setVisibleCols}
            hideIcon={true}
          />
        </div>
      </div>

      <div className="overflow-x-auto relative border border-zinc-200 rounded-xl bg-white">
        {/* Selection Summary Bar */}
        {selectionSummary && !isReadOnly && (
          <div className="sticky bottom-0 left-0 right-0 bg-primary-600 text-primary-text px-8 py-4 flex items-center justify-between shadow-[0_-10px_40px_rgba(234,88,12,0.3)] animate-in slide-in-from-bottom duration-300 z-20">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/20 rounded-xl"><TbChecklist size={22} /></div>
                <div>
                  <BodyText as="p" className="text-[10px] font-medium uppercase opacity-70 tracking-widest leading-none">Selected</BodyText>
                  <BodyText as="p" className="text-xl font-medium leading-none mt-1.5">{selectionSummary.count} คัน</BodyText>
                </div>
              </div>
              <div className="w-[1px] h-10 bg-white/20" />
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/20 rounded-xl"><TbClockBolt size={22} /></div>
                <div>
                  <BodyText as="p" className="text-[10px] font-medium uppercase opacity-70 tracking-widest leading-none">Avg Aging</BodyText>
                  <BodyText as="p" className="text-xl font-medium leading-none mt-1.5">{selectionSummary.avgAging} วัน</BodyText>
                </div>
              </div>
              <div className="w-[1px] h-10 bg-white/20" />
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-white/20 rounded-xl"><TbFolder size={22} /></div>
                <div>
                  <BodyText as="p" className="text-[10px] font-medium uppercase opacity-70 tracking-widest leading-none">Warehouses</BodyText>
                  <BodyText as="p" className="text-xl font-medium leading-none mt-1.5 truncate max-w-[200px]">{selectionSummary.warehouses.join(', ')}</BodyText>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => setSelectedIds(new Set())} className="px-6 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-sm font-semibold transition-all active:scale-95">ล้างข้อมูล</button>
              <button onClick={onConfirmSelection} className="px-10 py-3 bg-white text-primary-600 rounded-2xl text-sm font-semibold hover:bg-primary-50 transition-all shadow-xl active:scale-95 uppercase tracking-tight">ยืนยันรายการ</button>
            </div>
          </div>
        )}

        {/* Table */}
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
            {filteredVehicles.length === 0 ? (
              <tr><td colSpan={visibleCols.length + 1} className="px-4 py-16 text-center text-zinc-400 font-semibold italic opacity-60">ไม่พบข้อมูลรถในคลัง</td></tr>
            ) : paginatedVehicles.map(v => {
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
                  {isColVisible('chassis_no') && <td className="px-4 py-3 font-semibold text-primary-600 tracking-tight text-xs tabular-nums border-r border-zinc-100">{v.chassis_no}</td>}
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
                  {isColVisible('status_date') && <td className="px-4 py-3 text-center text-xs font-semibold text-zinc-600 tabular-nums">{v.status_date || '-'}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={vehiclePage}
        totalItems={filteredVehicles.length}
        pageSize={vehiclePageSize}
        onPageChange={setVehiclePage}
        onPageSizeChange={size => { setVehiclePageSize(size); setVehiclePage(1); }}
      />

      <div className="bg-slate-50/50 px-10 py-5 border-t border-slate-100 flex items-center justify-between">
        <BodyText as="span" className="text-sm font-medium text-slate-500 uppercase tracking-widest leading-none">Total: {filteredVehicles.length} Vehicles</BodyText>
        {whFilter !== 'all' && (
          <button onClick={() => setWhFilter('all')} className="text-sm font-semibold text-primary-500 hover:text-primary-700 uppercase underline underline-offset-8 transition-colors">
            Clear Warehouse Filter
          </button>
        )}
      </div>
    </div>
  );
};

export default RecallStockTable;
