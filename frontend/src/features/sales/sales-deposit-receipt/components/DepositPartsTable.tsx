import { SectionTitle } from '@/components';
import React, {} from 'react';
import { TbTrash, TbPlus } from 'react-icons/tb';
export interface DepositPart {
  id: string;
  part_code: string;
  part_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface DepositPartsTableProps {
  parts: DepositPart[];
  onChange: (parts: DepositPart[]) => void;
}

export const DepositPartsTable: React.FC<DepositPartsTableProps> = ({ parts, onChange }) => {
  const handleDelete = (id: string) => {
    onChange(parts.filter(p => p.id !== id));
  };

  const handleAdd = () => {
    const newPart: DepositPart = {
      id: `p${Date.now()}`,
      part_code: '',
      part_name: '',
      quantity: 1,
      unit_price: 0,
      total_price: 0
    };
    onChange([...parts, newPart]);
  };

  const handleChange = (id: string, field: keyof DepositPart, value: string | number) => {
    onChange(parts.map(p => {
      if (p.id === id) {
        const updated = { ...p, [field]: value };
        // Recalculate total if qty or price changes
        if (field === 'quantity' || field === 'unit_price') {
          updated.total_price = (Number(updated.quantity) || 0) * (Number(updated.unit_price) || 0);
        }
        return updated;
      }
      return p;
    }));
  };

  return (
    <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white mt-4">
      <div className="bg-primary-50/50 p-4 border-b border-gray-200 flex justify-between items-center">
        <SectionTitle as="h3" className="font-semibold text-primary-800">รายการอะไหล่</SectionTitle>
        <button 
          onClick={handleAdd}
          className="text-xs font-bold text-primary-600 bg-primary-100 hover:bg-primary-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors"
        >
          <TbPlus size={14} /> เพิ่มรายการ
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-semibold">
              <th className="p-3 w-48">รหัสอะไหล่</th>
              <th className="p-3">ชื่ออะไหล่</th>
              <th className="p-3 w-24 text-right">จำนวน</th>
              <th className="p-3 w-32 text-right">ราคาขาย</th>
              <th className="p-3 w-32 text-right">รวม</th>
              <th className="p-3 w-16 text-center"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {parts.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-400">
                  ไม่มีรายการอะไหล่ กดปุ่ม "เพิ่มรายการ" ด้านบนเพื่อเลือกอะไหล่
                </td>
              </tr>
            ) : (
              parts.map((part) => (
                <tr key={part.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-2">
                    <input 
                      type="text" 
                      value={part.part_code}
                      onChange={e => handleChange(part.id, 'part_code', e.target.value)}
                      placeholder="เช่น PT-001"
                      className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 uppercase font-mono"
                    />
                  </td>
                  <td className="p-2">
                    <input 
                      type="text" 
                      value={part.part_name}
                      onChange={e => handleChange(part.id, 'part_name', e.target.value)}
                      placeholder="ระบุชื่ออะไหล่"
                      className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                    />
                  </td>
                  <td className="p-2">
                    <input 
                      type="text" 
                      inputMode="numeric"
                      value={part.quantity || ''}
                      onChange={e => {
                        const val = e.target.value.replace(/[^0-9.]/g, '');
                        handleChange(part.id, 'quantity', Number(val));
                      }}
                      className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-right"
                    />
                  </td>
                  <td className="p-2">
                    <input 
                      type="text" 
                      inputMode="numeric"
                      value={part.unit_price || ''}
                      onChange={e => {
                        const val = e.target.value.replace(/[^0-9.]/g, '');
                        handleChange(part.id, 'unit_price', Number(val));
                      }}
                      className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-right"
                    />
                  </td>
                  <td className="p-3 text-right font-semibold text-gray-800 bg-gray-50/50">
                    {part.total_price.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="p-2 text-center">
                    <button 
                      onClick={() => handleDelete(part.id)}
                      className="text-gray-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-colors inline-flex"
                      title="ลบรายการ"
                    >
                      <TbTrash size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
