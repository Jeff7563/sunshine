import React from 'react';
import { FormSection } from '@/components/forms/FormLayout';
import { FormField as Field } from '@/components';
import { LookupField } from '../../../../../stock/components';
import { InputField } from '@/components/forms';
import { TbUser, TbCar, TbInfoCircle, TbTool } from 'react-icons/tb';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { SectionTitle } from '@/components/data-display/Typography';
import { inputCls, readOnlyCls } from '../../../../components/SalesUI';

export const AccessoriesTab = ({
  formData, setField, activeBranches, setModal, hasCustomer,
  setCustomerDetailOpen, setChassisDetailOpen, navigate,
  accessories, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
  setPricingDetailOpen, paymentItems, setCashPaymentRowIdx, setCashPaymentOpen
}: any) => {
  return (
    <>
      
            <div className="space-y-4">
              <SectionTitle className="px-1">รายละเอียดอุปกรณ์และของแถม</SectionTitle>
                {/* ── Add Form ── */}
                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">เพิ่มรายการใหม่</p>
                  <div className="flex flex-wrap items-end gap-3">
                    <div className="w-24 shrink-0">
                      <InputField label="รหัสอุปกรณ์" type="text" value={newAcc.code} onChange={(e) => setNewAcc({ ...newAcc, code: e.target.value })} placeholder="ACC-001" wrapperClass="w-full" />
                    </div>
                    <div className="flex-1 min-w-[200px]">
                      <InputField label="ชื่ออุปกรณ์" type="text" value={newAcc.name} onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })} placeholder="ชื่ออุปกรณ์" wrapperClass="w-full" />
                    </div>
                    <div className="w-24 shrink-0">
                      <Field label="ของแถม">
                        <select value={newAcc.is_gift} onChange={(e) => setNewAcc({ ...newAcc, is_gift: e.target.value as 'Y' | 'N' })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 text-sm font-normal text-gray-800 outline-none transition-all bg-white hover:bg-gray-50/30">
                          <option value="N">N</option>
                          <option value="Y">Y</option>
                          <option value="A">A</option>
                        </select>
                      </Field>
                    </div>
                    <div className="w-20 shrink-0">
                      <InputField label="จำนวน" type="text" value={newAcc.quantity} min={1} onChange={(e) => setNewAcc({ ...newAcc, quantity: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} wrapperClass="w-full" />
                    </div>
                    <div className="w-28 shrink-0">
                      <InputField label="ราคา/หน่วย" type="text" value={newAcc.unit_price} min={0} onChange={(e) => setNewAcc({ ...newAcc, unit_price: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} wrapperClass="w-full" />
                    </div>
                    <div className="w-24 shrink-0">
                      <InputField label="ส่วนลด" type="text" value={newAcc.discount} min={0} onChange={(e) => setNewAcc({ ...newAcc, discount: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} wrapperClass="w-full" />
                    </div>
                    <div className="w-28 shrink-0">
                      <InputField label="ยอดรวม" type="text" value={newAcc.quantity * newAcc.unit_price - newAcc.discount} disabled wrapperClass="w-full" />
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3 pt-3 border-t border-gray-200">
                    <button onClick={() => addAccessory('internal')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-700 transition-colors">
                      <FaPlus className="w-3 h-3" /> เพิ่มรายการภายใน
                    </button>
                    <button onClick={() => addAccessory('external')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-gray-700 text-xs font-bold rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
                      <FaPlus className="w-3 h-3" /> เพิ่มรายการภายนอก
                    </button>
                  </div>
                </div>

                {/* ── Accessories Table ── */}
                {accessories.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <TbTool className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-xs">ยังไม่มีรายการอุปกรณ์</p>
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto rounded-xl border border-gray-100">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            {['รหัส', 'ชื่ออุปกรณ์', 'ที่มา', 'ของแถม', 'จำนวน', 'ราคา/หน่วย', 'ส่วนลด', 'ยอดรวม', ''].map((h) => (
                              <th key={h} className="px-3 py-2.5 text-left text-[10px] font-bold text-gray-400 tracking-widest uppercase whitespace-nowrap first:rounded-tl-xl">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 bg-white">
                          {accessories.map((acc) => {
                            const total = acc.unit_price * acc.quantity - acc.discount;
                            return (
                              <tr key={acc.id} className="hover:bg-gray-50/60 group">
                                <td className="px-3 py-2.5 text-xs font-mono text-gray-400">{acc.code}</td>
                                <td className="px-3 py-2.5 text-sm text-gray-700">{acc.name}</td>
                                <td className="px-3 py-2.5">
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold ${acc.source === 'internal' ? 'bg-gray-100 text-gray-600' : 'bg-gray-800 text-gray-100'}`}>
                                    {acc.source === 'internal' ? 'ภายใน' : 'ภายนอก'}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5">
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold ${acc.is_gift === 'Y' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-50 text-gray-500'}`}>
                                    {acc.is_gift}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 text-sm text-gray-600 tabular-nums text-center">{acc.quantity}</td>
                                <td className="px-3 py-2.5 text-sm text-gray-600 tabular-nums text-right">{acc.unit_price.toLocaleString()}</td>
                                <td className="px-3 py-2.5 text-sm text-red-400 tabular-nums text-right">{acc.discount > 0 ? `-${acc.discount.toLocaleString()}` : '—'}</td>
                                <td className="px-3 py-2.5 text-sm font-bold text-gray-800 tabular-nums text-right">{total.toLocaleString()}</td>
                                <td className="px-3 py-2.5">
                                  <button onClick={() => removeAccessory(acc.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                                    <FaTrash className="w-3 h-3" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot className="bg-gray-50">
                          <tr className="border-t border-gray-200">
                            <td colSpan={7} className="px-3 py-2.5 text-xs font-bold text-gray-500 text-right uppercase tracking-wide">รวมอุปกรณ์</td>
                            <td className="px-3 py-2.5 text-sm font-black text-gray-800 tabular-nums text-right">฿{accessoryTotal.toLocaleString()}</td>
                            <td />
                          </tr>
                        </tfoot>
                      </table>
                    </div>

                    {/* ── Summary Cards ── */}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">สรุปมูลค่าอุปกรณ์และของแถม</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                        {[
                          { label: 'มูลค่าของแถม', value: giftTotal },
                          { label: 'ภาษีของแถม', value: giftVat },
                          { label: 'ราคาอุปกรณ์', value: nonGiftTotal },
                          { label: 'ยอดจ่ายแทนลูกค้า', value: paidOnBehalf },
                          { label: 'รวมของแถม', value: totalWithGift },
                        ].map(({ label, value }) => (
                          <div key={label} className="bg-gray-50 rounded-xl border border-gray-100 px-4 py-3">
                            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">{label}</p>
                            <input
                              type="text"
                              readOnly
                              value={`฿${value.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`}
                              className="w-full bg-transparent text-sm font-bold text-gray-800 tabular-nums cursor-default outline-none select-none"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

            </div>
          
    </>
  );
};
