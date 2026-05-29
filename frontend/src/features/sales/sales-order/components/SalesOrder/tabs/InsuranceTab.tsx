import React from 'react';
import { FormSection } from '@/components/forms/FormLayout';
import { FormField as Field } from '@/components';
import { LookupField } from '../../../../../stock/components';
import { InputField } from '@/components/forms';
import { TbUser, TbCar, TbInfoCircle, TbTool } from 'react-icons/tb';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { SectionTitle } from '@/components/data-display/Typography';
import { inputCls, readOnlyCls } from '../../../../components/SalesUI';

export const InsuranceTab = ({
  formData, setField, activeBranches, setModal, hasCustomer,
  setCustomerDetailOpen, setChassisDetailOpen, navigate,
  accessories, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
  setPricingDetailOpen, paymentItems, setCashPaymentRowIdx, setCashPaymentOpen
}: any) => {
  return (
    <>
      
            <div className="space-y-4">

              {/* ── พ.ร.บ ── */}
              <FormSection title="แถม พ.ร.บ">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4">
                  <Field label="เลขที่ใบเบิก พ.ร.บ">
                    <InputField hideLabel disabled type="text" value={formData.prorateDocumentNo ?? ''} placeholder="—" />
                  </Field>
                  <Field label="เลขที่กรมธรรม์ พ.ร.บ">
                    <InputField hideLabel disabled type="text" value={formData.proratePolicyNo ?? ''} placeholder="—" />
                  </Field>
                  <Field label="ยอดเงินแถม พ.ร.บ">
                    <InputField hideLabel disabled type="number" value={formData.prorateAmount ?? 0} />
                  </Field>
                  <Field label="ต้นทุน พ.ร.บ">
                    <InputField hideLabel disabled type="number" value={formData.prorateCost ?? 0} />
                  </Field>
                </div>
                <p className="mt-3 text-xs text-gray-400 text-center font-medium">
                  ** บันทึกใบเบิกที่ระบบทะเบียนจะ Update ข้อมูลทะเบียนให้อัตโนมัติ **
                </p>
              </FormSection>

              {/* ── ประกันภัย ── */}
              <FormSection title="แถมประกันภัย">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-4">
                  <Field label="เลขที่ใบเบิกประกัน">
                    <InputField hideLabel disabled type="text" value={formData.insuranceDocumentNo ?? ''} placeholder="—" />
                  </Field>
                  <Field label="เลขที่กรมธรรม์ประกัน">
                    <InputField hideLabel disabled type="text" value={formData.insurancePolicyNo ?? ''} placeholder="—" />
                  </Field>
                  <Field label="ยอดเงินแถมประกัน">
                    <InputField hideLabel disabled type="number" value={formData.insuranceAmount ?? 0} />
                  </Field>
                  <Field label="ต้นทุนประกัน">
                    <InputField hideLabel disabled type="number" value={formData.insuranceCost ?? 0} />
                  </Field>
                </div>
                <p className="mt-3 text-xs text-gray-400 text-center font-medium">
                  ** บันทึกใบเบิกที่ระบบทะเบียนจะ Update ข้อมูลทะเบียนให้อัตโนมัติ **
                </p>
              </FormSection>
            </div>
          
    </>
  );
};
