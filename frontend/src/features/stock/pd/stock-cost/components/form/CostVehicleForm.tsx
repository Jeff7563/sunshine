import React, { useState, useMemo } from 'react';
import { TbSearch, TbMotorbike, TbInfoCircle } from 'react-icons/tb';
import { FaCheck } from 'react-icons/fa6';
import { DataGrid } from '@/components';
import type { DataGridColumn } from '@/components/data-display/DataGrid';
import type { CostVehicleItem } from '@/regionAPI/st/st_stock_cost/types';
import { BodyText } from '@/components/data-display/Typography';

interface CostVehicleFormProps {
  vehicleList: CostVehicleItem[];
  setVehicleList: React.Dispatch<React.SetStateAction<CostVehicleItem[]>>;
  vatRate: number;
  handleVehicleCostChange: (id: number, costPrice: number) => void;
  amountBeforeTaxValue: number;
  vatAmountValue: number;
  totalAmountIncTaxValue: number;
  isReadOnly?: boolean;
  /** When true, render flat inside tab panel (no nested card chrome) */
  embedded?: boolean;
}

interface CostVehicleUI extends CostVehicleItem {
  originalIndex: number;
  id: number;
  _isSelected?: boolean;
}

const CostVehicleForm = ({
  vehicleList,
  setVehicleList,
  vatRate,
  handleVehicleCostChange,
  amountBeforeTaxValue,
  vatAmountValue,
  totalAmountIncTaxValue,
  isReadOnly = false,
  embedded = false,
}: CostVehicleFormProps) => {
  const panelClass = embedded
    ? 'bg-zinc-50/80 border border-zinc-100 rounded-xl'
    : 'bg-white border border-gray-200 rounded-2xl shadow-sm';
  const tableWrapClass = embedded
    ? 'border border-zinc-100 rounded-xl overflow-hidden'
    : 'bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden';
  const footerClass = embedded
    ? 'bg-zinc-50 border border-zinc-100 rounded-xl p-6 md:p-8 flex flex-col lg:flex-row items-center justify-between gap-6'
    : 'bg-zinc-50 border border-zinc-200 rounded-2xl p-6 md:p-8 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-sm';
  const [filterMode, setFilterMode] = useState<'all' | 'selected'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isColumnSelectOpen, setIsColumnSelectOpen] = useState(false);

  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>({
    brand: true,
    model: true,
    color: true,
    chassis: true,
    engine: true,
    year: true,
    cost: true,
    vat: true,
    total: true,
  });

  // 1. Calculate stats based on _isSelected !== false
  const selectedCount = useMemo(() => {
    return vehicleList.filter(v => (v as any)._isSelected !== false).length;
  }, [vehicleList]);

  // 2. Filter list
  const displayedVehicles = useMemo(() => {
    let result = vehicleList.map((item, idx) => ({
      ...item,
      originalIndex: idx,
      id: item.id
    }));

    if (filterMode === 'selected') {
      result = result.filter(v => (v as any)._isSelected !== false);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      result = result.filter(v => 
        (v.chassis_no || '').toLowerCase().includes(q) ||
        (v.brand || '').toLowerCase().includes(q) ||
        (v.model_desc || (v as any).model || '').toLowerCase().includes(q)
      );
    }

    return result;
  }, [vehicleList, filterMode, searchTerm]);

  // 3. Selection Toggle handlers
  const toggleSelection = (idx: number, currentSelected: boolean) => {
    setVehicleList(prev => prev.map((v, i) => i === idx ? ({ ...v, _isSelected: !currentSelected } as any) : v));
  };

  const toggleAllSelection = (select: boolean) => {
    setVehicleList(prev => prev.map(v => ({ ...v, _isSelected: select })));
  };

  // 4. DataGrid Columns
  const columns: DataGridColumn<CostVehicleUI>[] = [
    {
      header: (
        <button
          type="button"
          disabled={isReadOnly}
          onClick={() => {
            const allSelected = selectedCount === vehicleList.length;
            toggleAllSelection(!allSelected);
          }}
          className={`w-7 h-7 rounded-full flex items-center justify-center transition-all border-2 mx-auto ${
            selectedCount === vehicleList.length && vehicleList.length > 0
              ? 'bg-primary-500 border-primary-500 text-white shadow-md'
              : 'bg-white border-gray-300 text-transparent hover:border-primary-400'
          } disabled:opacity-50`}
        >
          <FaCheck size={12} className={selectedCount === vehicleList.length ? 'opacity-100' : 'opacity-0'} />
        </button>
      ),
      width: '60px',
      align: 'center',
      render: (row) => {
        const isSelected = row._isSelected !== false;
        return (
          <button
            type="button"
            disabled={isReadOnly}
            onClick={(e) => {
              e.stopPropagation();
              toggleSelection(row.originalIndex, isSelected);
            }}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all border-2 mx-auto ${
              isSelected 
                ? 'bg-primary-500 border-primary-500 text-white shadow-md shadow-primary-500/40 hover:bg-primary-600 hover:border-primary-600' 
                : 'bg-white border-gray-300 text-transparent hover:border-primary-400'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <FaCheck size={12} className={isSelected ? 'opacity-100' : 'opacity-0'} />
          </button>
        );
      }
    },
    {
      header: 'ลำดับ',
      width: '65px',
      align: 'center',
      render: (row) => (
        <BodyText as="span" className="w-6 h-6 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center text-xs font-semibold mx-auto">
          {row.originalIndex + 1}
        </BodyText>
      )
    },
    {
      header: 'ยี่ห้อ',
      key: 'brand',
      sortable: true,
      render: (row) => <BodyText as="span" className="font-semibold text-gray-905 uppercase">{row.brand || '-'}</BodyText>
    },
    {
      header: 'รุ่น',
      key: 'model_desc',
      sortable: true,
      render: (row) => <BodyText className="text-gray-800 uppercase truncate max-w-[150px] font-medium">{row.model_desc || (row as any).model || '-'}</BodyText>
    },
    {
      header: 'สี',
      key: 'color',
      sortable: true,
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          <BodyText as="span" className="text-gray-750 uppercase text-xs font-medium">{row.color || '-'}</BodyText>
          <BodyText as="span" className="text-gray-500 text-[10px]">{row.cc ? `${row.cc} CC` : '-'}</BodyText>
        </div>
      )
    },
    {
      header: 'เลขตัวถัง',
      key: 'chassis_no',
      sortable: true,
      render: (row) => <BodyText as="span" className="font-mono text-gray-905 tracking-tight uppercase font-semibold">{row.chassis_no || '-'}</BodyText>
    },
    {
      header: 'เลขเครื่อง',
      key: 'engine_no',
      sortable: true,
      render: (row) => <BodyText as="span" className="font-mono text-gray-700 tracking-tight uppercase font-medium">{row.engine_no || '-'}</BodyText>
    },
    {
      header: 'ปีผลิต/จดทะเบียน',
      key: 'manufacture_year',
      sortable: true,
      render: (row) => (
        <BodyText as="span" className="text-xs text-gray-600 font-medium">
          {row.manufacture_year || '-'} {row.registration_date ? ` / ${new Date(row.registration_date).toLocaleDateString('th-TH')}` : ''}
        </BodyText>
      )
    },
    {
      header: 'ราคาก่อนภาษี',
      key: 'cost_price',
      sortable: true,
      width: '220px',
      align: 'right',
      render: (row) => (
        <div className="relative flex items-center bg-white border border-zinc-200 rounded-xl focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/10 transition-all shadow-inner overflow-hidden max-w-[190px] ml-auto">
          <span className="pl-3 pr-2 text-zinc-400 text-xs font-bold select-none border-r border-zinc-100 bg-zinc-50/50 py-2.5">
            ฿
          </span>
          <input
            type="text"
            inputMode="decimal"
            value={row.cost_price || ''}
            onChange={(e) => handleVehicleCostChange(row.id, Number(e.target.value.replace(/[^0-9.]/g, '')))}
            disabled={isReadOnly}
            className={`w-full bg-transparent px-3 py-2.5 outline-none font-semibold text-gray-800 text-right text-sm ${
              isReadOnly ? 'pointer-events-none opacity-50' : ''
            }`}
            placeholder="0.00"
          />
        </div>
      )
    },
    {
      header: 'ภาษี',
      key: 'vat',
      sortable: false,
      width: '140px',
      align: 'right',
      render: (row) => {
        const vatVal = Math.round(((row.cost_price * vatRate) / 100) * 100) / 100;
        return (
          <BodyText as="span" className="font-medium text-gray-700 tabular-nums">
            {vatVal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </BodyText>
        );
      }
    },
    {
      header: 'รวมสุทธิ',
      key: 'total',
      sortable: false,
      width: '160px',
      align: 'right',
      render: (row) => {
        const vatVal = Math.round(((row.cost_price * vatRate) / 100) * 100) / 100;
        const totalVal = row.cost_price + vatVal;
        return (
          <BodyText as="span" className="font-semibold text-primary-600 tabular-nums">
            {totalVal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </BodyText>
        );
      }
    }
  ];

  const activeColumns = columns.filter(col => {
    if (col.key === 'cost_price') return visibleColumns.cost;
    if (col.key === 'brand') return visibleColumns.brand;
    if (col.key === 'model_desc') return visibleColumns.model;
    if (col.key === 'color') return visibleColumns.color;
    if (col.key === 'chassis_no') return visibleColumns.chassis;
    if (col.key === 'engine_no') return visibleColumns.engine;
    if (col.key === 'manufacture_year') return visibleColumns.year;
    if (col.key === 'vat') return visibleColumns.vat;
    if (col.key === 'total') return visibleColumns.total;
    return true; // Checkbox and Index are always visible
  });

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Top Action Bar & Summary (Matching /stock/transfer style) */}
      <div className={`${panelClass} flex flex-col md:flex-row items-center justify-between p-4 gap-4 relative z-50`}>
        {/* Left: Summary Stats */}
        <div className="flex items-center gap-6 px-4">
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-gray-500 uppercase tracking-widest mb-1">จำนวนรถทั้งหมด</span>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-gray-800 leading-none">{vehicleList.length}</span>
              <span className="text-[13px] font-medium text-gray-500 leading-none pb-0.5">คัน</span>
            </div>
          </div>
          
          <div className="w-px h-10 bg-gray-200"></div>

          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-primary-500 uppercase tracking-widest mb-1">จำนวนรถที่เลือกคำนวณ</span>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-primary-600 leading-none">{selectedCount}</span>
              <span className="text-[13px] font-medium text-primary-500/70 leading-none pb-0.5">คัน</span>
            </div>
          </div>
        </div>

        {/* Right: Search & Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          {/* Filter Tabs */}
          <div className="flex items-center bg-gray-100/80 p-1 rounded-xl">
            <button 
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-4 py-2 rounded-lg text-[13px] font-medium transition-all ${filterMode === 'all' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              แสดงทั้งหมด
            </button>
            <button 
              type="button"
              onClick={() => setFilterMode('selected')}
              className={`px-4 py-2 rounded-lg text-[13px] font-medium transition-all flex items-center gap-2 ${filterMode === 'selected' ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500 hover:text-primary-600'}`}
            >
              เฉพาะที่เลือก {selectedCount > 0 && <span className="bg-primary-100 text-primary-600 px-2 py-0.5 rounded-full text-[10px] font-semibold">{selectedCount}</span>}
            </button>
          </div>

          {/* Column Visibility Filter */}
          <div className="relative inline-block text-left">
            <button 
              type="button"
              onClick={() => setIsColumnSelectOpen(!isColumnSelectOpen)}
              className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-[13px] font-medium text-gray-700 hover:bg-gray-100 transition-all shadow-sm"
            >
              เลือกคอลัมน์
            </button>
            {isColumnSelectOpen && (
              <div className="absolute right-0 mt-2 w-56 origin-top-right divide-y divide-gray-100 rounded-md bg-white shadow-lg ring-1 ring-black/5 focus:outline-none z-[100]">
                <div className="p-2 space-y-1 max-h-60 overflow-y-auto">
                  {Object.keys(visibleColumns).map((key) => {
                    const labelMap: Record<string, string> = {
                      brand: 'ยี่ห้อ', model: 'รุ่น', color: 'สี', chassis: 'เลขตัวถัง',
                      engine: 'เลขเครื่อง', year: 'ปีผลิต/จดทะเบียน', cost: 'ราคาก่อนภาษี',
                      vat: 'ภาษี', total: 'รวมสุทธิ'
                    };
                    return (
                      <label key={key} className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md cursor-pointer">
                        <input
                          type="checkbox"
                          checked={visibleColumns[key]}
                          onChange={(e) => setVisibleColumns(prev => ({ ...prev, [key]: e.target.checked }))}
                          className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                        />
                        {labelMap[key]}
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Search Box */}
          <div className="relative">
            <TbSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="ค้นหาเลขตัวถัง, รุ่น..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-[13px] font-normal focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all w-56 md:w-64"
            />
          </div>
        </div>
      </div>

      {/* Main Single Table (DataGrid) */}
      <div className={tableWrapClass}>
        <DataGrid<CostVehicleUI>
          columns={activeColumns}
          data={displayedVehicles}
          emptyMessage={
            <div className="py-16 flex flex-col items-center justify-center text-gray-400">
              <TbMotorbike size={48} className="mb-4 text-gray-200" />
              <p className="text-base font-bold text-gray-500">ไม่พบรายการรถ</p>
              <p className="text-[13px] font-semibold mt-1">
                {filterMode === 'selected' ? 'ยังไม่มีการเลือกรถสำหรับคำนวณต้นทุน' : 'ยังไม่มีรถในบิลรับ หรือลองเปลี่ยนคำค้นหา'}
              </p>
            </div>
          }
          rowClassName={(row) => {
            const isSelected = row._isSelected !== false;
            if (isSelected) return 'bg-primary-50/20 hover:bg-primary-100/10 transition-colors border-l-4 border-primary-500';
            return 'hover:bg-gray-50 transition-colors border-l-4 border-transparent opacity-75';
          }}
        />
      </div>

      {/* Footer Controls & Summary (Styled and Clean) */}
      <div className={footerClass}>
        <div className="flex items-start gap-4">
          <div className="p-3 bg-white border border-zinc-200 rounded-xl text-primary-500 shadow-sm shrink-0">
            <TbInfoCircle size={24} />
          </div>
          <div>
            <BodyText className="font-bold text-zinc-800 text-sm">การคำนวณราคาทุนรวมสุทธิ</BodyText>
            <BodyText className="text-xs text-zinc-400 mt-1 leading-relaxed max-w-sm">
              ระบบจะนำเอาเฉพาะราคาทุนรถคันที่ติ๊กถูกมาคิดยอดเงินรวม เพื่อคำนวณภาษีมูลค่าเพิ่ม ({vatRate}%) และยอดสุทธิของเอกสารฉบับนี้
            </BodyText>
          </div>
        </div>

        <div className="flex bg-white border border-zinc-200 rounded-xl divide-x divide-zinc-200 shadow-sm overflow-hidden w-full lg:w-auto">
          <div className="flex-1 lg:flex-initial px-6 py-4 min-w-[150px] text-center">
            <BodyText className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold mb-1">ต้นทุนก่อนภาษีรวม</BodyText>
            <BodyText className="text-base font-bold text-zinc-700 tabular-nums">
              {amountBeforeTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </BodyText>
          </div>
          <div className="flex-1 lg:flex-initial px-6 py-4 min-w-[150px] text-center">
            <BodyText className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold mb-1">ภาษีมูลค่าเพิ่มรวม</BodyText>
            <BodyText className="text-base font-bold text-zinc-700 tabular-nums">
              {vatAmountValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </BodyText>
          </div>
          <div className="flex-1 lg:flex-initial px-6 py-4 min-w-[180px] text-center bg-zinc-50/50">
            <BodyText className="text-[10px] text-primary-500 uppercase tracking-wider font-bold mb-1">ยอดเงินสุทธิทั้งสิ้น</BodyText>
            <BodyText className="text-lg font-black text-primary-600 tabular-nums">
              {totalAmountIncTaxValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </BodyText>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CostVehicleForm;
