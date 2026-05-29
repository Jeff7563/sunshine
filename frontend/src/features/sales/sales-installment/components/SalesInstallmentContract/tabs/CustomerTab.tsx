import DatePicker from "@/components/forms/DatePicker";
import React from 'react';
import { FormField as Field } from '@/components';
import { CollapsibleSection, inputCls, readOnlyCls } from '../../../../components/SalesUI';
import { LookupField } from '../../../../../stock/components';
import { FaTrash, FaPlus } from 'react-icons/fa6';
import { TbUser, TbGift, TbCar, TbFile, TbFile3D, TbBuildingBank } from 'react-icons/tb';

export const CustomerTab = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  updatePaymentItem, paymentItems,
  guarantors, selectedG, updateGuarantor, addGuarantor, removeGuarantor, setSelectedG,
  collaterals, selectedC, updateCollateral, addCollateral, removeCollateral, setSelectedC,
  modals, setModal, emptyAccessory
}: any) => {
  return (
    <>
      {/* ── Tab 1: ข้อมูลลูกค้า ── */}
                
                  <CollapsibleSection
                    title="ข้อมูลลูกค้าและเอกสาร"
                    subtitle="ข้อมูลสาขา วันที่ทำสัญญา ลูกค้า และเอกสารอ้างอิง"
                    icon={<TbUser className="w-4 h-4" />}
                    defaultOpen
                  >
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="ทำสัญญาขายที่สาขา*">
                          <LookupField
                            label=""
                            value={activeBranches.find((b) => b.branch_id === formData.branch_id)?.branch_name ?? ''}
                            placeholder="เลือกสาขา"
                            onClick={() => setModal('Branch', true)}
                          />
                        </Field>
                        <Field label="วันที่ทำสัญญา*">
                          <DatePicker  value={formData.contract_date} onChange={(val) => set({ contract_date: val })}  />
                        </Field>
                        <Field label="เลขที่ใบจอง">
                          <LookupField label="" value={formData.booking_no} placeholder="เลือกเลขที่ใบจอง" onClick={() => setModal('Booking', true)} />
                        </Field>
                        <Field label="เลขที่สัญญา">
                          <input type="text" value={formData.contract_no} onChange={(e) => set({ contract_no: e.target.value })} className={inputCls} placeholder="เลขที่สัญญา" />
                        </Field>
                        <Field label="เลขที่ใบอนุมัติ">
                          <LookupField label="" value={formData.credit_approval_no} placeholder="เลือกใบอนุมัติสินเชื่อ" onClick={() => setModal('CreditApproval', true)} />
                        </Field>
                        <Field label="รหัสลูกค้า">
                          <LookupField label="" value={formData.customer_id} placeholder="เลือกลูกค้า" onClick={() => setModal('Customer', true)} />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="คำนำหน้า *">
                          <LookupField label="" value={formData.prefix} placeholder="เลือกคำนำหน้า" onClick={() => setModal('Prefix', true)} />
                        </Field>
                        <Field label="ชื่อจริง *">
                          <input type="text" value={formData.first_name} onChange={(e) => set({ first_name: e.target.value })} className={inputCls} placeholder="ชื่อจริง" />
                        </Field>
                        <Field label="นามสกุล *">
                          <input type="text" value={formData.last_name} onChange={(e) => set({ last_name: e.target.value })} className={inputCls} placeholder="นามสกุล" />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="รูปแบบการป้อนจำนวนเงิน">
                          <div className="flex items-center gap-6 h-[42px]">
                            {['include', 'exclude'].map((v) => (
                              <label key={v} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                <input type="radio" name="vatType" value={v} checked={formData.vatType === v} onChange={() => set({ vatType: v as 'inclusive' | 'exclusive' })} className="accent-gray-800" />
                                {v === 'include' ? 'รวม VAT' : 'แยก VAT'}
                              </label>
                            ))}
                          </div>
                        </Field>
                        <Field label="อัตราภาษี (%)">
                          <input type="text" value={formData.tax_rate} onChange={(e) => set({ tax_rate: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} min={0} max={100} step={0.5} />
                        </Field>
                        <Field label="ที่อยู่พิมพ์">
                          <input type="text" className={`${inputCls} text-center`} value={formData.printAddress ?? '1'} maxLength={1} onChange={(e) => set({ printAddress: e.target.value })} />
                        </Field>
                      </div>

                      <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                        <Field label="เลขถัง">
                          <LookupField label="" value={formData.chassisNo ?? ''} placeholder="เลือกเลขตัวถัง" onClick={() => setModal('Chassis', true)} />
                        </Field>
                        <Field label="ทะเบียน">
                          <input type="text" value={formData.license_plate} onChange={(e) => set({ license_plate: e.target.value })} className={inputCls} placeholder="ทะเบียนรถ" />
                        </Field>
                        <Field label="วิธีชำระเงิน">
                          <LookupField label="" value={formData.payment_method} placeholder="เลือกวิธีชำระเงิน" onClick={() => set({ payment_method: '' })} />
                        </Field>
                        <Field label="รหัสคลังสินค้า">
                          <input type="text" value={formData.warehouse_code} onChange={(e) => set({ warehouse_code: e.target.value })} className={inputCls} placeholder="รหัสคลังสินค้า" />
                        </Field>
                      </div>
                    </div>
                  </CollapsibleSection>
    </>
  );
};
