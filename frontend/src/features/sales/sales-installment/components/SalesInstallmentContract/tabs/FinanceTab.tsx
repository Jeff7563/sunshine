import React from 'react';
import { FormField as Field } from '@/components';
import { CollapsibleSection, inputCls, readOnlyCls } from '../../../../components/SalesUI';
import { LookupField } from '../../../../../stock/components';
import { FaTrash, FaPlus } from 'react-icons/fa6';
import { TbUser, TbGift, TbCar, TbFile, TbFile3D, TbBuildingBank, TbReportMoney } from 'react-icons/tb';

export const FinanceTab = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  updatePaymentItem, paymentItems,
  guarantors, selectedG, updateGuarantor, addGuarantor, removeGuarantor, setSelectedG,
  collaterals, selectedC, updateCollateral, addCollateral, removeCollateral, setSelectedC,
  modals, setModal, emptyAccessory
}: any) => {
  return (
    <>
      {/* ── Tab 6: สรุปการเก็บรับเงิน ── */}
                
                  <CollapsibleSection title="สรุปรายการเก็บเงิน" subtitle="ยอดรวมทั้งหมดและยอดที่ต้องชำระ" icon={<TbReportMoney className="w-4 h-4" />} defaultOpen>
                    <div className="flex justify-end mb-3">
                      <button
                        type="button"
                        onClick={() => set('paymentItems', [...(formData.paymentItems || paymentItems || []), { id: Date.now(), paidBy: '', label: '', hasTax: false, amount: 0, discount: 0 }])}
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
                          {(formData.paymentItems ?? []).map((row: any, idx: number) => (
                            <tr key={row.id} className="hover:bg-gray-50/60 group transition-colors">
                              <td className="px-4 py-2.5">
                                <input type="text" className={inputCls} placeholder="ชำระค่า..." value={row.paidBy}
                                  onChange={(e) => updatePaymentItem(idx, 'paidBy', e.target.value)} />
                              </td>
                              <td className="px-4 py-2.5">
                                <input type="text" className={inputCls} placeholder="รายการ..." value={row.label}
                                  onChange={(e) => updatePaymentItem(idx, 'label', e.target.value)} />
                              </td>
                              <td className="px-4 py-2.5 text-center">
                                <input type="checkbox" checked={row.hasTax} className="w-4 h-4 accent-gray-800 cursor-pointer"
                                  onChange={(e) => updatePaymentItem(idx, 'hasTax', e.target.checked)} />
                              </td>
                              <td className="px-4 py-2.5">
                                <input type="text" min={0} className={`${inputCls} text-right`} value={row.amount}
                                  onChange={(e) => updatePaymentItem(idx, 'amount', Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0)} />
                              </td>
                              <td className="px-4 py-2.5">
                                <input type="text" min={0} className={`${inputCls} text-right`} value={row.discount}
                                  onChange={(e) => updatePaymentItem(idx, 'discount', Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0)} />
                              </td>
                              <td className="px-4 py-2.5">
                                <button type="button" onClick={() => set('paymentItems', (formData.paymentItems ?? []).filter((_: any, i: number) => i !== idx))}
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
                  </CollapsibleSection>
    </>
  );
};
