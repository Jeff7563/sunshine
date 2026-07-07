import { thaiIdCardApi } from '@/regionAPI/th/thai_id_reader/thaiIdCardApi';

import { InputField, LookupField } from '@/components/forms';
import { FormSection, FormField as Field } from '@/components/forms/FormLayout';
import { Button } from '@/components';
import { TbIdBadge } from 'react-icons/tb';
import { UnitInput } from '../../../../components/SalesUI';
import { Alert } from '@/utils/alerts/sweetalert';

const readCardHandler = async (setField: any) => {
  Alert.loading("กำลังอ่านบัตรประชาชนผู้ค้ำ", "กรุณาเสียบบัตรค้างไว้จนกว่าระบบจะอ่านเสร็จ");
  try {
    const card = await thaiIdCardApi.readCard();
    setField("guarantorIdCard", card.idCard || '');
    setField("guarantorPrefix", card.prefix || '');
    setField("guarantorFirstName", card.firstName || '');
    setField("guarantorLastName", card.lastName || '');
    setField("guarantorAddress", card.address || '');
    Alert.close();
    await Alert.success("อ่านบัตรผู้ค้ำสำเร็จ", "ระบบดึงข้อมูลจากบัตรมาใส่ในฟอร์มแล้ว");
  } catch (err: any) {
    Alert.close();
    await Alert.error("อ่านบัตรผู้ค้ำไม่สำเร็จ", err?.message || "เกิดข้อผิดพลาด");
  }
};

export const GuarantorTab = ({ formState, setModalOpen, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <fieldset disabled={readOnly} className={`animate-in slide-in-from-bottom-4 duration-500 space-y-6 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}>
      <div className="max-w-5xl space-y-6">
      {/* Section 1: ข้อมูลส่วนบุคคล */}
        <FormSection title="1. ข้อมูลส่วนบุคคล (ตามบัตรประชาชน)" showDivider={false} cols={4}>
          <Field label="เลขบัตรประชาชน" colSpan={2}>
            <div className="flex gap-2 items-center">
              <InputField
                hideLabel
                value={formData.guarantorIdCard || ''}
                onChange={(e) => setField('guarantorIdCard', e.target.value)}
                className="flex-1"
              />
              {!readOnly && (
                <Button
                  variant="primary"
                  size="sm"
                  icon={TbIdBadge}
                  onClick={() => readCardHandler(setField)}
                  className="shrink-0"
                >
                  อ่านจากบัตร
                </Button>
              )}
            </div>
          </Field>
          <div className="col-span-2 hidden lg:block"></div>
          <Field label="คำนำหน้า" colSpan={1}>
            <LookupField label="" value={formData.guarantorPrefix} placeholder="เลือก" onClick={() => setModalOpen?.('guarantorPrefix', true)} />
          </Field>
          <Field label="ชื่อ" colSpan={1}>
            <InputField hideLabel value={formData.guarantorFirstName || ''} onChange={(e) => setField('guarantorFirstName', e.target.value)} />
          </Field>
          <Field label="นามสกุล" colSpan={2}>
            <InputField hideLabel value={formData.guarantorLastName || ''} onChange={(e) => setField('guarantorLastName', e.target.value)} />
          </Field>

          <Field label="ที่อยู่ตามบัตร" colSpan={4}>
            <InputField hideLabel value={formData.guarantorAddress || ''} onChange={(e) => setField('guarantorAddress', e.target.value)} />
          </Field>

          <Field label="เบอร์โทร 1 (หลัก)" colSpan={2}>
            <InputField hideLabel value={formData.guarantorTel1 || ''} onChange={(e) => setField('guarantorTel1', e.target.value)} />
          </Field>
          <Field label="เบอร์โทร 2 (สำรอง)" colSpan={1}>
            <InputField hideLabel value={formData.guarantorTel2 || ''} onChange={(e) => setField('guarantorTel2', e.target.value)} />
          </Field>
          <Field label="เบอร์โทร 3 (สำรอง)" colSpan={1}>
            <InputField hideLabel value={formData.guarantorTel3 || ''} onChange={(e) => setField('guarantorTel3', e.target.value)} />
          </Field>
        </FormSection>

        {/* Section 2: สถานภาพ */}
        <FormSection title="2. สถานภาพคู่สมรส และความสัมพันธ์" cols={4}>
          <Field label="สถานภาพ" colSpan={2}>
            <LookupField label="" value={formData.guarantorMaritalStatus} placeholder="เลือกสถานภาพ" onClick={() => setModalOpen?.('guarantorMaritalStatus', true)} />
          </Field>
          <Field label="ความสัมพันธ์กับผู้ซื้อ" colSpan={2}>
            <LookupField label="" value={formData.guarantorRelation} placeholder="เลือกความสัมพันธ์" onClick={() => setModalOpen?.('guarantorRelation', true)} />
          </Field>
          
          <Field label="ชื่อ-สกุล (คู่สมรส)" colSpan={2}>
            <InputField hideLabel value={formData.guarantorSpouseName || ''} onChange={(e) => setField('guarantorSpouseName', e.target.value)} disabled={!formData.guarantorMaritalStatus?.includes('สมรส')} />
          </Field>
          <Field label="เลขที่บัตร (คู่สมรส)" colSpan={1}>
            <InputField hideLabel value={formData.guarantorSpouseIdCard || ''} onChange={(e) => setField('guarantorSpouseIdCard', e.target.value)} disabled={!formData.guarantorMaritalStatus?.includes('สมรส')} />
          </Field>
          <Field label="เบอร์โทร (คู่สมรส)" colSpan={1}>
            <InputField hideLabel value={formData.guarantorSpouseTel || ''} onChange={(e) => setField('guarantorSpouseTel', e.target.value)} disabled={!formData.guarantorMaritalStatus?.includes('สมรส')} />
          </Field>
        </FormSection>

        {/* Section 3: ที่อยู่อาศัย */}
        <FormSection title="3. ที่อยู่อาศัยปัจจุบันและการจัดส่งเอกสาร" cols={3}>
          <Field label="ที่อยู่ปัจจุบัน" colSpan={3}>
            <textarea className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-normal text-gray-800 focus:outline-none focus:ring-1 focus:ring-primary-500 min-h-[52px] bg-white" value={formData.guarantorCurrentAddress || ''} onChange={(e) => setField('guarantorCurrentAddress', e.target.value)} />
          </Field>
          <Field label="ลักษณะที่อยู่อาศัย">
            <LookupField label="" value={formData.guarantorHousingType} placeholder="เลือกลักษณะที่อยู่" onClick={() => setModalOpen?.('guarantorHousingType', true)} />
          </Field>
          <Field label="พิกัด GPS">
            <InputField hideLabel value={formData.guarantorGps || ''} onChange={(e) => setField('guarantorGps', e.target.value)} placeholder="เช่น 13.756, 100.501" />
          </Field>
          <Field label="สถานที่สำคัญ">
            <InputField hideLabel value={formData.guarantorLandmark || ''} onChange={(e) => setField('guarantorLandmark', e.target.value)} placeholder="จุดสังเกตใกล้เคียง" />
          </Field>
          <Field label="ที่อยู่จัดส่งเอกสาร" colSpan={3}>
            <textarea className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-normal text-gray-800 focus:outline-none focus:ring-1 focus:ring-primary-500 min-h-[52px] bg-white" value={formData.guarantorMailingAddress || ''} onChange={(e) => setField('guarantorMailingAddress', e.target.value)} placeholder="ระบุที่อยู่จัดส่งเอกสาร (หากเหมือนที่อยู่ปัจจุบันเว้นว่างไว้ได้)" />
          </Field>
        </FormSection>

        {/* Section 4: อาชีพหลัก */}
        <FormSection title="4. ข้อมูลอาชีพหลัก" cols={4}>
          <Field label="ชื่ออาชีพ">
            <LookupField label="" value={formData.guarantorOccName} placeholder="เลือกอาชีพ" onClick={() => setModalOpen?.('guarantorOccName', true)} />
          </Field>
          <Field label="ประเภทรายได้">
            <select className="w-full rounded-xl border border-gray-200 px-4 py-2 text-xs font-normal text-gray-800 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.guarantorIncomeType || ''} onChange={(e) => setField('guarantorIncomeType', e.target.value)}>
              <option value="">เลือกประเภทรายได้...</option>
              <option value="salary">เงินเดือนประจำ</option>
              <option value="daily">รายวัน</option>
              <option value="freelance">รับจ้างอิสระ/ฟรีแลนซ์</option>
              <option value="business">ธุรกิจส่วนตัว</option>
            </select>
          </Field>
          <Field label="อายุงาน">
            <div className="flex gap-2">
              <UnitInput type="text" className="w-1/2" value={formData.guarantorWorkYears || ''} onChange={(e) => setField('guarantorWorkYears', e.target.value)} unit="ปี" />
              <UnitInput type="text" className="w-1/2" value={formData.guarantorWorkMonths || ''} onChange={(e) => setField('guarantorWorkMonths', e.target.value)} unit="เดือน" />
            </div>
          </Field>
          <Field label="รายได้ (บาท/เดือน)">
            <UnitInput type="text" value={formData.guarantorIncome || ''} onChange={(e) => setField('guarantorIncome', e.target.value)} unit="บาท" />
          </Field>
          <Field label="สถานที่ทำงาน" colSpan={4}>
            <InputField hideLabel value={formData.guarantorWorkplace || ''} onChange={(e) => setField('guarantorWorkplace', e.target.value)} />
          </Field>
        </FormSection>

        {/* Section 5: อาชีพเสริม */}
        <FormSection title="5. ข้อมูลอาชีพเสริม (ถ้ามี)" cols={4}>
          <Field label="ชื่ออาชีพ">
            <InputField hideLabel value={formData.guarantorSecondOccName || ''} onChange={(e) => setField('guarantorSecondOccName', e.target.value)} placeholder="ระบุอาชีพเสริม" />
          </Field>
          <Field label="ประเภทรายได้">
            <select className="w-full rounded-xl border border-gray-200 px-4 py-2 text-xs font-normal text-gray-800 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.guarantorSecondIncomeType || ''} onChange={(e) => setField('guarantorSecondIncomeType', e.target.value)}>
              <option value="">เลือกประเภทรายได้...</option>
              <option value="salary">เงินเดือนประจำ</option>
              <option value="daily">รายวัน</option>
              <option value="freelance">รับจ้างอิสระ/ฟรีแลนซ์</option>
              <option value="business">ธุรกิจส่วนตัว</option>
            </select>
          </Field>
          <Field label="อายุงาน">
            <div className="flex gap-2">
              <UnitInput type="text" className="w-1/2" value={formData.guarantorSecondWorkYears || ''} onChange={(e) => setField('guarantorSecondWorkYears', e.target.value)} unit="ปี" />
              <UnitInput type="text" className="w-1/2" value={formData.guarantorSecondWorkMonths || ''} onChange={(e) => setField('guarantorSecondWorkMonths', e.target.value)} unit="เดือน" />
            </div>
          </Field>
          <Field label="รายได้ (บาท/เดือน)">
            <UnitInput type="text" value={formData.guarantorSecondIncome || ''} onChange={(e) => setField('guarantorSecondIncome', e.target.value)} unit="บาท" />
          </Field>
          <Field label="สถานที่ทำงาน" colSpan={4}>
            <InputField hideLabel value={formData.guarantorSecondWorkplace || ''} onChange={(e) => setField('guarantorSecondWorkplace', e.target.value)} />
          </Field>
        </FormSection>

        {/* Section 6: หลักทรัพย์และรายได้อื่นๆ */}
        <FormSection title="6. หลักทรัพย์และรายได้อื่นๆ" cols={3}>
          <Field label="หลักทรัพย์ (ที่ดิน)">
            <select className="w-full rounded-xl border border-gray-200 px-4 py-2 text-xs font-normal text-gray-800 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.guarantorLandType || ''} onChange={(e) => setField('guarantorLandType', e.target.value)}>
              <option value="">เลือก...</option>
              <option value="own">ของตัวเอง</option>
              <option value="rent">เช่าที่ดิน</option>
            </select>
          </Field>
          <Field label="จำนวน (ไร่)">
            <UnitInput type="text" value={formData.guarantorLandArea || ''} onChange={(e) => setField('guarantorLandArea', e.target.value)} unit="ไร่" />
          </Field>
          <Field label="สมุดเกษตรกร">
            <select className="w-full rounded-xl border border-gray-200 px-4 py-2 text-xs font-normal text-gray-800 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[42px]" value={formData.guarantorFarmerBook || ''} onChange={(e) => setField('guarantorFarmerBook', e.target.value)}>
              <option value="">เลือก...</option>
              <option value="yes">มี</option>
              <option value="no">ไม่มี</option>
            </select>
          </Field>
          <Field label="รายได้อื่นๆ" colSpan={3}>
            <InputField hideLabel value={formData.guarantorOtherIncomeText || ''} onChange={(e) => setField('guarantorOtherIncomeText', e.target.value)} placeholder="ระบุรายละเอียดรายได้อื่นๆ" />
          </Field>
        </FormSection>

        {/* Section 7: สรุปยอด */}
        <FormSection title="7. สรุปรายได้และรายจ่าย" cols={2}>
          <Field label="รวมรายได้ (บาท/เดือน)">
            <UnitInput type="text" className="!bg-primary-50 !text-primary-700 !font-bold" value={formData.guarantorTotalIncome || ''} onChange={(e) => setField('guarantorTotalIncome', e.target.value)} unit="บาท" />
          </Field>
          <Field label="รวมรายจ่าย (บาท/เดือน)">
            <UnitInput type="text" className="!bg-rose-50 !text-rose-700 !font-bold" value={formData.guarantorTotalExpense || ''} onChange={(e) => setField('guarantorTotalExpense', e.target.value)} unit="บาท" />
          </Field>
        </FormSection>
      </div>
    </fieldset>
  );
};
