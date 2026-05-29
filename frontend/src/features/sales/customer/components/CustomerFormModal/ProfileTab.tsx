import React from 'react';
import { TbUser, TbUserPlus, TbId, TbPhone } from 'react-icons/tb';
import type { CustomerFormData } from '../../type';
import { LookupField } from '../../../../stock/components';
import { FormField as Field } from '@/components';
import { CollapsibleSection, inputCls } from '../../../components/SalesUI';
import { DatePicker } from '@/components/forms';


interface ProfileTabProps {
  formData: CustomerFormData;
  set: (patch: Partial<CustomerFormData>) => void;
  imageInputRef?: React.RefObject<HTMLInputElement>;
  handleImageUpload?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  modals: any;
  setModal: (key: string, val: boolean) => void;
}


export const ProfileTab = ({ formData, set, imageInputRef, handleImageUpload, modals, setModal }: ProfileTabProps) => {
  return (
    <>
            
              <CollapsibleSection
                title="ประวัติลูกค้า"
                subtitle="ข้อมูลส่วนตัว รูปภาพ และข้อมูลติดต่อ"
                icon={<TbUser className="w-4 h-4" />}
                defaultOpen
              >
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Profile Image Upload */}
                  <div className="flex flex-col items-center gap-3 shrink-0">
                    <div // NOSONAR
                      onClick={() => imageInputRef.current?.click()}
                      className="w-28 h-28 rounded-2xl border-2 border-dashed border-gray-300 hover:border-accent-400 bg-gray-50 hover:bg-accent-50/30 transition-all cursor-pointer flex flex-col items-center justify-center overflow-hidden group"
                    >
                      {formData.profile_image ? (
                        <img
                          src={formData.profile_image}
                          alt="profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <>
                          <TbUserPlus className="w-8 h-8 text-gray-300 group-hover:text-accent-400 transition-colors" />
                          <p className="text-[10px] text-gray-400 mt-1 group-hover:text-accent-500">อัปโหลดรูป</p>
                        </>
                      )}
                    </div>
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                    {formData.profile_image && (
                      <button
                        type="button"
                        onClick={() => set({ profile_image: '' })}
                        className="text-xs text-red-400 hover:text-red-600 font-medium"
                      >
                        ลบรูป
                      </button>
                    )}
                    <p className="text-[10px] text-gray-400 text-center leading-relaxed">
                      รูปภาพโปรไฟล์<br />JPG, PNG (สูงสุด 2MB)
                    </p>
                  </div>

                  {/* Form Fields */}
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                    <Field htmlFor="cust_field_1" label="รหัสลูกค้า *">
                      <input id="cust_field_1"
                        type="text"
                        value={formData.customer_code}
                        onChange={(e) => set({ customer_code: e.target.value })}
                        className={inputCls}
                        placeholder="CUST-001"
                      />
                    </Field>
                    <Field htmlFor="cust_field_2" label="กลุ่มลูกค้า *">
                      <input id="cust_field_2"
                        type="text"
                        value={formData.customer_group}
                        onChange={(e) => set({ customer_group: e.target.value })}
                        className={inputCls}
                        placeholder="CUST-001"
                      />
                    </Field>
                    <Field label="เลขอนุมัติเครดิต">
                      <input
                        type="text"
                        value={formData.credit_limit ? formData.credit_limit.toString() : ''}
                        onChange={(e) => set({ credit_limit: Number(e.target.value) })}
                        className={inputCls}
                        placeholder="0"

                      />
                    </Field>
                    <Field label="เกรดลูกค้า">
                      <LookupField
                        label=""
                        value={formData.customer_grade}
                        placeholder="เลือกเกรดลูกค้า"
                        onClick={() => setModal('customerGrade', true)}
                      />
                    </Field>
                    <Field htmlFor="cust_field_5" label="คำนำหน้า *">
                      <LookupField id="cust_field_5"
                        label=""
                        value={formData.prefix}
                        placeholder="เลือกคำนำหน้า"
                        onClick={() => setModal('prefix', true)}
                      />
                    </Field>
                    <Field htmlFor="cust_field_6" label="ชื่อจริง *">
                      <input id="cust_field_6"
                        type="text"
                        value={formData.first_name}
                        onChange={(e) => set({ first_name: e.target.value })}
                        className={inputCls}
                        placeholder="ชื่อจริง"
                      />
                    </Field>
                    <Field htmlFor="cust_field_7" label="นามสกุล *">
                      <input id="cust_field_7"
                        type="text"
                        value={formData.last_name}
                        onChange={(e) => set({ last_name: e.target.value })}
                        className={inputCls}
                        placeholder="นามสกุล"
                      />
                    </Field>
                    <Field label="ประเภทบุคคล">
                      <select
                        value={formData.customer_type}
                        onChange={(e) => set({ customer_type: e.target.value })}
                        className={inputCls}
                      >
                        <option value="">เลือกประเภท</option>
                        <option value="บุคคลธรรมดา">บุคคลธรรมดา</option>
                        <option value="นิติบุคคล">นิติบุคคล</option>
                      </select>

                    </Field>
                    <Field htmlFor="cust_field_9" label="รหัสบัญชีลูกหนี้">
                      <input id="cust_field_9"
                        type="text"
                        value={formData.debtor_code}
                        onChange={(e) => set({ debtor_code: e.target.value })}
                        className={inputCls}
                        placeholder="รหัสบัญชีลูกหนี้"

                      />
                    </Field>
                    <Field htmlFor="cust_field_10" label="เลขบัตรประชาชน *">
                      <div className="relative">
                        <TbId className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input id="cust_field_10"
                          type="text"
                          value={formData.id_card}
                          onChange={(e) => set({ id_card: e.target.value.replace(/\D/g, '').slice(0, 13) })}
                          className={`${inputCls} pl-9`}
                          placeholder="X-XXXX-XXXXX-XX-X"
                          maxLength={13}
                        />
                      </div>
                    </Field>
                    <Field label="ชื่อเล่น">
                      <input
                        type="text"
                        value={formData.nickname}
                        onChange={(e) => set({ nickname: e.target.value })}
                        className={inputCls}
                        placeholder="ชื่อเล่น"
                      />
                    </Field>
                    <Field label="วันเกิด">
                      <input
                        type="date"
                        value={formData.birth_date}
                        onChange={(e) => set({ birth_date: e.target.value })}
                        className={inputCls}
                        placeholder="วันเกิด"
                      />
                    </Field>
                    <Field label="บัตรประจำตัว">
                      <select
                        value={formData.id_card_type}
                        onChange={(e) => set({ id_card_type: e.target.value })}
                        className={inputCls}
                      >
                        <option value="">เลือกประเภทบัตร</option>
                        <option value="บัตรประชาชน">บัตรประชาชน</option>
                        <option value="บัตรข้าราชการหรือรัฐวิสาหกิจ">บัตรข้าราชการ/รัฐวิสาหกิจ</option>
                        <option value="ทะเบียนการค้า">ทะเบียนการค้า</option>
                        <option value="ใบต่างด้าว">ใบต่างด้าว</option>
                        <option value="ใบรับคำขอมีบัตร">ใบรับคำขอมีบัตร</option>
                        <option value="ไม่ระบุ">ไม่ระบุ</option>
                        <option value="อื่น ๆ">อื่น ๆ</option>
                      </select>
                    </Field>

                    <Field label="เลขที่บัตร">
                      <DatePicker
                        type="text"
                        value={formData.id_card_number}
                        onChange={(val) => set({ id_card_number: val })}
                        
                        placeholder="เลขที่บัตร"
                      />
                    </Field>
                    <Field label="ออกโดย">
                      <input
                        type="text"
                        value={formData.id_card_issued_by}
                        onChange={(e) => set({ id_card_issued_by: e.target.value })}
                        className={inputCls}
                        placeholder="ออกโดย"
                      />
                    </Field>
                    <Field label="วันที่ออกบัตร">
                      <input
                        type="date"
                        value={formData.id_card_issued_date}
                        onChange={(e) => set({ id_card_issued_date: e.target.value })}
                        className={inputCls}
                        placeholder="วันที่ออกบัตร"
                      />
                    </Field>
                    <Field label="บัตรหมดอายุ">
                      <DatePicker
                        
                        value={formData.id_card_expiry_date}
                        onChange={(val) => set({ id_card_expiry_date: val })}
                        
                        placeholder="บัตรหมดอายุ"
                      />
                    </Field>
                    <Field label="สัญชาติ">
                      <select
                        value={formData.nationality}
                        onChange={(e) => set({ nationality: e.target.value })}
                        className={inputCls}
                      >
                        <option value="">เลือกสัญชาติ</option>
                        <option value="ไทย">ไทย</option>
                        <option value="จีน">จีน</option>
                        <option value="ลาว">ลาว</option>
                        <option value="เขมร">เขมร</option>
                        <option value="มาเลเซีย">มาเลเซีย</option>
                        <option value="พม่า">พม่า</option>

                      </select>
                    </Field>

                    <Field label="รหัสอาชีพ">
                      <LookupField
                        label=""
                        value={formData.occupation_code}
                        placeholder="เลือกอาชีพ"
                        onClick={() => setModal('occupation', true)}
                      />
                    </Field>
                    <Field htmlFor="cust_field_20" label="ชื่ออาชีพ">
                      <input id="cust_field_20"
                        type="text"
                        value={formData.occupation_name}
                        onChange={(e) => set({ occupation_name: e.target.value })}
                        className={inputCls}
                        placeholder="ชื่ออาชีพ"
                      />
                    </Field>
                    <Field label="อายุ">
                      <input
                        type="text"
                        value={formData.age || ''}
                        onChange={(e) => set({ age: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })}
                        className={inputCls}
                        placeholder="อายุ (ปี)"
                        min={0}
                        max={150}
                      />
                    </Field>
                    <Field label="ที่ทำงาน">
                      <input
                        type="text"
                        value={formData.workplace}
                        onChange={(e) => set({ workplace: e.target.value })}
                        className={inputCls}
                        placeholder="ที่ทำงาน"

                      />
                    </Field>
                    <Field label="วงเงินสินเชื่อ">
                      <input
                        type="text"
                        value={formData.credit_limit ? formData.credit_limit.toString() : ''}
                        onChange={(e) => set({ credit_limit: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })}
                        className={inputCls}
                        placeholder="0"
                      />
                    </Field>
                    <Field label="เลขที่สมาชิก">
                      <input
                        type="text"
                        value={formData.membership_number}
                        onChange={(e) => set({ membership_number: e.target.value })}
                        className={inputCls}
                        placeholder="เลขที่สมาชิก"

                      />
                    </Field>
                    <Field label="เลขที่สมาชิก">
                      <input
                        type="text"
                        value={formData.membership_number}
                        onChange={(e) => set({ membership_number: e.target.value })}
                        className={inputCls}
                        placeholder="เลขที่สมาชิก"

                      />
                    </Field>
                    <Field label="รายได้ต่อเดือน">
                      <input
                        type="text"
                        value={formData.monthly_income ? formData.monthly_income.toString() : ''}
                        onChange={(e) => set({ monthly_income: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })}
                        className={inputCls}
                        placeholder="รายได้ต่อเดือน"
                      />
                    </Field>
                    <Field label="รายได้พิเศษต่อปี">
                      <input
                        type="text"
                        value={formData.special_income ? formData.special_income.toString() : ''}
                        onChange={(e) => set({ special_income: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })}
                        className={inputCls}
                        placeholder="รายได้พิเศษต่อปี"
                      />
                    </Field>

                    <Field label="โทรศัพท์">
                      <div className="relative">
                        <TbPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input id="cust_field_28"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => set({ phone: e.target.value })}
                          className={`${inputCls} pl-9`}
                          placeholder="081-234-5678"
                        />
                      </div>
                    </Field>

                    <Field htmlFor="cust_field_29" label="สถานะลูกค้า">
                      <select id="cust_field_29"
                        value={formData.status}
                        onChange={(e) => set({ status: e.target.value })}
                        className={inputCls}
                      >
                        <option value="customerNew">N : ลูกค้าใหม่</option>
                        <option value="customerOld">O : ลูกค้าเก่า</option>

                      </select>
                    </Field>


                    <Field label="จำนวนวันเครดิต">
                      <input
                        type="text"
                        value={formData.credit_term ? formData.credit_term.toString() : ''}
                        onChange={(e) => set({ credit_term: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })}
                        className={inputCls}
                        placeholder="จำนวนวันเครดิต"
                      /><span className="text-[10px] text-gray-400 mt-1">วัน</span>
                    </Field>

                    <Field htmlFor="cust_field_31" label="ที่สาขา">
                      <input id="cust_field_31"
                        type="text"
                        value={formData.branch_id}
                        onChange={(e) => set({ branch_name: e.target.value })}
                        className={inputCls}
                        placeholder="ที่สาขา"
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

                    <Field label="ผู้ติดต่อ">
                      <input
                        type="text"
                        value={formData.contact_person}
                        onChange={(e) => set({ contact_person: e.target.value })}
                        className={inputCls}
                        placeholder="ผู้ติดต่อ"
                      />
                    </Field>

                    <Field label="คะแนนสูงสุด">
                      <input
                        type="text"
                        value={formData.max_points ? formData.max_points.toString() : ''}
                        onChange={(e) => set({ max_points: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })}
                        className={inputCls}
                        placeholder="คะแนนสูงสุด"
                      />
                    </Field>

                    <Field label="คะแนนที่สามารถอนุมัติ">
                      <input
                        type="text"
                        value={formData.approved_points ? formData.approved_points.toString() : ''}
                        onChange={(e) => set({ approved_points: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })}
                        className={inputCls}
                        placeholder="คะแนนที่สามารถอนุมัติ"
                      />
                    </Field>

                    <Field label="คะแนนที่ได้">
                      <input
                        type="text"
                        value={formData.points_earned ? formData.points_earned.toString() : ''}
                        onChange={(e) => set({ points_earned: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })}
                        className={inputCls}
                        placeholder="คะแนนที่ได้"
                      />
                    </Field>


                    <Field label="หมายเหตุ">
                      <textarea
                        value={formData.remark}
                        onChange={(e) => set({ remark: e.target.value })}
                        className={`${inputCls} resize-none h-20`}
                        placeholder="หมายเหตุเพิ่มเติมเกี่ยวกับลูกค้า เช่น พฤติกรรมการซื้อ หรือข้อมูลสำคัญอื่น ๆ"
                      />
                    </Field>
                  </div>
                </div>
              </CollapsibleSection>
    </>
  );
};
