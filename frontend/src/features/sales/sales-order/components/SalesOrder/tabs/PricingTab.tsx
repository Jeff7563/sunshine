import DatePicker from "@/components/forms/DatePicker";
import React from 'react';
import { FormSection } from '@/components/forms/FormLayout';
import { FormField as Field } from '@/components';
import { LookupField } from '../../../../../stock/components';
import { InputField } from '@/components/forms';
import Button from '@/components/forms/Button';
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
              <div className="flex items-center justify-between mb-4">
                <SectionTitle className="px-1">ราคาสินค้า</SectionTitle>
                {/* ปุ่มดูรายละเอียดราคาขายสด */}
                <Button
                  variant="outline"
                  size="sm"
                  icon={TbInfoCircle}
                  onClick={() => setPricingDetailOpen(true)}
                  className="text-blue-700 bg-blue-50 border-blue-200 hover:bg-blue-100"
                >
                  ดูรายละเอียดราคาขายสด
                </Button>
              </div>

              <div className="space-y-6">
                <FormSection title="ราคาและส่วนลด" showDivider={false} cols={4}>
                  <Field label="ราคาขายหน้าร้าน">
                    <InputField type="text" min={0} disabled value={formData.vehiclePrice ?? 0} />
                  </Field>
                  <Field label="ราคาขายรถ">
                    <InputField type="text" min={0} value={formData.vehiclePrice ?? 0} onChange={(val: any) => setField('vehiclePrice', Number(String(val).replace(/[^0-9.]/g, '')) || 0)} />
                  </Field>
                  <Field label="ราคาขายจริงรวมอุปกรณ์">
                    <InputField type="text" min={0} disabled value={(formData.vehiclePrice ?? 0) + accessoryTotal} />
                  </Field>
                  <Field label="ส่วนลดเงินสด">
                    <InputField type="text" min={0} disabled value={formData.cashDiscount ?? 0} />
                  </Field>
                </FormSection>

                <FormSection title="ข้อมูลใบกำกับและพนักงานขาย" cols={3}>
                  <Field label="เครดิต (วัน)">
                    <InputField type="text" min={0} value={formData.creditTerm ?? 0} onChange={(e: any) => setField('creditTerm', Number(String(e.target?.value || e).replace(/[^0-9.]/g, '')) || 0)} />
                  </Field>
                  <Field label="วันครบกำหนดชำระ">
                    <InputField value={formData.dueDate ?? ''} onChange={(e: any) => setField('dueDate', e.target?.value || e)} />
                  </Field>
                  <Field label="รหัสพนักงานขาย">
                    <LookupField value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setModal('salesperson', true)} />
                  </Field>
                  <Field label="เลขที่ใบปล่อยรถ">
                    <InputField value={formData.releaseDocumentNo ?? ''} onChange={(e: any) => setField('releaseDocumentNo', e.target?.value || e)} />
                  </Field>
                  <Field label="วันที่ปล่อยรถ">
                    <InputField value={formData.releaseDate ?? ''} onChange={(e: any) => setField('releaseDate', e.target?.value || e)} />
                  </Field>
                </FormSection>
                </div>
            </div>
          
    </>
  );
};
