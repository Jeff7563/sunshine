import { SectionTitle } from '@/components';
import React from 'react';
import { LookupField } from '../../../../../stock/components';
import { inputCls } from '../../../../components/SalesUI';
import { FaPlus, FaTrash } from 'react-icons/fa6';

export const PaymentTab = ({
  formData, setField, paymentItems, setCashPaymentRowIdx, setCashPaymentOpen
}: any) => {
  return (
    <>
      
            <div className="space-y-4">
              <SectionTitle className="px-1">สรุปรายการเก็บเงิน</SectionTitle>

              <SectionTitle className="text-xl font-medium text-blue-800 text-center mb-6">
                บันทึกรายการที่ต้องเก็บเงินจากลูกค้า ให้ Cashier ทราบ
              </SectionTitle>

              <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm bg-white">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      {['ชำระค่า', 'รายการชำระ', 'มีภาษี', 'จำนวนเงิน', 'ส่วนลด', ''].map((h) => (
                        <th key={h} className="px-4 py-3 text-left font-bold text-gray-600 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(formData.paymentItems ?? []).length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-gray-400">
                          <p className="text-sm font-medium">ยังไม่มีรายการเก็บเงิน</p>
                        </td>
                      </tr>
                    ) : (
                      (formData.paymentItems ?? []).map((row: any, idx: number) => (
                        <tr key={row.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-3 py-2 w-48">
                            <LookupField
                              label=""
                              value={row.paidBy}
                              placeholder="เลือกประเภทชำระ..."
                              onClick={() => { setCashPaymentRowIdx(idx); setCashPaymentOpen(true); }}
                            />
                          </td>
                          <td className="px-3 py-2 min-w-[200px]">
                            <input type="text" className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 font-normal" placeholder="รายการ..." value={row.label}
                              onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item: any, i: number) => i === idx ? { ...item, label: e.target.value } : item))} />
                          </td>
                          <td className="px-3 py-2 text-center w-24">
                            <input type="checkbox" checked={row.hasTax} className="w-4 h-4 accent-cyan-600 cursor-pointer"
                              onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item: any, i: number) => i === idx ? { ...item, hasTax: e.target.checked } : item))} />
                          </td>
                          <td className="px-3 py-2 w-36">
                            <input type="text" min={0} className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 text-right font-normal" value={row.amount}
                              onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item: any, i: number) => i === idx ? { ...item, amount: Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 } : item))} />
                          </td>
                          <td className="px-3 py-2 w-36">
                            <input type="text" min={0} className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 text-right font-normal" value={row.discount}
                              onChange={(e) => setField('paymentItems', (formData.paymentItems ?? []).map((item: any, i: number) => i === idx ? { ...item, discount: Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 } : item))} />
                          </td>
                          <td className="px-3 py-2 text-center w-12">
                            <button type="button"
                              onClick={() => setField('paymentItems', (formData.paymentItems ?? []).filter((_: any, i: number) => i !== idx))}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                              <FaTrash className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {(formData.paymentItems ?? []).length > 0 && (
                    <tfoot className="bg-gray-50 border-t border-gray-200">
                      <tr>
                        <td colSpan={3} className="px-4 py-3 text-sm font-bold text-gray-500 text-right uppercase tracking-wide">ยอดรวมชำระ</td>
                        <td className="px-4 py-3 text-sm font-black text-gray-800 tabular-nums text-right">
                          ฿{((formData.paymentItems ?? []).reduce((s: number, r: any) => s + (r.amount - r.discount), 0)).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                        </td>
                        <td colSpan={2} />
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>

              <div className="flex items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setField('paymentItems', [...(formData.paymentItems ?? []), { id: Date.now(), paidBy: '', label: '', hasTax: false, amount: 0, discount: 0 }])}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-300 text-gray-700 text-sm font-bold rounded hover:bg-gray-50 transition-colors shadow-sm"
                >
                  <FaPlus className="w-3.5 h-3.5" /> เพิ่มรายการ
                </button>
              </div>

              <p className="mt-8 text-sm text-red-600 text-center font-bold">
                โปรดตรวจสอบรายการที่ต้องเก็บเงินจากลูกค้าก่อนบันทึก หลังจากบันทึกการขายแล้วจะไม่สามารถแก้ไขได้
              </p>
            </div>
    </>
  );
};