import { SectionTitle } from '@/components';
import React, { useMemo, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { TbCheck, TbTruckDelivery } from 'react-icons/tb';
import { FaXmark } from 'react-icons/fa6';
import { mockStockVehicles } from '../mocks/approval.mock';

interface StockSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  brand: string;
  model: string;
  style: string;
  color: string;
  size: string;
  onSelect: (chassisNo: string, warehouse: string) => void;
}

export const StockSelectionModal: React.FC<StockSelectionModalProps> = ({
  isOpen,
  onClose,
  brand,
  model,
  style,
  color,
  size,
  onSelect
}) => {
  const [mounted, setMounted] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [tagFilter, setTagFilter] = useState<'N' | 'T' | 'G' | 'all'>('all');

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      document.body.style.overflow = 'hidden';
      setSelectedIdx(null);
    } else {
      setTimeout(() => setMounted(false), 200);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const matchingStocks = useMemo(() => {
    return mockStockVehicles.filter(
      (v) =>
        v.brand === brand &&
        v.model === model &&
        v.style === style &&
        v.color === color &&
        v.size === size &&
        v.status === 'พร้อมขาย' &&
        (tagFilter === 'all' || v.tag === tagFilter)
    );
  }, [brand, model, style, color, size, tagFilter]);

  const handleConfirm = () => {
    if (selectedIdx !== null && matchingStocks[selectedIdx]) {
      const stock = matchingStocks[selectedIdx];
      onSelect(stock.chassis_no, stock.warehouse);
      onClose();
    }
  };

  const handleRowDoubleClick = (idx: number) => {
    const stock = matchingStocks[idx];
    if (stock) {
      onSelect(stock.chassis_no, stock.warehouse);
      onClose();
    }
  };

  if (!isOpen && !mounted) return null;

  return createPortal(
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 transition-opacity duration-200 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-950/80 backdrop-blur-md" 
        onClick={onClose}
        onKeyDown={(e) => { if (e.key === 'Enter') onClose(); }}
      />

      {/* Modal - Exact V4 uiup Style */}
      <div className={`relative z-10 w-full max-w-[1200px] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-transform duration-200 ${isOpen ? 'scale-100' : 'scale-95'}`}>
        
        {/* Header */}
        <div className="bg-gray-950 px-8 py-5 flex items-center justify-between border-b-2 border-primary-500 shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-gray-900 rounded-lg border border-gray-800">
              <TbTruckDelivery className="text-primary-500" size={24} />
            </div>
            <div>
              <SectionTitle as="h3" className="text-xl font-semibold text-white tracking-tight">ค้นหาสต็อกที่ตรงกับใบจอง</SectionTitle>
              <p className="text-sm font-semibold text-gray-400 mt-0.5">รุ่น: {brand} {model} | สี: {color} | ขนาด: {size}</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-white hover:bg-gray-900 rounded-xl"
          >
            <FaXmark size={20} />
          </button>
        </div>

        {/* Tag Filter Bar */}
        <div className="px-8 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-3 shrink-0">
          <span className="text-sm font-semibold text-gray-600 whitespace-nowrap">ติ๊กเลือก:</span>
          {([{ v: 'all', l: 'ทั้งหมด' }, { v: 'N', l: 'ไม่ระบุ' }, { v: 'T', l: 'โอนรถ' }, { v: 'G', l: 'ของแถม' }] as const).map(opt => (
            <button
              key={opt.v}
              onClick={() => { setTagFilter(opt.v); setSelectedIdx(null); }}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-colors ${
                tagFilter === opt.v
                  ? 'bg-primary-500 text-white border-primary-500'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300 hover:text-primary-600'
              }`}
            >
              {opt.l}
            </button>
          ))}
        </div>

        {/* Info Bar */}
        <div className="p-4 bg-primary-50/50 border-b border-primary-100 flex items-center shrink-0">
          <span className="text-sm font-semibold text-gray-700">รายการรถในสต็อกที่ตรงกับสเปคและอยู่ในสถานะ <span className="text-primary-600 bg-primary-100 px-2 py-0.5 rounded-full">พร้อมขาย</span></span>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-20">
              <tr className="bg-gray-50 text-sm font-medium text-gray-500 uppercase tracking-wider border-b border-gray-100">
                <th className="px-6 py-4 w-20 text-center">ลำดับ</th>
                <th className="px-6 py-4 whitespace-nowrap">ยี่ห้อ / รุ่น / แบบ</th>
                <th className="px-6 py-4 whitespace-nowrap">สี / ขนาด</th>
                <th className="px-6 py-4 whitespace-nowrap">เลขตัวถัง / เลขเครื่อง</th>
                <th className="px-6 py-4 whitespace-nowrap">สภาพสินค้า</th>
                <th className="px-6 py-4 whitespace-nowrap">สาขา / คลังสินค้า</th>
                <th className="px-6 py-4 whitespace-nowrap">ติ๊กเลือก</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 bg-white">
              {matchingStocks.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-24 text-center text-sm text-gray-400 font-medium italic">
                    ไม่พบรถในสต็อกที่ตรงกับสเปคที่เลือก หรืออาจจะไม่ได้อยู่ในสถานะพร้อมขาย
                  </td>
                </tr>
              )}
              {matchingStocks.length > 0 && matchingStocks.map((stock, idx) => (
                <tr
                  key={stock.id}
                  onClick={() => setSelectedIdx(idx)}
                  onDoubleClick={() => handleRowDoubleClick(idx)}
                  className={`group cursor-pointer ${
                    selectedIdx === idx
                      ? 'bg-primary-100/30'
                      : 'hover:bg-primary-50/50'
                  }`}
                >
                  <td className="px-6 py-4 text-sm text-gray-400 font-semibold text-center tabular-nums whitespace-nowrap">
                    {idx + 1}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold whitespace-nowrap text-gray-700 group-hover:text-primary-600">
                    <div>{stock.brand} {stock.model}</div>
                    <div className="text-xs text-gray-400 font-medium">{stock.style}</div>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold whitespace-nowrap text-gray-700 group-hover:text-primary-600">
                    <div>{stock.color}</div>
                    <div className="text-xs text-gray-400 font-medium">{stock.size}</div>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold whitespace-nowrap text-gray-700 group-hover:text-primary-600">
                    <div>{stock.chassis_no}</div>
                    <div className="text-xs text-gray-400 font-medium">{stock.engine_no}</div>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold whitespace-nowrap text-gray-700 group-hover:text-primary-600">
                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-600 group-hover:bg-primary-100 group-hover:text-primary-700">
                      {stock.condition}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold whitespace-nowrap text-gray-700 group-hover:text-primary-600">
                    <div>{stock.branch_id}</div>
                    <div className="text-xs text-gray-400 font-medium">{stock.warehouse}</div>
                  </td>
                  <td className="px-6 py-4">
                    {stock.tag === 'T' && <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">โอนรถ</span>}
                    {stock.tag === 'G' && <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-700">ของแถม</span>}
                    {(!stock.tag || stock.tag === 'N') && <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-500">ไม่ระบุ</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 flex items-center justify-between shrink-0 bg-white">
          <div className="flex items-center gap-6">
            <span className="text-gray-400 font-semibold text-sm">
              {matchingStocks.length} รายการ {(() => {
                if (selectedIdx !== null) return `— เลือกรายการที่ ${selectedIdx + 1}`;
                return '— คลิกเพื่อเลือก';
              })()}
            </span>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={onClose} 
              className="px-6 py-2 text-base font-semibold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
            >
              ยกเลิก
            </button>
            <button 
              onClick={handleConfirm}
              disabled={selectedIdx === null}
              className={`px-10 py-2.5 rounded-xl text-base font-semibold transition-colors flex items-center gap-2 ${
                selectedIdx === null
                  ? 'bg-primary-200 text-white cursor-not-allowed'
                  : 'bg-primary-500 text-white hover:bg-primary-600 hover:shadow-lg hover:shadow-primary-500/20 active:scale-[0.98]'
              }`}
            >
              <TbCheck size={20} /> เลือก (จองเพื่อขาย)
            </button>
          </div>
        </div>

      </div>
    </div>,
    document.body
  );
};
