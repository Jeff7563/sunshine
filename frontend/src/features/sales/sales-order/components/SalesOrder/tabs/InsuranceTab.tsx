import React from 'react';
import { FormSection } from '@/components/forms/FormLayout';
import { FormField as Field } from '@/components';
import { LookupField } from '../../../../../stock/components';
import { InputField } from '@/components/forms';
import DatePicker from '@/components/forms/DatePicker';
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
      
            <div className="space-y-6">
              <FormSection title="ระยะเวลาคุ้มครอง" cols={2}>
                <Field label="วันที่รับคุ้มครอง">
                  <DatePicker 
                    value={formData.coverageStartDate || ''} 
                    onChange={(val) => setField('coverageStartDate', val)} 
                  />
                </Field>
                <Field label="วันที่สิ้นสุดคุ้มครอง">
                  <DatePicker 
                    value={formData.coverageEndDate || ''} 
                    onChange={(val) => setField('coverageEndDate', val)} 
                  />
                </Field>
              </FormSection>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* ── พ.ร.บ ── */}
                <FormSection title="แถม พ.ร.บ" cols={1}>
                  <Field label="เลขที่ใบเบิก พ.ร.บ">
                    <InputField disabled type="text" value={formData.prorateDocumentNo ?? ''} placeholder="—" />
                  </Field>
                  <Field label="เลขที่กรมธรรม์ พ.ร.บ">
                    <InputField disabled type="text" value={formData.proratePolicyNo ?? ''} placeholder="—" />
                  </Field>
                  <Field label="ยอดเงินแถม พ.ร.บ">
                    <InputField disabled type="text" value={formData.prorateAmount ?? 0} />
                  </Field>
                  <Field label="ต้นทุน พ.ร.บ">
                    <InputField disabled type="text" value={formData.prorateCost ?? 0} />
                  </Field>
                </FormSection>

                {/* ── ประกันภัย ── */}
                <FormSection title="แถมประกันภัย" cols={1}>
                  <Field label="เลขที่ใบเบิกประกัน">
                    <InputField disabled type="text" value={formData.insuranceDocumentNo ?? ''} placeholder="—" />
                  </Field>
                  <Field label="เลขที่กรมธรรม์ประกัน">
                    <InputField disabled type="text" value={formData.insurancePolicyNo ?? ''} placeholder="—" />
                  </Field>
                  <Field label="ยอดเงินแถมประกัน">
                    <InputField disabled type="text" value={formData.insuranceAmount ?? 0} />
                  </Field>
                  <Field label="ต้นทุนประกัน">
                    <InputField disabled type="text" value={formData.insuranceCost ?? 0} />
                  </Field>
                </FormSection>
              </div>

              <p className="text-sm text-green-600 text-center font-bold">
                ** บันทึกใบเบิกที่ระบบทะเบียน จะ Update ข้อมูลทะเบียนให้อัตโนมัติ **
              </p>
            </div>
          
    </>
  );
};
