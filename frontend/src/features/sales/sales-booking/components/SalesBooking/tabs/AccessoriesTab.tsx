import { SectionTitle } from '@/components';

import { TbPlus, TbTrash, TbGift, TbSearch } from 'react-icons/tb';
import Button from '@/components/forms/Button';
import InputField from '@/components/forms/InputField';
import { FormSection } from '@/components/forms';

export const AccessoriesTab = ({
  formData, set, addAccessory, removeAccessory, setModal,
  giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift
}: any) => {
  const accessories = formData.accessories || [];

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <SectionTitle className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <TbGift className="w-5 h-5 text-blue-600" />
          รายการอุปกรณ์ และ ของแถม
        </SectionTitle>
        <div className="flex gap-2">
          <Button variant="outline" icon={TbSearch} onClick={() => setModal('accessory', true)}>
            ค้นหาอุปกรณ์ (ภายใน)
          </Button>
          <Button variant="primary" icon={TbPlus} onClick={() => setModal('external_work', true)}>
            เพิ่มรายการ (ภายนอก)
          </Button>
        </div>
      </div>

      {/* Accessories Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-700 bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 font-semibold w-12 text-center">#</th>
                <th className="px-4 py-3 font-semibold min-w-[120px]">รหัสอุปกรณ์</th>
                <th className="px-4 py-3 font-semibold min-w-[200px]">ชื่ออุปกรณ์</th>
                <th className="px-4 py-3 font-semibold w-24 text-right">จำนวน</th>
                <th className="px-4 py-3 font-semibold w-24 text-center">ฟรี (Y/N)</th>
                <th className="px-4 py-3 font-semibold w-32 text-right">ราคา/หน่วย</th>
                <th className="px-4 py-3 font-semibold w-32 text-right">ส่วนลด (บาท)</th>
                <th className="px-4 py-3 font-semibold w-32 text-right">ยอดรวม</th>
                <th className="px-4 py-3 font-semibold w-16 text-center">ลบ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {accessories.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-gray-400">
                    <TbGift className="w-12 h-12 mx-auto text-gray-200 mb-3" />
                    <p>ไม่มีรายการอุปกรณ์ของแถม</p>
                    <p className="text-xs mt-1">กดปุ่มเพิ่มรายการเพื่อเพิ่มอุปกรณ์</p>
                  </td>
                </tr>
              ) : (
                accessories.map((acc: any, index: number) => {
                  const updateAcc = (field: string, value: any) => {
                    const newAccessories = [...accessories];
                    newAccessories[index] = { ...acc, [field]: value };
                    // Recalculate total if price/quantity/discount changes
                    if (field === 'quantity' || field === 'unit_price' || field === 'discount') {
                      const q = field === 'quantity' ? value : (acc.quantity || 0);
                      const p = field === 'unit_price' ? value : (acc.unit_price || 0);
                      const d = field === 'discount' ? value : (acc.discount || 0);
                      newAccessories[index].total_amount = (q * p) - d;
                    }
                    set('accessories', newAccessories);
                  };

                  return (
                    <tr key={acc.id || index} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-2 text-center text-gray-500">{index + 1}</td>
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
                          onChange={(e) => updateAcc('name', e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                          placeholder="ระบุชื่ออุปกรณ์"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="number"
                          value={acc.quantity || ''}
                          onChange={(e) => updateAcc('quantity', Number(e.target.value))}
                          className="w-full bg-white border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-right"
                          min="1"
                        />
                      </td>
                      <td className="px-4 py-2 text-center">
                        <select
                          value={acc.is_gift === 'Y' ? 'Y' : 'N'}
                          onChange={(e) => updateAcc('is_gift', e.target.value as 'Y' | 'N')}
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
                          onChange={(e) => updateAcc('unit_price', Number(e.target.value))}
                          className="w-full bg-white border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-right"
                          disabled={acc.is_gift === 'Y'}
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="number"
                          value={acc.discount || ''}
                          onChange={(e) => updateAcc('discount', Number(e.target.value))}
                          className="w-full bg-white border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-right"
                          disabled={acc.is_gift === 'Y'}
                        />
                      </td>
                      <td className="px-4 py-2 text-right font-medium text-gray-700">
                        {(acc.is_gift === 'Y')
                          ? '0.00'
                          : ((acc.quantity || 0) * (acc.unit_price || 0) - (acc.discount || 0)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                        }
                      </td>
                      <td className="px-4 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeAccessory(acc.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <TbTrash className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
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
