import { TbTrash, TbPlus, TbFileDescription, TbCircleCheckFilled, TbCircle, TbTools } from 'react-icons/tb';
import { useState } from 'react';
import { FormTable } from '@/components';
import type { FormColumnDefinition  } from '@/components';
import type { RepairLineFormData } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface RepairPartsTableProps {
  repairLines: RepairLineFormData[];
  setRepairLines: (lines: RepairLineFormData[]) => void;
  vatRate: number;
  isReadOnly?: boolean;
}

const RepairPartsTable = ({
  repairLines,
  setRepairLines,
  vatRate,
  isReadOnly = false
}: RepairPartsTableProps) => {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  const totalBeforeVat = repairLines.reduce((s, l) => s + (l.quantity * (l.unit_cost || 0)), 0);
  const totalVat = Math.round(totalBeforeVat * (vatRate / 100) * 100) / 100;
  const totalAmount = totalBeforeVat + totalVat;

  const addLine = () => {
    setRepairLines([...repairLines, {
      item_name: '',
      quantity: 1,
      unit_cost: 0,
      item_vat: 0,
      total_inc_vat: 0
    }]);
  };

  const updateLine = (idx: number, key: keyof RepairLineFormData, val: string | number) => {
    setRepairLines(repairLines.map((l, i) => i === idx ? { ...l, [key]: val } : l));
  };

  const removeLine = (idx: number) => {
    setRepairLines(repairLines.filter((_, i) => i !== idx));
    setSelectedIndices(prev => prev.filter(i => i !== idx).map(i => i > idx ? i - 1 : i));
  };

  const toggleSelect = (idx: number) => {
    setSelectedIndices(prev =>
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    );
  };

  const columns: FormColumnDefinition<RepairLineFormData>[] = [
    {
      header: 'เลือก',
      align: 'center',
      width: '4rem',
      render: (_, idx) => {
        const isSelected = selectedIndices.includes(idx);
        return (
          <button type="button" onClick={() => !isReadOnly && toggleSelect(idx)} disabled={isReadOnly} className={`${isSelected ? 'text-primary-500' : 'text-gray-300 hover:text-gray-400'} ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}>
            {isSelected ? <TbCircleCheckFilled size={24} /> : <TbCircle size={24} />}
          </button>
        );
      }
    },
    {
      header: 'รายการสินค้า',
      render: (line, idx) => (
        <input type="text" value={line.item_name} onChange={e => updateLine(idx, 'item_name', e.target.value)} readOnly={isReadOnly}
          className={`w-full bg-transparent border-none focus:ring-0 px-2 py-2 text-base font-semibold text-gray-900 placeholder:text-gray-300 ${isReadOnly ? 'cursor-not-allowed text-gray-500' : ''}`}
          placeholder="ชื่ออะไหล่ หรือ รายการซ่อม..." />
      )
    },
    {
      header: 'จำนวน',
      align: 'center',
      width: '8rem',
      render: (line, idx) => (
        <input type="text" inputMode="decimal" value={line.quantity} onChange={e => updateLine(idx, 'quantity', Number(e.target.value.replace(/[^0-9.]/g, '')))} readOnly={isReadOnly}
          className={`w-full bg-transparent border-none focus:ring-0 px-2 py-2 text-center text-base font-semibold text-gray-900 ${isReadOnly ? 'cursor-not-allowed text-gray-500' : ''}`} />
      )
    },
    {
      header: 'ราคาต่อหน่วย',
      align: 'right',
      width: '10rem',
      render: (line, idx) => (
        <input type="text" inputMode="decimal" value={line.unit_cost} onChange={e => updateLine(idx, 'unit_cost', Number(e.target.value.replace(/[^0-9.]/g, '')))} readOnly={isReadOnly}
          className={`w-full bg-transparent border-none focus:ring-0 px-2 py-2 text-right text-base font-semibold text-gray-900 tabular-nums ${isReadOnly ? 'cursor-not-allowed text-gray-500' : ''}`} />
      )
    },
    {
      header: 'ราคาทุนรวม',
      align: 'right',
      width: '10rem',
      render: (line) => {
        const lineTotal = line.quantity * (line.unit_cost || 0);
        return <BodyText as="span" className="text-sm font-semibold text-gray-900 tabular-nums">{lineTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
      }
    },
    {
      header: 'ยอดสุทธิ (+VAT)',
      align: 'right',
      width: '12rem',
      render: (line) => {
        const lineTotal = line.quantity * (line.unit_cost || 0);
        const lineWithVat = lineTotal * (1 + vatRate / 100);
        return <BodyText as="span" className="text-sm font-bold text-gray-900 tabular-nums">{lineWithVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</BodyText>
      }
    },
    {
      header: '',
      align: 'center',
      width: '4rem',
      render: (_, idx) => !isReadOnly && (
        <button type="button" onClick={() => removeLine(idx)} className="p-2 hover:bg-gray-100 hover:text-red-600 text-gray-400 rounded-lg transition-colors">
          <TbTrash size={18} />
        </button>
      )
    }
  ];

  return (
    <div className="py-2">
      <FormTable
        title="รายการสินค้า"
        icon={TbFileDescription}
        columns={columns}
        data={repairLines}
        rowClassName={(_, idx) => selectedIndices.includes(idx) ? 'bg-primary-50/30' : ''}
        emptyContent={
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="p-5 bg-gray-50 rounded-full border border-gray-100 shadow-inner mb-4">
              <TbTools className="w-8 h-8 text-gray-300" />
            </div>
            <SectionTitle as="h3" className="text-base font-bold text-gray-900 tracking-tight mb-1">ยังไม่มีรายการซ่อม/อะไหล่</SectionTitle>
            <BodyText as="p" className="text-sm text-gray-500 font-semibold text-center max-w-sm leading-relaxed">
              คลิกปุ่ม &quot;เพิ่มรายการงานซ่อม&quot; ด้านล่างเพื่อเพิ่มข้อมูล
            </BodyText>
          </div>
        }
        footer={
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 px-8 py-6">
            <div className="flex items-center gap-4">
              {!isReadOnly && (
                <>
                  <button type="button" onClick={addLine} className="px-6 py-3 bg-gray-900 text-white rounded-xl text-sm font-semibold hover:bg-gray-800 flex items-center gap-2 shadow-sm transition-all active:scale-95">
                    <TbPlus size={18} /> เพิ่มรายการซ่อม
                  </button>
                  {selectedIndices.length > 0 && (
                    <button type="button" onClick={() => { setRepairLines(repairLines.filter((_, i) => !selectedIndices.includes(i))); setSelectedIndices([]); }}
                      className="px-6 py-3 bg-white text-red-600 border border-red-200 rounded-xl text-sm font-semibold hover:bg-red-50 flex items-center gap-2 shadow-sm transition-all active:scale-95">
                      <TbTrash size={18} /> ลบที่เลือก ({selectedIndices.length})
                    </button>
                  )}
                </>
              )}
            </div>

            <div className="flex flex-col">
              <div className="grid grid-cols-3 text-center mb-3">
                <BodyText as="span" className="text-xs sm:text-sm font-semibold text-gray-500 uppercase tracking-wider">ยอดรวมก่อนภาษี</BodyText>
                <BodyText as="span" className="text-xs sm:text-sm font-semibold text-gray-500 uppercase tracking-wider">ภาษีมูลค่าเพิ่ม</BodyText>
                <BodyText as="span" className="text-xs sm:text-sm font-bold text-gray-800 uppercase tracking-wider">ยอดสุทธิ</BodyText>
              </div>
              <div className="grid grid-cols-3 divide-x divide-gray-200 bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-center bg-gray-50/50">
                  <BodyText as="span" className="text-base sm:text-lg font-semibold text-gray-900 tabular-nums">
                    {totalBeforeVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </BodyText>
                </div>
                <div className="px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-center bg-gray-50/50">
                  <BodyText as="span" className="text-base sm:text-lg font-semibold text-gray-900 tabular-nums">
                    {totalVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </BodyText>
                </div>
                <div className="px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-center bg-gray-100/50">
                  <BodyText as="span" className="text-lg sm:text-xl font-bold text-gray-950 tabular-nums">
                    {totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </BodyText>
                </div>
              </div>
            </div>
          </div>
        }
      />
    </div>
  );
};

export default RepairPartsTable;
