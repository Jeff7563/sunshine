import React from 'react';
import { Button, SectionTitle } from '@/components';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { TbTool } from 'react-icons/tb';

interface SharedAccessoriesFormProps {
  accessories: any[];
  setField: (field: string, value: any) => void;
  removeAccessory: (id: number) => void;
  accessoryTotal: number;
  giftTotal: number;
  giftVat: number;
  nonGiftTotal: number;
  paidOnBehalf: number;
  totalWithGift: number;
  vehiclePrice: number;
  isFinance?: boolean;
  vehiclePriceWithAccessories?: number;
}

export const SharedAccessoriesForm: React.FC<SharedAccessoriesFormProps> = ({
  accessories,
  setField,
  removeAccessory,
  accessoryTotal,
  giftTotal,
  giftVat,
  nonGiftTotal,
  paidOnBehalf,
  totalWithGift,
  vehiclePrice,
  isFinance = false,
  vehiclePriceWithAccessories
}) => {
  return (
    <div className="space-y-4">
      <SectionTitle as="h3" className="text-base font-bold text-gray-800 px-1">อุปกรณ์ตกแต่งที่แถมให้ลูกค้า</SectionTitle>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <div className="px-4 py-2.5 text-sm font-bold text-gray-700">รวมมูลค่าอุปกรณ์และของแถม</div>
          <div className="px-6 py-2.5 text-base font-black text-gray-900 bg-[#a5f3fc] w-40 text-right">
            {totalWithGift.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </div>
        </div>

        {/* ── Action Buttons ── */}
        <div className="flex items-center gap-3">
          <Button variant="primary" size="sm" icon={FaPlus} onClick={() => {
            const newId = Date.now();
            setField('accessories', [...accessories, { id: newId, code: '', name: '', is_gift: 'N', quantity: 1, unit_price: 0, discount: 0, source: 'internal' }]);
          }}>
            เพิ่มรายการภายใน
          </Button>
          <Button variant="outline" size="sm" icon={FaPlus} onClick={() => {
            const newId = Date.now();
            setField('accessories', [...accessories, { id: newId, code: '', name: '', is_gift: 'N', quantity: 1, unit_price: 0, discount: 0, source: 'external' }]);
          }} className="text-[#1e3a8a] border-[#1e3a8a]/20">
            เพิ่มรายการภายนอก
          </Button>
        </div>
      </div>

      {/* ── Accessories Table ── */}
      <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm bg-white">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {['รหัสอุปกรณ์', 'ชื่ออุปกรณ์', 'OPTION', 'จำนวน', 'ราคาขาย/หน่วย', 'ส่วนลด (บาท)', 'ยอดรวม', 'คูณ%', 'ประเภทของแถม', ''].map((h) => (
                <th key={h} className="px-3 py-3 text-left whitespace-nowrap first:rounded-tl-xl">
                  <span className="text-[13px] font-bold text-gray-600">{h}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {accessories.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-gray-400">
                  <TbTool className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <span className="text-sm font-medium text-gray-400">ยังไม่มีรายการอุปกรณ์</span>
                </td>
              </tr>
            ) : (
              accessories.map((acc: any, index: number) => {
                const total = (acc.quantity * acc.unit_price) - acc.discount;
                const updateAcc = (field: string, value: any) => {
                  const updated = [...accessories];
                  updated[index] = { ...acc, [field]: value };
                  setField('accessories', updated);
                };
                return (
                  <tr key={acc.id} className={`group hover:bg-gray-50/50 transition-colors ${acc.source === 'external' ? 'border-l-2 border-l-fuchsia-500' : 'border-l-2 border-l-indigo-500'}`}>
                    <td className="px-3 py-2 w-32"><input type="text" value={acc.code} onChange={e => updateAcc('code', e.target.value)} placeholder="รหัส" className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 font-normal" /></td>
                    <td className="px-3 py-2 min-w-[150px]"><input type="text" value={acc.name} onChange={e => updateAcc('name', e.target.value)} placeholder="ชื่ออุปกรณ์" className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 font-normal" /></td>
                    <td className="px-3 py-2 w-24"><input type="text" value={acc.option ?? ''} onChange={e => updateAcc('option', e.target.value)} placeholder="OPTION" className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 font-normal" /></td>
                    <td className="px-3 py-2 w-20"><input type="text" value={acc.quantity} onChange={e => updateAcc('quantity', Number(e.target.value.replace(/[^0-9.]/g, '')))} className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 text-center font-normal" /></td>
                    <td className="px-3 py-2 w-28"><input type="text" value={acc.unit_price} onChange={e => updateAcc('unit_price', Number(e.target.value.replace(/[^0-9.]/g, '')))} className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 text-right font-normal" /></td>
                    <td className="px-3 py-2 w-24"><input type="text" value={acc.discount} onChange={e => updateAcc('discount', Number(e.target.value.replace(/[^0-9.]/g, '')))} className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 text-right font-normal" /></td>
                    <td className="px-3 py-2 w-28"><input type="text" value={total} readOnly className="w-full bg-gray-50 border border-gray-200 rounded-md px-2 py-1.5 text-sm font-normal text-gray-800 text-right" /></td>
                    <td className="px-3 py-2 w-20"><input type="text" value={acc.multiply_percent ?? ''} onChange={e => updateAcc('multiply_percent', e.target.value)} placeholder="%" className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 text-center font-normal" /></td>
                    <td className="px-3 py-2 w-24">
                      <select value={acc.is_gift} onChange={e => updateAcc('is_gift', e.target.value)} className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 font-normal">
                        <option value="N">N</option>
                        <option value="Y">Y</option>
                        <option value="A">A</option>
                      </select>
                    </td>
                    <td className="px-3 py-2 text-center w-12">
                      <button onClick={() => removeAccessory(acc.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                        <FaTrash className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          <tfoot className="bg-gray-50 border-t border-gray-200">
            <tr>
              <td colSpan={8} className="px-3 py-3 text-right uppercase tracking-wide">
                <span className="text-[13px] font-bold text-gray-500">รวมอุปกรณ์</span>
              </td>
              <td className="px-3 py-3 text-right">
                <span className="text-[15px] font-black text-gray-800 tabular-nums">฿{accessoryTotal.toLocaleString()}</span>
              </td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        </table>
      </div>

      {/* ── Summary Cards ── */}
      <div className="mt-8">
        {isFinance ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 max-w-4xl">
            {/* Column 1 */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-gray-200 shadow-sm">
                <span className="text-[13px] font-bold text-gray-800 pl-3">มูลค่าของแถม</span>
                <div className="bg-gray-200 rounded-lg px-4 py-2 w-48 text-right">
                  <span className="text-[15px] font-black text-gray-900">{giftTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-gray-200 shadow-sm">
                <span className="text-[13px] font-bold text-gray-800 pl-3">ภาษีของแถม</span>
                <div className="bg-gray-200 rounded-lg px-4 py-2 w-48 text-right">
                  <span className="text-[15px] font-black text-gray-900">{giftVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-gray-200 shadow-sm">
                <span className="text-[13px] font-bold text-gray-800 pl-3">รวมของแถม</span>
                <div className="bg-gray-200 rounded-lg px-4 py-2 w-48 text-right">
                  <span className="text-[15px] font-black text-gray-900">{(giftTotal + giftVat).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>

            {/* Column 2 */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-primary-100 shadow-sm">
                <span className="text-[13px] font-bold text-primary-600 pl-3">ยอดจ่ายแทนลูกค้า</span>
                <input
                  type="text"
                  value={paidOnBehalf || ''}
                  onChange={(e) => setField('paidOnBehalf', Number(e.target.value.replace(/[^0-9.]/g, '')))}
                  className="bg-primary-50 rounded-lg px-4 py-2 w-48 text-right text-[15px] font-normal text-primary-700 border border-primary-200 outline-none focus:ring-2 focus:ring-primary-500/20"
                  placeholder="0.00"
                />
              </div>
              <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-gray-200 shadow-sm">
                <span className="text-[13px] font-bold text-gray-800 pl-3">ราคาอุปกรณ์</span>
                <div className="bg-gray-200 rounded-lg px-4 py-2 w-48 text-right">
                  <span className="text-[15px] font-black text-gray-900">{nonGiftTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-amber-100 shadow-sm">
                <span className="text-[13px] font-bold text-amber-700 pl-3">ราคาขายรถรวมอุปกรณ์</span>
                <input
                  type="text"
                  value={vehiclePriceWithAccessories !== undefined ? vehiclePriceWithAccessories : ((vehiclePrice || 0) + accessoryTotal)}
                  onChange={(e) => setField('vehiclePriceWithAccessories', Number(e.target.value.replace(/[^0-9.]/g, '')))}
                  className="bg-amber-50 rounded-lg px-4 py-2 w-48 text-right text-[15px] font-normal text-amber-700 border border-amber-200 outline-none focus:ring-2 focus:ring-amber-500/20"
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 max-w-4xl">
            {/* Column 1 */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-gray-200 shadow-sm">
                <span className="text-[13px] font-bold text-gray-800 pl-3">มูลค่าของแถม</span>
                <div className="bg-gray-200 rounded-lg px-4 py-2 w-48 text-right">
                  <span className="text-[15px] font-black text-gray-900">{giftTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-gray-200 shadow-sm">
                <span className="text-[13px] font-bold text-gray-800 pl-3">ภาษีของแถม</span>
                <div className="bg-gray-200 rounded-lg px-4 py-2 w-48 text-right">
                  <span className="text-[15px] font-black text-gray-900">{giftVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-gray-200 shadow-sm">
                <span className="text-[13px] font-bold text-gray-800 pl-3">ราคาของแถม</span>
                <div className="bg-gray-200 rounded-lg px-4 py-2 w-48 text-right">
                  <span className="text-[15px] font-black text-gray-900">{(giftTotal + giftVat).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>

            {/* Column 2 */}
            <div className="space-y-3">
              <div className="h-[46px] hidden md:block"></div> {/* Spacer to align with 2nd row */}
              <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-gray-200 shadow-sm">
                <span className="text-[13px] font-bold text-gray-800 pl-3">ราคาอุปกรณ์</span>
                <div className="bg-gray-200 rounded-lg px-4 py-2 w-48 text-right">
                  <span className="text-[15px] font-black text-gray-900">{nonGiftTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-amber-100 shadow-sm">
                <span className="text-[13px] font-bold text-amber-700 pl-3">ราคาขายรถรวมอุปกรณ์</span>
                <div className="bg-amber-50 rounded-lg px-4 py-2 w-48 text-right border border-amber-200">
                  <span className="text-[15px] font-black text-amber-700">{((vehiclePrice || 0) + accessoryTotal).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
