import React from 'react';
import { FormField as Field, InputField } from '@/components/forms';
import { LookupField } from '../../../../../stock/components';
import { CollapsibleSection, inputCls, readOnlyCls } from '../../../../components/SalesUI';
import { TbUser } from 'react-icons/tb';
import { InputField } from '@/components/forms';
import { NumField } from '../../../../components';

export const CustomerTab = ({ formData, setField, setModalOpen, paymentItems, importExcelRef, handleExcelImportChange, updatePaymentItem, removePaymentItem, calculateItemTotals, activeBranches }: any) => {
  return (
    <>

                    <CollapsibleSection
                      title="ผู้ซื้อและสินค้า"
                      subtitle="ข้อมูลสาขา วันทำสัญญา ลูกค้า และรายละเอียดสินค้า"
                      icon={<TbUser className="w-4 h-4" />}
                      defaultOpen
                    >
                      <div className="space-y-6">

                        {/* กลุ่ม 1: ข้อมูลเอกสาร */}
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลเอกสาร</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                            <Field label="ทำสัญญาขายที่สาขา">
                              <LookupField label="" value={activeBranches.find((b) => b.id === formData.branch_id)?.branch_name ?? ''} placeholder="เลือกสาขา" onClick={() => setModalOpen('branchModalOpen', true)} />
                            </Field>
                            <Field label="เลขที่สัญญา">
                              <InputField   value={formData.saleDocumentNo ?? ''} onChange={(val) => setField('saleDocumentNo', val)} />
                            </Field>
                            <Field label="วันทำสัญญา *">
                              <input type="date" className={inputCls} value={formData.contractDate ?? ''} onChange={(e) => setField('contractDate', e.target.value)} />
                            </Field>
                            <Field label="เลขที่ใบจอง">
                              <LookupField label="" value={formData.bookingNo ?? ''} placeholder="เลือกใบจอง" onClick={() => setModalOpen('bookingModalOpen', true)} />
                            </Field>
                            <Field label="รหัสลูกค้า">
                              <LookupField label="" value={formData.customerCode ?? ''} placeholder="เลือกลูกค้า" onClick={() => setModalOpen('customerModalOpen', true)} />
                            </Field>
                            <Field label="เลขที่ใบอนุมัติ">
                              <InputField   value={formData.approvalNo ?? ''} onChange={(val) => setField('approvalNo', val)} />
                            </Field>
                          </div>
                        </div>

                        <div className="border-t border-dashed border-gray-200" />

                        {/* กลุ่ม 2: ข้อมูลลูกค้า */}
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลลูกค้า</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                            <Field label="รหัสลูกค้า">
                              <LookupField label="" value={formData.customerId ?? ''} placeholder="เลือกลูกค้า" onClick={() => setModalOpen('customerModalOpen', true)} />
                            </Field>
                            <Field label="คำนำหน้า">
                              <LookupField label="" value={formData.prefix ?? ''} placeholder="เลือกคำนำหน้า" onClick={() => setModalOpen('prefixModalOpen', true)} />
                            </Field>
                            <div className="hidden lg:block" />
                            <Field label="ชื่อจริง *">
                              <InputField   placeholder="ชื่อจริง"  value={formData.firstName ?? ''} onChange={(val) => setField('firstName', val)} />
                            </Field>
                            <Field label="นามสกุล *">
                              <InputField   placeholder="นามสกุล"  value={formData.lastName ?? ''} onChange={(val) => setField('lastName', val)} />
                            </Field>
                          </div>
                        </div>

                        <div className="border-t border-dashed border-gray-200" />

                        {/* กลุ่ม 3: ข้อมูลการเงิน */}
                        <div>
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">ข้อมูลการเงิน</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                            <Field label="รูปแบบการป้อนจำนวนเงิน">
                              <div className="flex items-center gap-6 h-[42px]">
                                {['include', 'exclude'].map((v) => (
                                  <label key={v} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                    <input type="radio" name="vatType" value={v} checked={formData.vatType === v} onChange={() => setField('vatType', v)} className="accent-gray-800" />
                                    {v === 'include' ? 'รวม VAT' : 'แยก VAT'}
                                  </label>
                                ))}
                              </div>
                            </Field>
                            <Field label="อัตราภาษี (%)">
                              <NumField    value={formData.vatRate ?? 7} onChange={(val) => setField('vatRate', val)} />
                            </Field>
                            <Field label="การชำระเงิน">
                              <LookupField label="" value={formData.paymentMethod ?? ''} placeholder="เลือกวิธีการชำระเงิน" onClick={() => setModalOpen('paymentMethodModalOpen', true)} />
                            </Field>
                            <Field label="เครดิต">
                              <NumField    value={formData.creditTerm ?? 0} onChange={(val) => setField('creditTerm', val)} />
                            </Field>
                            <Field label="วันที่ครบกำหนดชำระ">
                              <input type="date" className={inputCls} value={formData.dueDate ?? ''} onChange={(e) => setField('dueDate', e.target.value)} />
                            </Field>
                            <Field label="รหัสพนักงานขาย">
                              <LookupField label="" value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setModalOpen('salespersonModalOpen', true)} />
                            </Field>
                            <Field label="ค่านายหน้าขาย">
                              <NumField    value={formData.commission ?? 0} onChange={(val) => setField('commission', val)} />
                            </Field>
                            <Field label="เลขที่ปล่อยรถ">
                              <InputField    value={formData.releaseNo ?? ''} onChange={(val) => setField('releaseNo', val)} />
                            </Field>
                            <Field label="วันที่ปล่อยรถ">
                              <input type="date" className={inputCls} value={formData.releaseDate ?? ''} onChange={(e) => setField('releaseDate', e.target.value)} />
                            </Field>
                          </div>
                        </div>
                      </div>
                    </CollapsibleSection>
                  
    </>
  );
};
