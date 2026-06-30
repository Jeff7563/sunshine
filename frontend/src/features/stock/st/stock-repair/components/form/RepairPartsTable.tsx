import { useState, useMemo } from 'react';
import { TbTrash, TbPlus, TbSearch, TbTools } from 'react-icons/tb';
import { FaCheck } from 'react-icons/fa6';
import { DataGrid, Button } from '@/components';
import type { DataGridColumn } from '@/components/data-display/DataGrid';
import type { RepairLineFormData } from '@/regionAPI/st/st_stock_repair/types';
import { BodyText } from '@/components/data-display/Typography';

interface RepairPartsTableProps {
  repairLines: RepairLineFormData[];
  setRepairLines: (lines: RepairLineFormData[]) => void;
  vatRate: number;
  isReadOnly?: boolean;
  /** Flat inside parent card (no heavy nested chrome) */
  embedded?: boolean;
  onImportExcel?: () => void;
  jobNo?: string;
}

interface RepairLineUI extends RepairLineFormData {
  originalIndex: number;
  id: string | number;
  _isSelected?: boolean;
  tempId?: string;
}

const RepairPartsTable = ({
  repairLines,
  setRepairLines,
  vatRate,
  isReadOnly = false,
  embedded = false,
  onImportExcel,
  jobNo = '',
}: RepairPartsTableProps) => {
  const panelClass = embedded
    ? 'bg-zinc-50/80 border border-zinc-100 rounded-xl'
    : 'bg-white border border-gray-200 rounded-2xl shadow-sm relative z-50';
  const tableWrapClass = embedded
    ? 'border border-zinc-100 rounded-xl overflow-hidden'
    : 'bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden';
  const footerClass = embedded
    ? 'bg-zinc-50 border border-zinc-100 rounded-xl p-6 md:p-8 flex flex-col lg:flex-row items-center justify-between gap-6'
    : 'flex flex-col lg:flex-row items-center justify-between gap-6 bg-zinc-50 border border-zinc-200 rounded-2xl p-6 md:p-8 shadow-sm';
  const [filterMode, setFilterMode] = useState<'all' | 'selected'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isColumnSelectOpen, setIsColumnSelectOpen] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState<string[]>(
    ['select', 'index', 'job_no', 'item_name', 'quantity', 'unit_cost', 'total_before_vat', 'total_after_vat', 'actions']
  );

  // 1. Calculate stats based on _isSelected !== false
  const selectedCount = useMemo(() => {
    return repairLines.filter(l => (l as any)._isSelected !== false).length;
  }, [repairLines]);

  const totalBeforeVat = useMemo(() => {
    return repairLines.reduce((s, l) => {
      if ((l as any)._isSelected === false) return s;
      return s + (l.quantity * (l.unit_cost || 0));
    }, 0);
  }, [repairLines]);

  const totalVat = Math.round(totalBeforeVat * (vatRate / 100) * 100) / 100;
  const totalAmount = totalBeforeVat + totalVat;

  // 2. Prepare lines with unique key & index info
  const displayedLines = useMemo(() => {
    let result = repairLines.map((line, idx) => ({
      ...line,
      originalIndex: idx,
      id: (line as any).id || (line as any).tempId || `line_${idx}`
    }));

    if (filterMode === 'selected') {
      result = result.filter(line => (line as any)._isSelected !== false);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      result = result.filter(line => (line.item_name || '').toLowerCase().includes(q));
    }

    return result;
  }, [repairLines, filterMode, searchTerm]);

  // 3. Edit line handlers
  const addLine = () => {
    const newTempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setRepairLines([
      ...repairLines,
      {
        item_name: '',
        quantity: 1,
        unit_cost: 0,
        item_vat: 0,
        total_inc_vat: 0,
        _isSelected: true,
        tempId: newTempId
      } as any
    ]);
  };

  const updateLine = (idx: number, key: keyof RepairLineFormData | '_isSelected' | 'tempId', val: any) => {
    setRepairLines(repairLines.map((l, i) => i === idx ? { ...l, [key]: val } : l));
  };

  const removeLine = (idx: number) => {
    setRepairLines(repairLines.filter((_, i) => i !== idx));
  };

  const removeSelectedLines = () => {
    setRepairLines(repairLines.filter((l) => (l as any)._isSelected === false));
  };

  // 4. DataGrid Columns
  const allColumns: DataGridColumn<RepairLineUI>[] = [
    {
      key: 'select',
      header: 'เลือก',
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
              updateLine(row.originalIndex, '_isSelected', !isSelected);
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
      key: 'index',
      header: 'ลำดับ',
      width: '60px',
      align: 'center',
      render: (row) => (
        <BodyText as="span" className="w-6 h-6 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center text-xs font-semibold mx-auto">
          {row.originalIndex + 1}
        </BodyText>
      )
    },
    {
      key: 'job_no',
      header: 'เลขที่ Job',
      width: '120px',
      render: () => (
        <BodyText as="span" className="text-sm font-medium text-gray-700">
          {jobNo || '-'}
        </BodyText>
      )
    },
    {
      key: 'item_name',
      header: 'ชื่ออะไหล่ / รายการซ่อม *',
      render: (row) => (
        <input
          type="text"
          value={row.item_name}
          onChange={(e) => updateLine(row.originalIndex, 'item_name', e.target.value)}
          readOnly={isReadOnly}
          className={`w-full px-3 py-2.5 rounded-xl border border-zinc-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none text-sm font-semibold text-zinc-800 bg-white shadow-inner ${isReadOnly ? 'cursor-not-allowed text-zinc-500 bg-zinc-50' : ''}`}
          placeholder="ระบุชื่ออะไหล่..."
        />
      )
    },
    {
      key: 'quantity',
      header: 'จำนวน',
      width: '120px',
      align: 'center',
      render: (row) => (
        <input
          type="text"
          inputMode="decimal"
          value={row.quantity}
          onChange={(e) => {
            const cleanedVal = e.target.value.replace(/[^0-9.]/g, '');
            updateLine(row.originalIndex, 'quantity', Number(cleanedVal) || 0);
          }}
          readOnly={isReadOnly}
          className={`w-full px-3 py-2.5 rounded-xl border border-zinc-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none text-sm font-bold text-zinc-800 bg-white text-center shadow-inner ${isReadOnly ? 'cursor-not-allowed text-zinc-500 bg-zinc-50' : ''}`}
        />
      )
    },
    {
      key: 'unit_cost',
      header: 'ราคาต่อหน่วย (บาท)',
      width: '180px',
      align: 'right',
      render: (row) => (
        <div className="relative flex items-center bg-white border border-zinc-200 rounded-xl focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/10 transition-all shadow-inner overflow-hidden">
          <span className="pl-3 pr-2 text-zinc-400 text-xs font-bold select-none border-r border-zinc-100 bg-zinc-50/50 py-2.5">
            ฿
          </span>
          <input
            type="text"
            inputMode="decimal"
            value={row.unit_cost}
            onChange={(e) => {
              const cleanedVal = e.target.value.replace(/[^0-9.]/g, '');
              updateLine(row.originalIndex, 'unit_cost', Number(cleanedVal) || 0);
            }}
            readOnly={isReadOnly}
            className={`w-full bg-transparent px-3 py-2.5 outline-none font-bold text-zinc-800 text-right text-sm ${isReadOnly ? 'pointer-events-none opacity-50' : ''}`}
            placeholder="0.00"
            disabled={isReadOnly}
          />
        </div>
      )
    },
    {
      key: 'total_before_vat',
      header: 'ก่อนภาษี',
      width: '140px',
      align: 'right',
      render: (row) => {
        const lineTotal = row.quantity * (row.unit_cost || 0);
        return (
          <BodyText as="span" className="font-medium text-gray-700 tabular-nums">
            {lineTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </BodyText>
        );
      }
    },
    {
      key: 'total_after_vat',
      header: 'สุทธิ (+VAT)',
      width: '150px',
      align: 'right',
      render: (row) => {
        const lineTotal = row.quantity * (row.unit_cost || 0);
        const lineWithVat = lineTotal * (1 + vatRate / 100);
        return (
          <BodyText as="span" className="font-semibold text-primary-600 tabular-nums">
            {lineWithVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </BodyText>
        );
      }
    },
    {
      key: 'actions',
      header: '',
      width: '60px',
      align: 'center',
      render: (row) => {
        if (isReadOnly) return null;
        return (
          <button
            type="button"
            onClick={() => removeLine(row.originalIndex)}
            className="p-2 text-zinc-400 hover:text-red-500 rounded-xl hover:bg-red-50 hover:border hover:border-red-100 transition-colors"
            title="ลบรายการนี้"
          >
            <TbTrash size={18} />
          </button>
        );
      }
    }
  ];

  const columns = allColumns.filter(c => visibleColumns.includes(c.key as string));

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Top Action Bar & Summary (Matching /stock/transfer style) */}
      <div className={`${panelClass} flex flex-col md:flex-row items-center justify-between p-4 gap-4 relative z-50`}>
        {/* Left: Summary Stats */}
        <div className="flex items-center gap-6 px-4">
          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-gray-500 uppercase tracking-widest mb-1">รายการอะไหล่ทั้งหมด</span>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-gray-800 leading-none">{repairLines.length}</span>
              <span className="text-[13px] font-medium text-gray-500 leading-none pb-0.5">รายการ</span>
            </div>
          </div>
          
          <div className="w-px h-10 bg-gray-200"></div>

          <div className="flex flex-col">
            <span className="text-[11px] font-medium text-primary-500 uppercase tracking-widest mb-1">รายการที่เลือกติดตั้ง</span>
            <div className="flex items-end gap-2">
              <span className="text-2xl font-bold text-primary-600 leading-none">{selectedCount}</span>
              <span className="text-[13px] font-medium text-primary-500/70 leading-none pb-0.5">รายการ</span>
            </div>
          </div>
        </div>

        {/* Right: Actions, Search & Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          {/* 1. Import Excel */}
          {!isReadOnly && onImportExcel && (
            <button
              type="button"
              onClick={onImportExcel}
              className="px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-[13px] font-semibold flex items-center gap-2 transition-all active:scale-95 shadow-sm"
            >
              นำเข้าจาก Excel
            </button>
          )}

          {/* Bulk delete action if selection > 0 */}
          {selectedCount > 0 && !isReadOnly && (
            <button
              type="button"
              onClick={removeSelectedLines}
              className="px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 rounded-xl text-[13px] font-semibold flex items-center gap-2 transition-all active:scale-95 shadow-sm"
            >
              <TbTrash size={16} />
              ลบที่เลือก ({selectedCount})
            </button>
          )}

          {/* 2 & 3. Filter Tabs (All / Selected) */}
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

          {/* 4. Column Visibility Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsColumnSelectOpen(!isColumnSelectOpen)}
              className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-[13px] font-semibold flex items-center gap-2 hover:bg-gray-50 transition-all active:scale-95 shadow-sm"
            >
              เลือกคอลัมน์
            </button>
            
            {isColumnSelectOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                {allColumns.map(col => {
                  const isChecked = visibleColumns.includes(col.key as string);
                  return (
                    <label key={col.key as string} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 cursor-pointer transition-colors">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {
                          if (isChecked) {
                            setVisibleColumns(prev => prev.filter(k => k !== col.key));
                          } else {
                            setVisibleColumns(prev => [...prev, col.key as string]);
                          }
                        }}
                        className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-700">{col.header || 'เครื่องมือ'}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* 5. Search Box */}
          <div className="relative">
            <TbSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="ค้นหาชื่ออะไหล่..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-[13px] font-normal focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all w-48 md:w-56 lg:w-64"
            />
          </div>
        </div>
      </div>

      {/* Main Single Table (DataGrid) */}
      <div className={tableWrapClass}>
        <DataGrid<RepairLineUI>
          columns={columns}
          data={displayedLines}
          emptyMessage={
            <div className="py-16 flex flex-col items-center justify-center text-gray-400">
              <TbTools size={48} className="mb-4 text-gray-200" />
              <p className="text-base font-bold text-gray-500">ไม่พบรายการอะไหล่</p>
              <p className="text-[13px] font-semibold mt-1">
                {filterMode === 'selected' ? 'ยังไม่มีการเลือกรายการติดตั้ง' : 'ยังไม่มีการเพิ่มรายการอะไหล่ หรือลองเปลี่ยนคำค้นหา'}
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
        <div>
          {!isReadOnly && (
            <Button
              variant="dark"
              size="lg"
              icon={TbPlus}
              onClick={addLine}
            >
              เพิ่มรายการอะไหล่ / ค่าซ่อม
            </Button>
          )}
        </div>

        <div className="flex bg-white border border-zinc-200 rounded-xl divide-x divide-zinc-200 shadow-sm overflow-hidden w-full lg:w-auto">
          <div className="flex-1 lg:flex-initial px-6 py-4 min-w-[150px] text-center">
            <BodyText className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold mb-1">ยอดรวมก่อนภาษี</BodyText>
            <BodyText className="text-base font-bold text-zinc-700 tabular-nums">
              {totalBeforeVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </BodyText>
          </div>
          <div className="flex-1 lg:flex-initial px-6 py-4 min-w-[150px] text-center">
            <BodyText className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold mb-1">ภาษีมูลค่าเพิ่ม</BodyText>
            <BodyText className="text-base font-bold text-zinc-700 tabular-nums">
              {totalVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </BodyText>
          </div>
          <div className="flex-1 lg:flex-initial px-6 py-4 min-w-[180px] text-center bg-zinc-50/50">
            <BodyText className="text-[10px] text-primary-500 uppercase tracking-wider font-bold mb-1">ยอดรวมสุทธิทั้งสิ้น</BodyText>
            <BodyText className="text-lg font-black text-primary-600 tabular-nums">
              {totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </BodyText>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RepairPartsTable;
