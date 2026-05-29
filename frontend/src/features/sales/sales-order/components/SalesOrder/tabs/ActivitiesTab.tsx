import React from 'react';
import { FormSection } from '@/components/forms/FormLayout';
import { FormField as Field } from '@/components';
import { LookupField } from '../../../../../stock/components';
import { InputField } from '@/components/forms';
import { TbUser, TbCar, TbInfoCircle, TbTool } from 'react-icons/tb';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { SectionTitle } from '@/components/data-display/Typography';
import { inputCls, readOnlyCls } from '../../../../components/SalesUI';

export const ActivitiesTab = ({
  formData, setField, activeBranches, setModal, hasCustomer,
  setCustomerDetailOpen, setChassisDetailOpen, navigate,
  accessories, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
  setPricingDetailOpen, paymentItems, setCashPaymentRowIdx, setCashPaymentOpen
}: any) => {
  return (
    <>
      
            <div className="space-y-4">
              <SectionTitle className="px-1">กิจกรรมและเอกสาร</SectionTitle>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                  <Field label="ค่าคอมบุคคลนอก">
                    <InputField hideLabel type="text" min={0} value={formData.externalCommission ?? 0} onChange={(e) => setField('externalCommission', Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0)} />
                  </Field>
                  <Field label="ค่าของแถม">
                    <InputField hideLabel type="text" min={0} value={formData.giftValue ?? 0} onChange={(e) => setField('giftValue', Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0)} />
                  </Field>
                  <Field label="ค่าใช้จ่ายอื่นๆ">
                    <InputField hideLabel type="text" min={0} value={formData.otherExpenses ?? 0} onChange={(e) => setField('otherExpenses', Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0)} />
                  </Field>
                  <Field label="เลขที่ใบลดหนี้">
                    <InputField hideLabel disabled type="text" value={formData.debitNoteNo ?? ''} />
                  </Field>
                  <Field label="จำนวนเงินใบลดหนี้">
                    <InputField hideLabel disabled type="text" value={formData.debitNoteAmount ?? 0} />
                  </Field>
                  <Field label="กิจกรรมการขาย">
                    <LookupField value={formData.salesActivity ?? ''} placeholder="เลือกกิจกรรมการขาย" onClick={() => setModal('salesActivity', true)} />
                  </Field>
                  <Field label="ผู้แนะนำการซื้อ">
                    <LookupField value={formData.referrer ?? ''} placeholder="เลือกผู้แนะนำการซื้อ" onClick={() => setModal('referrer', true)} />
                  </Field>
                  <Field label="หมายเหตุ">
                    <InputField hideLabel type="text" value={formData.remark ?? ''} onChange={(e) => setField('remark', e.target.value)} />
                  </Field>
                </div>
            </div>
          
    </>
  );
};
