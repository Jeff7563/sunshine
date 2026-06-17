import DatePicker from "@/components/forms/DatePicker";
import React from 'react';
import { FormSection } from '@/components/forms/FormLayout';
import { FormField as Field } from '@/components';
import { LookupField } from '../../../../../stock/components';
import { InputField } from '@/components/forms';
import { TbUser, TbCar, TbInfoCircle, TbTool } from 'react-icons/tb';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { SectionTitle } from '@/components/data-display/Typography';
import { inputCls, readOnlyCls } from '../../../../components/SalesUI';

export const CustomerTab = ({
  formData, setField, activeBranches, setModal, hasCustomer,
  setCustomerDetailOpen, setChassisDetailOpen, navigate,
  accessories, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
  setPricingDetailOpen, paymentItems, setCashPaymentRowIdx, setCashPaymentOpen, onNewCustomerClick
}: any) => {
  return (
    <>
      
            <div>
              <div className="space-y-4">

                {/* ── หมวด 1: ข้อมูลเอกสาร ── */}
                <FormSection title="ข้อมูลเอกสาร" showDivider={false}>
                  <Field label="ทำสัญญาขายที่สาขา">
                    <LookupField value={activeBranches.find((b) => b.id === formData.branch_id)?.branch_name ?? ''} placeholder="เลือกสาขา" onClick={() => setModal('branch', true)} />
                  </Field>
                  <Field label="วันทำสัญญา" required>
                    <DatePicker   value={formData.contractDate ?? ''} onChange={(val) => setField('contractDate', val)} />
                  </Field>
                  <Field label="เลขที่ใบจอง">
                    <LookupField value={formData.bookingNo ?? ''} placeholder="เลือกใบจอง" onClick={() => setModal('booking', true)} />
                  </Field>
                  <Field label="เลขที่สัญญา">
                    <InputField hideLabel type="text" value={formData.saleDocumentNo ?? ''} disabled placeholder="18SC-225589896" />
                  </Field>
                  <Field label="เลขที่ใบอนุมัติ">
                    <InputField hideLabel value={formData.creditApprovalNo ?? ''} onChange={(e) => setField('creditApprovalNo', e.target.value)} />
                  </Field>
                  <Field label="เลขที่ใบเสนอราคา">
                    <LookupField value={formData.quotationNo ?? ''} placeholder="เลือกใบเสนอราคา" onClick={() => setModal('quotation', true)} />
                  </Field>
                </FormSection>

                {/* ── หมวด 2: ข้อมูลลูกค้า ── */}
                <FormSection title="ข้อมูลลูกค้า" cols={2}>
                  <Field 
                    label="รหัสลูกค้า" 
                    labelRight={
                      <button
                        type="button"
                        onClick={onNewCustomerClick || (() => navigate('/parameters/setup-sell/customer-profile'))}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-green-200 bg-green-50 text-green-600 text-[10px] font-semibold hover:bg-green-100 transition-colors"
                      >
                        <TbUser className="w-3 h-3" />
                        จัดการข้อมูลลูกค้า
                      </button>
                    }
                  >
                    <LookupField
                      value={(formData as any).customerId ?? (formData as any).customer_id ?? ''}
                      placeholder="เลือกลูกค้า"
                      onClick={() => setModal('customer', true)}
                    />
                  </Field>
                  <Field label="คำนำหน้า">
                    <InputField
                      hideLabel
                      type="text"
                      value={formData.prefix ?? ''}
                      disabled
                      placeholder={hasCustomer ? '' : 'เลือกรหัสลูกค้าก่อน'}
                    />
                  </Field>
                  <Field label="ชื่อจริง" required>
                    <InputField
                      hideLabel
                      type="text"
                      disabled
                      placeholder={hasCustomer ? '' : 'เลือกรหัสลูกค้าก่อน'}
                      value={hasCustomer ? (formData.firstName ?? '') : ''}
                    />
                  </Field>
                  <Field 
                    label="นามสกุล" 
                    required 
                    labelRight={
                      <button
                        type="button"
                        onClick={() => setCustomerDetailOpen(true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-indigo-200 bg-indigo-50 text-indigo-600 text-[10px] font-semibold hover:bg-indigo-100 transition-colors"
                      >
                        <TbUser className="w-3 h-3" />
                        รายละเอียดลูกค้า
                      </button>
                    }
                  >
                    <InputField
                      hideLabel
                      type="text"
                      disabled
                      placeholder={hasCustomer ? '' : 'เลือกรหัสลูกค้าก่อน'}
                      value={hasCustomer ? (formData.lastName ?? '') : ''}
                    />
                  </Field>
                </FormSection>

                {/* ── หมวด 3: ข้อมูลสินค้า ── */}
                <FormSection title="ข้อมูลสินค้า" cols={4}>
                  <Field label="เลขตัวถัง">
                    <LookupField value={formData.chassisNo ?? ''} placeholder="เลือกเลขตัวถัง" onClick={() => setModal('chassis', true)} />
                  </Field>

                  <Field 
                    label="ทะเบียน" 
                    labelRight={
                      <button
                        type="button"
                        onClick={() => setChassisDetailOpen(true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-primary-200 bg-primary-50 text-primary-600 text-[10px] font-semibold hover:bg-primary-100 transition-colors"
                      >
                        <TbCar className="w-3 h-3" />
                        รายละเอียดตัวถัง
                      </button>
                    }
                  >
                    <InputField
                      hideLabel
                      type="text"
                      value={(formData as any).licensePlate ?? ''}
                      disabled
                      placeholder="ดึงจากเลขตัวถัง"
                    />
                  </Field>

                  <Field label="อัตราภาษี (%)">
                    <InputField hideLabel type="text" value={formData.vatRate ?? 7} onChange={(e) => setField('vatRate', Number(String(e.target.value).replace(/[^0-9.]/g, '')))} />
                  </Field>
                  <Field label="รหัสสินค้า">
                    <InputField hideLabel value={formData.productCode ?? ''} onChange={(e) => setField('productCode', e.target.value)} />
                  </Field>
                </FormSection>

                {/* ── หมวด 4: ตัวเลือกการขาย ── */}
                <FormSection title="ตัวเลือกการขาย">
                  <Field label="ประเภทการขาย">
                    <div className="flex items-center gap-6 h-[42px]">
                      {['cash', 'credit'].map((v) => (
                        <label key={v} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer font-medium">
                          <input type="radio" name="saleType" value={v} checked={formData.saleType === v} onChange={() => setField('saleType', v)} className="accent-gray-800" />
                          {v === 'cash' ? 'เงินสด' : 'เครดิต'}
                        </label>
                      ))}
                    </div>
                  </Field>
                  <Field label="รูปแบบการป้อนจำนวนเงิน">
                    <div className="flex items-center gap-6 h-[42px]">
                      {['include', 'exclude'].map((v) => (
                        <label key={v} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer font-medium">
                          <input type="radio" name="vatType" value={v} checked={formData.vatType === v} onChange={() => setField('vatType', v)} className="accent-gray-800" />
                          {v === 'include' ? 'รวม VAT' : 'แยก VAT'}
                        </label>
                      ))}
                    </div>
                  </Field>
                  <div className="flex gap-2 items-end">
                    <div className="flex-1">
                      <Field label="วิธีการชำระเงิน">
                        <LookupField value={formData.paymentMethod ?? ''} placeholder="เลือกวิธีการชำระเงิน" onClick={() => setModal('paymentMethod', true)} />
                      </Field>
                    </div>
                    <div className="w-20">
                      <Field label="ที่อยู่พิมพ์">
                        <InputField hideLabel className="text-center" type="text" value={formData.printAddress ?? '1'} maxLength={1} onChange={(e) => setField('printAddress', e.target.value)} />
                      </Field>
                    </div>
                  </div>
                </FormSection>
              </div>
            </div>
          
    </>
  );
};
