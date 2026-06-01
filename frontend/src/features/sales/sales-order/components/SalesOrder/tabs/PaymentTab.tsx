import React from 'react';
import { LookupField } from '../../../../../stock/components';
import { inputCls } from '../../../../components/SalesUI';
import { SectionTitle } from '@/components/data-display/Typography';
import { FaPlus, FaTrash } from 'react-icons/fa6';

export const PaymentTab = ({
  formData, setField, paymentItems, setCashPaymentRowIdx, setCashPaymentOpen
}: any) => {
  return (
    <>
      
            <div className="space-y-4">
              <SectionTitle className="px-1">สรุปรายการเก็บเงิน</SectionTitle>
                <div className="flex justify-end mb-3">
                  <button
                    type="button"
                    onClick={() => setField('paymentItems', [...paymentItems, { id: Date.now(), paidBy: '', label: '', hasTax: false, amount: 0, discount: 0 }])}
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
                      {(formData.paymentItems ?? []).map((row, idx) => (
                        <tr key={row.id} className="hover:bg-gray-50/60 group transition-colors">
                          <td className="px-4 py-2.5">
                            <LookupField
                              label=""
                              value={row.paidBy}
                              placeholder="เลือกประเภทชำระ..."
                              onClick={() => { setCashPaymentRowIdx(idx); setCashPaymentOpen(true); }}
                            />
                          </td>
                          <td className="px-4 py-2.5">
                            <input type="text" className={inputCls} placeholder="รายการ..." value={row.label}
                              onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item, i) => i === idx ? { ...item, label: e.target.value } : item))} />
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            <input type="checkbox" checked={row.hasTax} className="w-4 h-4 accent-gray-800 cursor-pointer"
                              onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item, i) => i === idx ? { ...item, hasTax: e.target.checked } : item))} />
                          </td>
                          <td className="px-4 py-2.5">
                            <input type="text" min={0} className={`${inputCls} text-right`} value={row.amount}
                              onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item, i) => i === idx ? { ...item, amount: Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 } : item))} />
                          </td>
                          <td className="px-4 py-2.5">
                            <input type="text" min={0} className={`${inputCls} text-right`} value={row.discount}
                              onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item, i) => i === idx ? { ...item, discount: Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 } : item))} />
                          </td>
                          <td className="px-4 py-2.5">
                            <button type="button"
                              onClick={() => setField('paymentItems', (formData.paymentItems ?? []).filter((_, i) => i !== idx))}
                              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                              <FaTrash className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    {(formData.paymentItems ?? []).length > 0 && (
                      <tfoot className="bg-gray-50 border-t border-gray-200">
                        <tr>
                          <td colSpan={3} className="px-4 py-2.5 text-xs font-bold text-gray-500 text-right uppercase tracking-wide">ยอดรวมชำระ</td>
                          <td className="px-4 py-2.5 text-sm font-black text-gray-800 tabular-nums text-right">
                            ฿{((formData.paymentItems ?? []).reduce((s, r) => s + (r.amount - r.discount), 0)).toLocaleString()}
                          </td>
                          <td colSpan={2} />
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
                <p className="mt-3 text-xs text-gray-400 text-center font-medium">
                  ⚠️ โปรดตรวจสอบรายการที่ต้องเก็บเงินจากลูกค้าก่อนบันทึก หลังจากบันทึกการขายแล้วจะไม่สามารถแก้ไขได้
                </p>
            </div>
    </>
  );
};
