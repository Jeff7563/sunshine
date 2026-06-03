import React from 'react';
import { FormField as Field } from '@/components';
import { CollapsibleSection, inputCls, readOnlyCls } from '../../../../components/SalesUI';
import { LookupField } from '../../../../../stock/components';
import { FaTrash, FaPlus } from 'react-icons/fa6';
import { TbUser, TbGift, TbCar, TbFile, TbFile3D, TbBuildingBank } from 'react-icons/tb';

export const VehicleTab = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  updatePaymentItem, paymentItems,
  guarantors, selectedG, updateGuarantor, addGuarantor, removeGuarantor, setSelectedG,
  collaterals, selectedC, updateCollateral, addCollateral, removeCollateral, setSelectedC,
  modals, setModal, emptyAccessory
}: any) => {
  return (
    <>
      {/* ── Tab 4: รายละเอียดสัญญา ── */}
                
                  <CollapsibleSection
                    title="รายละเอียดสัญญา"
                    subtitle="ผู้แนะนำ วิธีคำนวณ ค่าใช้จ่าย"
                    icon={<TbFile className="w-4 h-4" />}
                    defaultOpen
                  >
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="ผู้แนะนำการซื้อ">
                          <LookupField label="" value={formData.referrer_name} placeholder="เลือกผู้แนะนำ" onClick={() => set({ referrer_name: '' })} />
                        </Field>
                        <Field label="ชื่อผู้แนะนำการซื้อ">
                          <input type="text" value={formData.referrer_name} onChange={(e) => set({ referrer_name: e.target.value })} className={inputCls} placeholder="ชื่อผู้แนะนำ" />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="วิธีคำนวณดอกเบี้ย">
                          <select value={formData.interest_calculation_method} onChange={(e) => set({ interest_calculation_method: e.target.value })} className={inputCls}>
                            <option value="mrr_rate">ตามอัตรา MRR+ค่าคงที่</option>
                            <option value="premium_rate">ตามอัตราเบี้ยปรับต่อเดือน</option>
                          </select>
                        </Field>
                        <Field label="วิธีคำนวนส่วนลดตัดสดคำนวนจาก">
                          <select value={formData.discount_calculation_method} onChange={(e) => set({ discount_calculation_method: e.target.value })} className={inputCls}>
                            <option value="interest_discount">% ส่วนลดของดอกผลคงเหลือ(สคบ)</option>
                            <option value="interest_discount_pct">% ส่วนลดของดอกผลทั้งหมด</option>
                            <option value="hp_dos">% ส่วนลดต่อเดือน(HP DOS)</option>
                          </select>
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="ชำระเงินดาวน์แล้ว">
                          <input type="text" value={formData.down_payment} min={0} onChange={(e) => set({ down_payment: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} />
                        </Field>
                        <Field label="รับชำระเงินแล้วทั้งหมด">
                          <input type="text" value={formData.down_payment} min={0} onChange={(e) => set({ down_payment: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} />
                        </Field>
                        <Field label="ค่าคอมบุคคลนอก">
                          <input type="text" value={formData.external_referrer_commission} min={0} onChange={(e) => set({ external_referrer_commission: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} />
                        </Field>
                        <Field label="ค่าของแถม">
                          <input type="text" value={accessoryTotal} readOnly className={readOnlyCls} />
                        </Field>
                        <Field label="ค่าใช้จ่ายอื่นๆ">
                          <input type="text" value={formData.other_expenses} min={0} onChange={(e) => set({ other_expenses: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="หมายเหตุ">
                          <textarea value={formData.remarks} onChange={(e) => set({ remarks: e.target.value })} className={`${inputCls} h-24 resize-none`} placeholder="หมายเหตุเพิ่มเติม" />
                        </Field>
                      </div>
                    </div>
                  </CollapsibleSection>
    </>
  );
};
