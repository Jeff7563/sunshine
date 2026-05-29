import React from 'react';
import { FormField as Field, SelectField, InputField } from '@/components/forms';
import { LookupField } from '../../../../../stock/components';
import { Button } from '@/components'
import { NumField } from '../../../../components';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { inputCls } from '../../../../components/SalesUI';
import { FormSection } from '@/components';

export const PaymentTab = ({
  formData, setField, setModalOpen, newAcc, setNewAcc, addAccessory, removeAccessory,
  addPaymentItem, updatePaymentItem, removePaymentItem, emptyPaymentItem
}: any) => {
  return (
    <>
      <FormSection title="สรุปรายการเก็บเงิน" cols={1}>
        <div className="flex justify-end mb-3">
          <button
            type="button"
            onClick={addPaymentItem}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-700 transition-colors"
          >
            <FaPlus className="w-3 h-3" /> เพิ่มรายการ
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {['ชำระค่า', 'รายการชำระ', 'มีภาษี', 'จำนวนเงิน', 'ส่วนลด', ''].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-bold text-gray-400 tracking-wide uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(formData.paymentItems ?? []).map((row: any, idx: any) => (
                <tr key={row.id} className="hover:bg-gray-50/60 group transition-colors">
                  <td className="px-4 py-2.5">
                    <InputField hideLabel type="text" placeholder="ชำระค่า..." value={row.paidBy}
                      onChange={(e) => updatePaymentItem(idx, 'paidBy', e.target.value)} />
                  </td>
                  <td className="px-4 py-2.5">
                    <InputField hideLabel type="text" placeholder="รายการ..." value={row.label}
                      onChange={(e) => updatePaymentItem(idx, 'label', e.target.value)} />
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <input type="checkbox" checked={row.hasTax} className="w-4 h-4 accent-gray-800 cursor-pointer"
                      onChange={(e) => updatePaymentItem(idx, 'hasTax', e.target.checked)} />
                  </td>
                  <td className="px-4 py-2.5">
                    <InputField hideLabel type="text" min={0} className={`${inputCls} text-right`} value={row.amount}
                      onChange={(e) => updatePaymentItem(idx, 'amount', Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0)} />
                  </td>
                  <td className="px-4 py-2.5">
                    <InputField hideLabel type="text" min={0} className={`${inputCls} text-right`} value={row.discount}
                      onChange={(e) => updatePaymentItem(idx, 'discount', Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0)} />
                  </td>
                  <td className="px-4 py-2.5">
                    <button type="button" onClick={() => removePaymentItem(idx)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                      <FaTrash className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-gray-400 text-center">
          ⚠️ โปรดตรวจสอบรายการที่ต้องเก็บเงินจากลูกค้าก่อนบันทึก หลังจากบันทึกการขายแล้วจะไม่สามารถแก้ไขได้
        </p>
      </FormSection>
    </>
  );
};
