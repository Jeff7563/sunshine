import React from 'react';
import { FormField as Field } from '@/components';
import { CollapsibleSection, inputCls, readOnlyCls } from '../../../../components/SalesUI';
import { LookupField } from '../../../../../stock/components';
import { FaTrash, FaPlus } from 'react-icons/fa6';
import { TbUser, TbGift, TbCar, TbFile, TbFile3D, TbBuildingBank } from 'react-icons/tb';

export const ConditionsTab = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  updatePaymentItem, paymentItems,
  guarantors, selectedG, updateGuarantor, addGuarantor, removeGuarantor, setSelectedG,
  collaterals, selectedC, updateCollateral, addCollateral, removeCollateral, setSelectedC,
  modals, setModal, emptyAccessory
}: any) => {
  return (
    <>
      {/* ── Tab 3: เงื่อนไขการผ่อนชำระ ── */}
                
                  <CollapsibleSection
                    title="เงื่อนไขการผ่อนชำระ"
                    subtitle="ระยะเวลาผ่อนชำระ อัตราดอกเบี้ย แสดงอัตราดอกเบี้ย"
                    icon={<TbCar className="w-4 h-4" />}
                    defaultOpen
                  >
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="ราคาขายมาตรฐาน">
                          <input type="number" value={formData.vehicle_price} min={0} onChange={(e) => set({ vehicle_price: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="จำนวนงวดที่ผ่อน">
                          <input type="number" value={formData.lease_term_months} min={0} onChange={(e) => set({ lease_term_months: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ราคาขาย+อุปกรณ์">
                          <input type="number" value={grandTotal} readOnly className={readOnlyCls} />
                        </Field>
                        <Field label="ผ่อนชำระต่อเดือน">
                          <input type="number" value={grandTotal} readOnly className={readOnlyCls} />
                        </Field>
                        <Field label="เงินดาวน์">
                          <input type="number" value={formData.down_payment} min={0} onChange={(e) => set({ down_payment: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ใบกำกับเงินดาวน์">
                          <input type="text" value={formData.down_payment_receipt} onChange={(e) => set({ down_payment_receipt: e.target.value })} className={inputCls} placeholder="เลขที่ใบเสร็จรับเงินดาวน์" />
                        </Field>
                        <Field label="วันที่ใบกำกับเงิน">
                          <input type="date" value={formData.down_payment_receipt_date} onChange={(e) => set({ down_payment_receipt_date: e.target.value })} className={inputCls} />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="ค่างวดงวดแรก">
                          <input type="number" value={formData.first_monthly_payment} min={0} onChange={(e) => set({ first_monthly_payment: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ค่างวดสุดท้าย+ภาษี">
                          <input type="number" value={formData.last_monthly_payment} min={0} onChange={(e) => set({ last_monthly_payment: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="งวดต่อไป">
                          <input type="number" value={formData.next_monthly_payment} min={0} onChange={(e) => set({ next_monthly_payment: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ราคาขายหน้าร้าน+Vat">
                          <input type="number" value={formData.vehicle_price} min={0} onChange={(e) => set({ vehicle_price: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ราคาขายสดสุทธิ">
                          <input type="number" value={formData.vehicle_price} min={0} onChange={(e) => set({ vehicle_price: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ดอกผลเช่าซื้อ">
                          <input type="number" value={formData.interest_amount} min={0} onChange={(e) => set({ interest_amount: Number(e.target.value) })} className={inputCls} />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="วันดิวงวดแรก">
                          <input type="date" value={formData.first_payment_date} onChange={(e) => set({ first_payment_date: e.target.value })} className={inputCls} />
                        </Field>
                        <Field label="วันดิวงวดสุดท้าย">
                          <input type="date" value={formData.last_payment_date} onChange={(e) => set({ last_payment_date: e.target.value })} className={inputCls} />
                        </Field>
                        <Field label="เลขที่ใบปล่อยรถ">
                          <input type="text" value={formData.delivery_order_no} onChange={(e) => set({ delivery_order_no: e.target.value })} className={inputCls} placeholder="เลขที่ใบปล่อยรถ" />
                        </Field>
                        <Field label="วันที่ปล่อยรถ">
                          <input type="date" value={formData.delivery_order_date} onChange={(e) => set({ delivery_order_date: e.target.value })} className={inputCls} />
                        </Field>
                        <Field label="รหัสพนักงานเก็บเงิน">
                          <LookupField label="" value={formData.salesperson_code} placeholder="เลือกรหัสพนักงานขาย" onClick={() => setModal('Salesperson', true)} />
                        </Field>
                        <Field label="ชื่อพนักงานเก็บเงิน">
                          <input type="text" value={formData.salesperson_name} onChange={(e) => set({ salesperson_name: e.target.value })} className={inputCls} placeholder="ชื่อพนักงานขาย" />
                        </Field>
                        <Field label="เขตการขาย">
                          <input type="text" value={formData.sales_district} onChange={(e) => set({ sales_district: e.target.value })} className={inputCls} placeholder="เขตการขาย" />
                        </Field>
                        <Field label="ภาคการขาย">
                          <input type="text" value={formData.sales_region} onChange={(e) => set({ sales_region: e.target.value })} className={inputCls} placeholder="ภาคการขาย" />
                        </Field>
                        <Field label="รหัสผู้ตรวจสอบ">
                          <LookupField label="" value={formData.salesperson_code} placeholder="เลือกรหัสพนักงานขาย" onClick={() => setModal('Salesperson', true)} />
                        </Field>
                        <Field label="ชำระล่าช้าได้ไม่เกิน (วัน)">
                          <input type="number" value={formData.late_payment_grace_period} min={0} onChange={(e) => set({ late_payment_grace_period: Number(e.target.value) })} className={inputCls} />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="อัตราปรับล่าช้า">
                          <input type="number" value={formData.late_payment_penalty_rate} min={0} step={0.1} onChange={(e) => set({ late_payment_penalty_rate: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="อัตราดอกเบี้ยเช่าซื้อจริง">
                          <input type="number" value={formData.effective_interest_rate} min={0} step={0.1} onChange={(e) => set({ effective_interest_rate: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="อัตราดอกเบี้ยทำเช่าซื้อ">
                          <input type="number" value={formData.late_payment_penalty_rate} min={0} step={0.1} onChange={(e) => set({ late_payment_penalty_rate: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="ค่าคอมพนักงานขาย">
                          <input type="number" value={formData.sales_commission} min={0} step={0.1} onChange={(e) => set({ sales_commission: Number(e.target.value) })} className={inputCls} />
                        </Field>
                        <Field label="รหัสพนักงานขาย">
                          <input type="text" value={formData.salesperson_name} onChange={(e) => set({ salesperson_name: e.target.value })} className={inputCls} placeholder="รหัสพนักงานขาย" />
                        </Field>
                        <Field label="ชื่อพนักงานขาย">
                          <input type="text" value={formData.salesperson_name} onChange={(e) => set({ salesperson_name: e.target.value })} className={inputCls} placeholder="ชื่อพนักงานขาย" />
                        </Field>
                        <Field label="รหัสกิจกรรมการขาย">
                          <LookupField label="" value={formData.sales_activity_code} placeholder="เลือกกิจกรรมการขาย" onClick={() => { }} />
                        </Field>
                        <Field label="ชื่อกิจกรรมการขาย">
                          <input type="text" value={formData.sales_activity_name} onChange={(e) => set({ sales_activity_name: e.target.value })} className={inputCls} placeholder="ชื่อกิจกรรมการขาย" />
                        </Field>
                      </div>
                    </div>
                  </CollapsibleSection>
    </>
  );
};
