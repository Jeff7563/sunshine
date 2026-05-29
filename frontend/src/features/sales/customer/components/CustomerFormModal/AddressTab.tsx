import React from 'react';
import { TbHome } from 'react-icons/tb';
import type { CustomerFormData } from '../../type';
import { LookupField } from '../../../../stock/components';
import { FormField as Field } from '@/components';
import { CollapsibleSection, inputCls } from '../../../components/SalesUI';


interface AddressTabProps {
  formData: CustomerFormData;
  set: (patch: Partial<CustomerFormData>) => void;
  imageInputRef?: React.RefObject<HTMLInputElement>;
  handleImageUpload?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  modals: any;
  setModal: (key: string, val: boolean) => void;
}


export const AddressTab = ({ formData, set, imageInputRef, handleImageUpload, modals, setModal }: AddressTabProps) => {
  return (
    <>
            
              <CollapsibleSection
                title="ที่อยู่ลูกค้า"
                subtitle="บ้านเลขที่ ถนน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์"
                icon={<TbHome className="w-4 h-4" />}
                defaultOpen
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">


                  <Field label="ลำดับที่อยู่">
                    <input id="cust_field_37"
                      type="text"
                      value={formData.address_seq || ''}
                      onChange={(e) => set({ address_seq: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })}
                      className={inputCls}
                      placeholder="1"
                      min={1}
                    />
                  </Field>
                  <Field htmlFor="cust_field_38" label="บ้านเลขที่">
                    <input id="cust_field_38"
                      type="text"
                      value={formData.address_no}
                      onChange={(e) => set({ address_no: e.target.value })}
                      className={inputCls}
                      placeholder="123/45"
                    />
                  </Field>
                  <Field label="ซอย">
                    <input
                      type="text"
                      value={formData.soi}
                      onChange={(e) => set({ soi: e.target.value })}
                      className={inputCls}
                      placeholder="ซอย"
                    />
                  </Field>
                  <Field label="ถนน">
                    <input
                      type="text"
                      value={formData.road}
                      onChange={(e) => set({ road: e.target.value })}
                      className={inputCls}
                      placeholder="ถนน"
                    />
                  </Field>

                  <Field label="หมู่บ้าน">
                    <input
                      type="text"
                      value={formData.village}
                      onChange={(e) => set({ village: e.target.value })}
                      className={inputCls}
                      placeholder="ชื่อหมู่บ้าน/อาคาร"
                    />
                  </Field>

                  <Field label="รหัสตำบล">
                    <LookupField
                      label=""
                      value={formData.subdistrict_code}
                      placeholder="เลือกตำบล"
                      onClick={() => setModal('subdistrict', true)}
                    />
                  </Field>
                  <Field label="ชื่อตำบล">
                    <input
                      type="text"
                      value={formData.subdistrict}
                      onChange={(e) => set({ subdistrict: e.target.value })}
                      className={inputCls}
                      placeholder="ชื่อตำบล"
                    />
                  </Field>
                  <Field label="รหัสอำเภอ">
                    <LookupField
                      label=""
                      value={formData.district_code}
                      placeholder="เลือกอำเภอ"
                      onClick={() => setModal('district', true)}
                    />
                  </Field>
                  <Field htmlFor="cust_field_45" label="ชื่ออำเภอ">
                    <input id="cust_field_45"
                      type="text"
                      value={formData.district}
                      onChange={(e) => set({ district: e.target.value })}
                      className={inputCls}
                      placeholder="ชื่ออำเภอ"
                    />
                  </Field>
                  <Field label="รหัสจังหวัด">
                    <LookupField
                      label=""
                      value={formData.province_code}
                      placeholder="เลือกจังหวัด"
                      onClick={() => setModal('province', true)}
                    />
                  </Field>
                  <Field htmlFor="cust_field_47" label="ชื่อจังหวัด">
                    <input id="cust_field_47"
                      type="text"
                      value={formData.province}
                      onChange={(e) => set({ province: e.target.value })}
                      className={inputCls}
                      placeholder="ชื่อจังหวัด"
                    />
                  </Field>

                  <Field label="รหัสไปรษณีย์">
                    <input
                      type="text"
                      value={formData.postal_code}
                      onChange={(e) => set({ postal_code: e.target.value.replace(/\D/g, '').slice(0, 5) })}
                      className={inputCls}
                      placeholder="10110"
                      maxLength={5}
                    />
                  </Field>
                  <Field htmlFor="cust_field_49" label="โทรศัพท์">
                    <input id="cust_field_49"
                      type="text"
                      value={formData.phone}
                      onChange={(e) => set({ phone: e.target.value })}
                      className={inputCls}
                      placeholder="081-234-5678"
                      maxLength={10}
                    />
                  </Field>
                  <Field label="Fax">
                    <input
                      type="text"
                      value={formData.fax}
                      onChange={(e) => set({ fax: e.target.value })}
                      className={inputCls}
                      placeholder="Fax"
                    />
                  </Field>
                  <Field label="หมายเหตุ">
                    <textarea
                      value={formData.address_remark}
                      onChange={(e) => set({ address_remark: e.target.value })}
                      className={`${inputCls} resize-none h-20`}
                      placeholder="หมายเหตุเพิ่มเติมเกี่ยวกับที่อยู่ เช่น จุดสังเกต หรือข้อมูลสำคัญอื่น ๆ"
                    />

                  </Field>

                </div>

              </CollapsibleSection>
    </>
  );
};
