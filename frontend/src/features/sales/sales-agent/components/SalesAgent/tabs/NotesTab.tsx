import React from 'react';
import { FormField as Field, InputField } from '@/components/forms';
import { CollapsibleSection } from '../../../../components/SalesUI';
import { TbFileText } from 'react-icons/tb';
import { InputField } from '@/components/forms';
import { NumField } from '../../../../components';

export const NotesTab = ({ formData, setField, setModalOpen, paymentItems, importExcelRef, handleExcelImportChange, updatePaymentItem, removePaymentItem, calculateItemTotals }: any) => {
  return (
    <>

                    <CollapsibleSection
                      title="บันทึกเพิ่มเติม"
                      subtitle="ข้อมูลเพิ่มเติมเกี่ยวกับการขาย เช่น บันทึกการติดต่อกับลูกค้า หรือหมายเหตุอื่นๆ"
                      icon={<TbFileText className="w-4 h-4" />}
                      defaultOpen
                    >
                      <div className="space-y-4">
                        <Field label="ยอดเงินตามใบลดหนี้">
                          <NumField    value={formData.creditNoteAmount ?? 0} onChange={(val) => setField('creditNoteAmount', val)} />
                        </Field>
                        <Field label="กิจกรรมการขาย">
                          <LookupField label="" value={formData.salesActivity ?? ''} placeholder="เลือกกิจกรรมการขาย" onClick={() => setModalOpen('salesActivityModalOpen', true)} />
                        </Field>
                        <Field label="ผู้แนะนำการซื้อ">
                          <LookupField label="" value={formData.referrer ?? ''} placeholder="เลือกผู้แนะนำการซื้อ" onClick={() => setModalOpen('referrerModalOpen', true)} />
                        </Field>
                        <Field label="หมายเหตุอื่นๆ">
                          <textarea className={`${inputCls} h-24 resize-none`} placeholder="หมายเหตุอื่นๆ..." value={formData.otherNotes ?? ''} onChange={(e) => setField('otherNotes', e.target.value)} />
                        </Field>
                      </div>
                    </CollapsibleSection>
                  
    </>
  );
};
