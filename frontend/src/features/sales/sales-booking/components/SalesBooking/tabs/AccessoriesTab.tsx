import { useState } from 'react';
import { SectionTitle } from '@/components';
import { TbPlus, TbTrash, TbGift, TbBox } from 'react-icons/tb';
import Button from '@/components/forms/Button';
import InputField from '@/components/forms/InputField';
import { FormSection } from '@/components/forms';

export const AccessoriesTab = ({
  formData, set, removeAccessory, setModal,
  giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift
}: any) => {
  const accessories = formData.accessories || [];
  
  // Filter for normal vs pending accessories
  const normalAccessories = accessories.filter((a: any) => a.status !== 'pending');
  const pendingAccessories = accessories.filter((a: any) => a.status === 'pending');

  const addAccessory = () => {
    setModal('accessory', true);
  };

  const updateAcc = (index: number, isPendingTable: boolean, field: string, value: any) => {
    const newAccessories = [...accessories];
    // Find the real index in the main array
    let realIndex = -1;
    if (isPendingTable) {
      const targetId = pendingAccessories[index].id;
      realIndex = accessories.findIndex((a: any) => a.id === targetId);
    } else {
      const targetId = normalAccessories[index].id;
      realIndex = accessories.findIndex((a: any) => a.id === targetId);
    }
    
    if (realIndex > -1) {
      newAccessories[realIndex] = { ...newAccessories[realIndex], [field]: value };
      set('accessories', newAccessories);
    }
  };

  const removeAcc = (id: string) => {
    set('accessories', accessories.filter((a: any) => a.id !== id));
  };

  const renderTable = (items: any[], isPending: boolean) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-gray-700 bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-4 py-3 font-semibold w-12 text-center">#</th>
              <th className="px-4 py-3 font-semibold w-32">ประเภทของแถม</th>
              <th className="px-4 py-3 font-semibold min-w-[120px]">รหัสอุปกรณ์</th>
              <th className="px-4 py-3 font-semibold min-w-[200px]">ชื่ออุปกรณ์</th>
              <th className="px-4 py-3 font-semibold w-24 text-right">จำนวน</th>
              <th className="px-4 py-3 font-semibold w-24 text-center">ฟรี (Y/N)</th>
              <th className="px-4 py-3 font-semibold w-32 text-right">ราคา/หน่วย</th>
              <th className="px-4 py-3 font-semibold w-24 text-right">สต๊อกคงเหลือ</th>
              <th className="px-4 py-3 font-semibold w-32 text-center">สถานะ</th>
              <th className="px-4 py-3 font-semibold w-16 text-center">ลบ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {items.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center text-gray-400">
                  <p>ไม่มีรายการ</p>
                </td>
              </tr>
            ) : (
              items.map((acc: any, index: number) => (
                <tr key={acc.id || index} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-2 text-center text-gray-500">{index + 1}</td>
                  <td className="px-4 py-2">
                    <select
                      value={acc.type || 'internal'}
                      onChange={(e) => updateAcc(index, isPending, 'type', e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                    >
                      <option value="internal">ภายใน</option>
                      <option value="external">ภายนอก</option>
                    </select>
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={acc.code || ''}
                      readOnly
                      className="w-full bg-transparent border-none p-1 text-sm focus:ring-0 text-gray-700"
                      placeholder="อ้างอิงรหัส"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={acc.name || ''}
                      onChange={(e) => updateAcc(index, isPending, 'name', e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                      placeholder="ระบุชื่ออุปกรณ์"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      value={acc.quantity || ''}
                      onChange={(e) => updateAcc(index, isPending, 'quantity', Number(e.target.value))}
                      className="w-full bg-white border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-right"
                      min="1"
                    />
                  </td>
                  <td className="px-4 py-2 text-center">
                    <select
                      value={acc.is_gift === 'Y' ? 'Y' : 'N'}
                      onChange={(e) => updateAcc(index, isPending, 'is_gift', e.target.value as 'Y' | 'N')}
                      className="w-full bg-white border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                    >
                      <option value="Y">Y</option>
                      <option value="N">N</option>
                    </select>
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      value={acc.unit_price || ''}
                      onChange={(e) => updateAcc(index, isPending, 'unit_price', Number(e.target.value))}
                      className="w-full bg-white border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-right"
                      disabled={acc.is_gift === 'Y'}
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="number"
                      value={acc.stock_remain || 0}
                      readOnly
                      className="w-full bg-gray-50 border border-gray-200 rounded px-2 py-1.5 text-sm text-right text-gray-500"
                    />
                  </td>
                  <td className="px-4 py-2 text-center">
                    <select
                      value={acc.status || 'normal'}
                      onChange={(e) => updateAcc(index, isPending, 'status', e.target.value)}
                      className={`w-full rounded px-2 py-1.5 text-sm outline-none border ${acc.status === 'pending' ? 'bg-orange-50 border-orange-200 text-orange-700' : 'bg-green-50 border-green-200 text-green-700'}`}
                    >
                      <option value="normal">ปกติ</option>
                      <option value="pending">ค้างของแถม</option>
                    </select>
                  </td>
                  <td className="px-4 py-2 text-center">
                    <button
                      type="button"
                      onClick={() => removeAcc(acc.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <TbTrash className="w-4 h-4" />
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

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      
      {/* Header and Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <SectionTitle className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-0 border-0 pb-0">
          <TbGift className="w-6 h-6 text-primary-600" />
          รายการอุปกรณ์ และ ของแถม
        </SectionTitle>
        <div className="flex gap-2">
          <Button variant="outline" icon={TbBox} onClick={() => setModal('freebie_set', true)}>
            เลือก Set ของแถม
          </Button>
          <Button variant="primary" icon={TbPlus} onClick={addAccessory}>
            เพิ่มรายการ (ภายใน/ภายนอก)
          </Button>
        </div>
      </div>

      {/* Normal Accessories Table */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 px-2">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          <h3 className="font-semibold text-gray-700 text-sm">รายการปกติ</h3>
        </div>
        {renderTable(normalAccessories, false)}
      </div>

      {/* Pending Accessories Table */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 px-2">
          <span className="w-2 h-2 rounded-full bg-orange-500"></span>
          <h3 className="font-semibold text-gray-700 text-sm">รายการค้างของแถม</h3>
        </div>
        {renderTable(pendingAccessories, true)}
      </div>

      {/* Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <FormSection title="สรุปมูลค่าของแถม (ขายระดับ 1)" cols={1}>
          <div className="space-y-4">
            <InputField
              label="มูลค่าของแถม"
              type="number"
              value={giftTotal || 0}
              readOnly
              className="bg-gray-50 font-medium text-right text-blue-600"
            />
            <InputField
              label="ภาษีของแถม"
              type="number"
              value={giftVat || 0}
              readOnly
              className="bg-gray-50 font-medium text-right text-blue-600"
            />
            <InputField
              label="รวมของแถม"
              type="number"
              value={totalWithGift || 0}
              readOnly
              className="bg-blue-50 font-normal text-right text-blue-700 border-blue-200"
            />
          </div>
        </FormSection>

        <FormSection title="สรุปยอดอุปกรณ์ และ ยอดจ่ายแทน" cols={1}>
          <div className="space-y-4">
            <InputField
              label="ราคาอุปกรณ์ (ขายระดับ 1)"
              type="number"
              value={nonGiftTotal || 0}
              readOnly
              className="bg-gray-50 font-medium text-right text-primary-600"
            />
            <div className="pt-2">
              <InputField
                label="ยอดจ่ายแทนลูกค้า"
                type="number"
                value={paidOnBehalf || formData.paid_on_behalf || 0}
                onChange={(e) => set('paid_on_behalf', Number(e.target.value))}
                className="bg-cyan-50 font-normal text-right text-cyan-700 border-cyan-200"
              />
            </div>
          </div>
        </FormSection>
      </div>
    </div>
  );
};
