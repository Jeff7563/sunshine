import React from 'react';
import { FormSection } from '@/components';
import { FormField as Field, SelectField, InputField } from '@/components/forms';
import { LookupField } from '../../../../../stock/components';
import { Button } from '@/components';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { inputCls } from '../../../../components/SalesUI';

export const ActivitiesTab = ({
  formData, setField, setModalOpen, newAcc, setNewAcc, addAccessory, removeAccessory
}: any) => {
  return (
    <>
<FormSection title="กิจกรรมและเอกสาร">
								<Field label="รหัสพนักงานขาย">
									<LookupField label="" value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setModalOpen('salespersonModalOpen', true)} />
								</Field>
								<Field label="กิจกรรมการขาย">
									<LookupField label="" value={formData.salesActivity ?? ''} placeholder="เลือกกิจกรรมการขาย" onClick={() => setModalOpen('salesActivityModalOpen', true)} />
								</Field>
								<Field label="ผู้แนะนำการซื้อ">
									<LookupField label="" value={formData.referrer ?? ''} placeholder="เลือกผู้แนะนำการซื้อ" onClick={() => setModalOpen('referrerModalOpen', true)} />
								</Field>
								<Field label="วิธีการชำระเงิน">
									<LookupField label="" value={formData.paymentMethod ?? ''} placeholder="เลือกวิธีการชำระเงิน" onClick={() => setModalOpen('paymentMethodModalOpen', true)} />
								</Field>
								<Field label="หมายเหตุ">
									<InputField hideLabel value={formData.remark ?? ''} onChange={(e) => setField('remark', e.target.value)} />
								</Field>
							</FormSection>
    </>
  );
};
