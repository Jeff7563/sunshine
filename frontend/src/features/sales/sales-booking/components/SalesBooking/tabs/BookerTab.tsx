import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FormField as Field, FormSection, InputField } from '@/components';
import { CollapsibleSection, inputCls, readOnlyCls } from '../../../../components/SalesUI';
import { LookupField } from '../../../../../stock/components';
import { FaTrash, FaPlus } from 'react-icons/fa6';
import { TbUser, TbCar, TbFileText, TbGift } from 'react-icons/tb';

export const BookerTab = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  modals, setModal, emptyAccessory
}: any) => {
  const navigate = useNavigate();
  return (
    <>
      <div className="space-y-4">
                    <FormSection title="ข้อมูลการจอง" showDivider={false}>
                      <Field label="จองโดยสาขา" required>
                        <LookupField
                          value={activeBranches.find((b) => b.branch_id === formData.branch_id)?.branch_name ?? ''}
                          placeholder="เลือกสาขา"
                          onClick={() => setModal('branch', true)}
                        />
                      </Field>
                      <Field label="เลขที่ใบจอง" required>
                        <InputField hideLabel disabled value={formData.booking_code} placeholder="18RV-2605000001" />
                      </Field>
                      <Field label="วันที่รับจอง" required>
                        <InputField hideLabel type="date" value={formData.booking_date} onChange={(e) => set({ booking_date: e.target.value })} />
                      </Field>

                      {/* รหัสลูกค้า (มีปุ่มพิเศษ) */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-bold text-gray-700 block cursor-pointer">รหัสลูกค้า</label>
                          <button
                            type="button"
                            onClick={() => navigate('parameters/setup-sell/customer-profile')}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-green-200 bg-green-50 text-green-600 text-[10px] font-semibold hover:bg-green-100 transition-colors"
                          >
                            <TbUser className="w-3 h-3" />
                            จัดการข้อมูลลูกค้า
                          </button>
                        </div>
                        <LookupField
                          value={formData.customer_id}
                          placeholder="เลือกลูกค้า"
                          onClick={() => setModal('customer', true)}
                        />
                      </div>

                      <Field label="เลขที่ใบเสนอราคา">
                        <LookupField
                          value={formData.quotation_no}
                          placeholder="เลือกใบเสนอราคา"
                          onClick={() => setModal('quotation', true)}
                        />
                      </Field>
                      <Field label="เลขที่ใบอนุมัติสินเชื่อ">
                        <LookupField
                          value={formData.credit_approval_no}
                          placeholder="เลือกใบอนุมัติสินเชื่อ"
                          onClick={() => setModal('creditApproval', true)}
                        />
                      </Field>
                    </FormSection>

                    <FormSection title="ข้อมูลผู้จอง">
                      <Field label="คำนำหน้า" required>
                        <LookupField
                          value={formData.prefix}
                          placeholder="เลือกคำนำหน้า"
                          onClick={() => setModal('prefix', true)}
                        />
                      </Field>
                      <Field label="ชื่อจริง" required>
                        <InputField hideLabel value={formData.first_name} onChange={(e) => set({ first_name: e.target.value })} placeholder="ชื่อจริง" />
                      </Field>

                      {/* นามสกุล (มีปุ่มพิเศษ) */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-bold text-gray-700 block cursor-pointer">นามสกุล <span className="text-rose-500 ml-1">*</span></label>
                          <button
                            type="button"
                            onClick={() => navigate('/parameters/setup-sell/customer-profile')}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-indigo-200 bg-indigo-50 text-indigo-600 text-[10px] font-semibold hover:bg-indigo-100 transition-colors"
                          >
                            <TbUser className="w-3 h-3" />
                            รายละเอียดผู้จอง
                          </button>
                        </div>
                        <InputField hideLabel value={formData.last_name} onChange={(e) => set({ last_name: e.target.value })} placeholder="นามสกุล" />
                      </div>

                      <Field label="รหัสผู้รับจอง">
                        <LookupField
                          value={formData.booker_code}
                          placeholder="เลือกผู้รับจอง"
                          onClick={() => setModal('booker', true)}
                        />
                      </Field>
                      <Field label="รหัสพนักงานขาย">
                        <LookupField
                          value={formData.salesperson_code}
                          placeholder="เลือกพนักงานขาย"
                          onClick={() => setModal('salesperson', true)}
                        />
                      </Field>
                      <Field label="อัตราภาษี (%)">
                        <InputField hideLabel type="number" value={formData.tax_rate} onChange={(e) => set({ tax_rate: Number(e.target.value) })} min={0} max={100} step={0.5} />
                      </Field>
                    </FormSection>

                    <FormSection title="ข้อมูลทางการเงิน">
                      <Field label="เลขที่ใบกำกับ"><InputField hideLabel value={formData.invoice_no} disabled placeholder="เลขที่ใบกำกับ" /></Field>
                      <Field label="วันที่ใบกำกับ"><InputField hideLabel value={formData.invoice_date} disabled placeholder="วันที่ใบกำกับ" /></Field>
                      <Field label="เลขที่คืนเงินมัดจำ"><InputField hideLabel value={formData.refund_number} disabled placeholder="เลขที่คืนเงินมัดจำ" /></Field>
                      <Field label="วันที่คืนเงินมัดจำ"><InputField hideLabel value={formData.deposit_refund_date} disabled placeholder="วันที่คืนเงินมัดจำ" /></Field>
                      <Field label="เลขที่ใบลดจองหนี้"><InputField hideLabel value={formData.debt_reduction_number} disabled placeholder="เลขที่ใบลดจองหนี้" /></Field>
                      <Field label="วันที่ลดจองหนี้"><InputField hideLabel value={formData.debt_reduction_date} disabled placeholder="วันที่ลดจองหนี้" /></Field>
                    </FormSection>
                  </div>
    </>
  );
};