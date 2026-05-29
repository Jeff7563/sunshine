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

export const PricingTab = ({
  formData, setField, activeBranches, setModal, hasCustomer,
  setCustomerDetailOpen, setChassisDetailOpen, navigate,
  accessories, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
  setPricingDetailOpen, paymentItems, setCashPaymentRowIdx, setCashPaymentOpen
}: any) => {
  return (
    <>
      
            <div className="space-y-4">
              <SectionTitle className="px-1">ราคาสินค้า</SectionTitle>
                {/* ปุ่มดูรายละเอียดราคาขายสด */}
                <div className="flex justify-end mb-4">
                  <button
                    type="button"
                    onClick={() => setPricingDetailOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 text-[13px] font-semibold hover:bg-blue-100 transition-colors"
                  >
                    <TbInfoCircle className="w-4 h-4" />
                    ดูรายละเอียดราคาขายสด
                  </button>
                </div>

                <div className="space-y-6">
                  <FormSection title="ราคาและส่วนลด" showDivider={false}>
                    <Field label="ราคาขายหน้าร้าน">
                      <DatePicker  type="text" min={0} disabled value={formData.vehiclePrice ?? 0} />
                    </Field>
                    <Field label="ราคาขายรถ">
                      <InputField  type="text" min={0} value={formData.vehiclePrice ?? 0} onChange={(val) => setField('vehiclePrice', Number(String(val).replace(/[^0-9.]/g, '')) || 0)} />
                    </Field>
                    <Field label="ราคาขายจริงรวมอุปกรณ์">
                      <InputField  type="text" min={0} disabled value={(formData.vehiclePrice ?? 0) + accessoryTotal} />
                    </Field>
                    <Field label="ส่วนลดเงินสด">
                      <InputField  type="text" min={0} disabled value={formData.cashDiscount ?? 0} />
                    </Field>
                  </FormSection>

                  <FormSection title="ข้อมูลใบกำกับและพนักงานขาย">
                    <Field label="เลขที่ใบกำกับ">
                      <InputField  type="text" disabled value={formData.invoiceNumber ?? ''} placeholder="—" />
                    </Field>
                    <Field label="วันที่ใบกำกับ">
                      <InputField  type="text" disabled value={formData.invoiceDate ?? ''} placeholder="—" />
                    </Field>
                    <Field label="เครดิต (วัน)">
                      <InputField  type="text" min={0} value={formData.creditTerm ?? 0} onChange={(e) => setField('creditTerm', Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0)} />
                    </Field>
                    <Field label="วันครบกำหนดชำระ">
                      <InputField   value={formData.dueDate ?? ''} onChange={(e) => setField('dueDate', e.target.value)} />
                    </Field>
                    <Field label="รหัสพนักงานขาย">
                      <LookupField value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setModal('salesperson', true)} />
                    </Field>
                    <Field label="ค่าคอมพนักงานขาย">
                      <DatePicker  type="text" min={0} value={formData.salespersonCommission ?? 0} onChange={(val) => setField('salespersonCommission', Number(String(val).replace(/[^0-9.]/g, '')) || 0)} />
                    </Field>
                    <Field label="เลขที่ใบปล่อยรถ">
                      <InputField  value={formData.releaseDocumentNo ?? ''} onChange={(e) => setField('releaseDocumentNo', e.target.value)} />
                    </Field>
                    <Field label="วันที่ปล่อยรถ">
                      <InputField   value={formData.releaseDate ?? ''} onChange={(e) => setField('releaseDate', e.target.value)} />
                    </Field>
                  </FormSection>
                </div>
            </div>
          
    </>
  );
};
