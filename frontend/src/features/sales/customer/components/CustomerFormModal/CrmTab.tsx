import DatePicker from "@/components/forms/DatePicker";
import React from 'react';
import { TbAddressBook, TbCalendar, TbShoppingCart } from 'react-icons/tb';
import type { CustomerFormData } from '../../type';
import { LookupField } from '../../../../stock/components';
import { FormField as Field } from '@/components';
import { CollapsibleSection, inputCls } from '../../../components/SalesUI';


interface CrmTabProps {
  formData: CustomerFormData;
  set: (patch: Partial<CustomerFormData>) => void;
  imageInputRef?: React.RefObject<HTMLInputElement>;
  handleImageUpload?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  modals: any;
  setModal: (key: string, val: boolean) => void;
}


export const CrmTab = ({ formData, set, imageInputRef, handleImageUpload, modals, setModal }: CrmTabProps) => {
  return (
    <>
            
              <>
                <CollapsibleSection
                  title="ข้อมูลส่วนตัว"
                  subtitle="เพศ สถานะภาพสมรส และข้อมูลทั่วไปอื่นๆ"
                  icon={<TbAddressBook className="w-4 h-4" />}
                  defaultOpen
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                    <Field label="เพศ">
                      <select id="cust_field_51"
                        value={formData.gender}
                        onChange={(e) => set({ gender: e.target.value })}
                        className={inputCls}
                      >
                        <option value="">เลือกเพศ</option>
                        <option value="male">ชาย</option>
                        <option value="female">หญิง</option>
                      </select>
                    </Field>

                    <Field htmlFor="cust_field_52" label="สถานะภาพสมรส">
                      <LookupField id="cust_field_52"
                        label=""
                        value={formData.marital_status}
                        placeholder="เลือกสถานะภาพสมรส"
                        onClick={() => setModal('maritalStatus', true)}
                      />
                    </Field>

                    <Field label="ระดับการศึกษา">
                      <select
                        value={formData.education_level}
                        onChange={(e) => set({ education_level: e.target.value })}
                        className={inputCls}
                      >
                        <option value="">เลือกระดับการศึกษา</option>
                        <option value="ประถมศึกษา">ประถมศึกษา</option>
                        <option value="มัธยมศึกษา">มัธยมศึกษา</option>
                        <option value="ปวช.">ปวช.</option>
                        <option value="ปวส.">ปวส.</option>
                        <option value="ปริญญาตรี">ปริญญาตรี</option>
                        <option value="ปริญญาโท">ปริญญาโท</option>
                        <option value="ปริญญาเอก">ปริญญาเอก</option>
                      </select>
                    </Field>

                    <Field htmlFor="cust_field_54" label="จำนวนบุตร">
                      <DatePicker id="cust_field_54"
                        type="text"
                        value={formData.number_of_children || 0}
                        onChange={(val) => set({ number_of_children: Number(String(val).replace(/[^0-9.]/g, '')) || 0 })}
                        
                        placeholder="0"
                        min={0}
                      />
                    </Field>

                    <Field htmlFor="cust_field_55" label="อีเมล์1">
                      <input id="cust_field_55"
                        type="email"
                        value={formData.email1 || ''}
                        onChange={(e) => set({ email1: e.target.value })}
                        
                        placeholder="example@email.com"
                      />
                    </Field>

                    <Field label="อีเมล์2">
                      <input
                        type="email"
                        value={formData.email2 || ''}
                        onChange={(e) => set({ email2: e.target.value })}
                        
                        placeholder="example@email.com"
                      />
                    </Field>

                    <Field htmlFor="cust_field_57" label="เลขที่ใบขับขี่">
                      <input id="cust_field_57"
                        type="text"
                        value={formData.driving_license_number}
                        onChange={(e) => set({ driving_license_number: e.target.value })}
                        
                        placeholder="เลขที่ใบขับขี่"
                      />
                    </Field>

                    <Field label="รายได้/ครอบครัว">
                      <input
                        type="text"
                        value={formData.family_income ? formData.family_income.toString() : ''}
                        onChange={(e) => set({ family_income: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })}
                        
                        placeholder="รายได้ต่อครอบครัว"
                      /><span >บาท</span>
                    </Field>

                    <Field label="รหัสที่อยู่อาศัย">
                      <LookupField
                        label=""
                        value={formData.residence_code}
                        placeholder="เลือกที่อยู่อาศัย"
                        onClick={() => setModal('residence', true)}
                      />
                    </Field>

                    <Field label="ชื่อที่อยู่อาศัย">
                      <input
                        type="text"
                        value={formData.residence_name}
                        onChange={(e) => set({ residence_name: e.target.value })}
                        
                        placeholder="ชื่อที่อยู่อาศัย"
                      />
                    </Field>

                    <Field label="ชื่อสถานที่ทำงาน">
                      <input
                        type="text"
                        value={formData.workplace}
                        onChange={(e) => set({ workplace: e.target.value })}
                        
                        placeholder="ชื่อสถานที่ทำงาน"
                      />
                    </Field>
                    <Field label="ตำแหน่งงาน">
                      <input
                        type="text"
                        value={formData.job_position}
                        onChange={(e) => set({ job_position: e.target.value })}
                        
                        placeholder="ตำแหน่งงาน"
                      />
                    </Field>
                  </div>
                </CollapsibleSection>

                <CollapsibleSection
                  title="วันเดือนปีเกิดครอบครัว"
                  subtitle="วันเกิดของสมาชิกในครอบครัว เช่น คู่สมรส และบุตร"
                  icon={<TbCalendar  />}
                  defaultOpen={false}
                >
                  <div >
                    <Field label="วันเกิดคู่สมรส">
                      <input
                        
                        value={formData.spouse_birth_date}
                        onChange={(e) => set({ spouse_birth_date: e.target.value })}
                        
                        placeholder="วันเกิดคู่สมรส"
                      />
                    </Field>
                    <Field htmlFor="cust_field_64" label="วันเกิดบุตรคนที่ 1">
                      <DatePicker id="cust_field_64"
                        
                        value={formData.child1_birth_date}
                        onChange={(val) => set({ child1_birth_date: val })}
                        
                        placeholder="วันเกิดบุตรคนที่ 1"
                      />
                    </Field>
                    <Field label="วันเกิดบุตรคนที่ 2">
                      <DatePicker
                        
                        value={formData.child2_birth_date}
                        onChange={(val) => set({ child2_birth_date: val })}
                        
                        placeholder="วันเกิดบุตรคนที่ 2"
                      />
                    </Field>
                    <Field label="วันเกิดบุตรคนที่ 3">
                      <DatePicker
                        
                        value={formData.child3_birth_date}
                        onChange={(val) => set({ child3_birth_date: val })}
                        
                        placeholder="วันเกิดบุตรคนที่ 3"
                      />
                    </Field>
                    <Field label="วันเกิดบุตรคนที่ 4">
                      <DatePicker
                        
                        value={formData.child4_birth_date}
                        onChange={(val) => set({ child4_birth_date: val })}
                        
                        placeholder="วันเกิดบุตรคนที่ 4"
                      />
                    </Field>
                  </div>
                </CollapsibleSection>

                <CollapsibleSection
                  title="รายลเอียดคู่สมรส"
                  subtitle="ข้อมูลเกี่ยวกับคู่สมรส"
                  icon={<TbCalendar className="w-4 h-4" />}
                  defaultOpen={false}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
                    <Field label="คำนำหน้า">
                      <LookupField
                        label=""
                        value={formData.spouse_prefix}
                        placeholder="เลือกคำนำหน้าคู่สมรส"
                        onClick={() => setModal('spousePrefix', true)}
                      />
                    </Field>
                    <Field label="ชื่อคู่สมรส">
                      <DatePicker
                        type="text"
                        value={formData.spouse_name}
                        onChange={(val) => set({ spouse_name: val })}
                        
                        placeholder="ชื่อคู่สมรส"
                      />
                    </Field>
                    <Field label="นามสกุลคู่สมรส">
                      <input
                        type="text"
                        value={formData.spouse_last_name}
                        onChange={(e) => set({ spouse_last_name: e.target.value })}
                        
                        placeholder="นามสกุลคู่สมรส"
                      />
                    </Field>
                    <Field label="เลขที่บัตรประชาชน">
                      <input
                        type="text"
                        value={formData.spouse_id_card}
                        onChange={(e) => set({ spouse_id_card: e.target.value.replace(/\D/g, '').slice(0, 13) })}
                        
                        placeholder="X-XXXX-XXXXX-XX-X"
                        maxLength={13}
                      />
                    </Field>
                  </div>
                </CollapsibleSection>

                <CollapsibleSection
                  title="ข้อมูลที่คาดว่าจะซื้อ"
                  subtitle="ข้อมูลเกี่ยวกับสินค้าที่ลูกค้าคาดว่าจะซื้อ เช่น ประเภทสินค้า หรือช่วงราคาที่สนใจ"
                  icon={<TbShoppingCart  />}
                  defaultOpen={false}
                >
                  <div >
                    <Field label="ยี่ห้อรถ">
                      <LookupField
                        label=""
                        value={formData.interested_car_brand}
                        placeholder="เลือกยี่ห้อรถที่สนใจ"
                        onClick={() => setModal('interestedCarBrand', true)}
                      />
                    </Field>
                    <Field label="รุ่นรถ">
                      <LookupField
                        label=""
                        value={formData.interested_car_model}
                        placeholder="เลือกรุ่นรถที่สนใจ"
                        onClick={() => setModal('interestedCarModel', true)}
                      />
                    </Field>
                    <Field label="แบบรถ">
                      <LookupField
                        label=""
                        value={formData.interested_car_variant}
                        placeholder="เลือกแบบรถที่สนใจ"
                        onClick={() => setModal('interestedCarVariant', true)}
                      />
                    </Field>
                    <Field label="สีภายนอก">
                      <LookupField
                        label=""
                        value={formData.interested_car_color}
                        placeholder="เลือกสีภายนอกที่สนใจ"
                        onClick={() => setModal('interestedCarColor', true)}
                      />
                    </Field>
                    <Field label="สีภายใน">
                      <LookupField
                        label=""
                        value={formData.interested_car_interior_color}
                        placeholder="เลือกสีภายในที่สนใจ"
                        onClick={() => setModal('interestedCarInteriorColor', true)}
                      />
                    </Field>
                    <Field label="สีหลังคา">
                      <LookupField
                        label=""
                        value={formData.interested_car_roof_color}
                        placeholder="เลือกสีหลังคาที่สนใจ"
                        onClick={() => setModal('interestedCarRoofColor', true)}
                      />
                    </Field>
                    <Field label="วันที่จอง">
                      <input
                        
                        value={formData.interested_car_booking_date}
                        onChange={(e) => set({ interested_car_booking_date: e.target.value })}
                        
                        placeholder="วันที่คาดว่าจะจอง"
                      />
                    </Field>
                    <Field label="วันที่ซื้อ">
                      <DatePicker
                        
                        value={formData.interested_car_purchase_date}
                        onChange={(val) => set({ interested_car_purchase_date: val })}
                        
                        placeholder="วันที่คาดว่าจะซื้อ"
                      />
                    </Field>
                    <Field label="Accessories">
                      <textarea
                        value={formData.interested_car_accessories}
                        onChange={(e) => set({ interested_car_accessories: e.target.value })}
                        className={`${inputCls} resize-none h-20`}

                      />
                    </Field>
                    <Field label="Remark">
                      <textarea
                        value={formData.interested_car_remark}
                        onChange={(e) => set({ interested_car_remark: e.target.value })}
                        className={`${inputCls} resize-none h-20`}
                      />
                    </Field>
                  </div>
                </CollapsibleSection>
              </>
    </>
  );
};
