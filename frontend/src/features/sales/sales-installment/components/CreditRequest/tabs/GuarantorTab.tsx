import React from 'react';
import { FormField as Field, InputField, LookupField } from '@/components/forms';
import { Button } from '@/components';
import { TbIdBadge } from 'react-icons/tb';
import { UnitInput } from '../../../../components/SalesUI';

export const GuarantorTab = ({ formState, setModalOpen, mocks, readOnly }: any) => {
  const { formData, setField } = formState;

  return (
    <fieldset disabled={readOnly} className={`space-y-8 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      {/* Guarantor ID Info */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-2 mb-4">
          <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
            <TbIdBadge className="text-orange-500" size={18} />
            ข้อมูลผู้ค้ำประกัน (ตามบัตรประชาชน)
          </h3>
          <Button variant="primary" size="sm" icon={TbIdBadge} onClick={async () => {
            const { Alert } = await import('@/utils/sweetalert');
            const thaiIdCardApi = (await import('@/features/sales/customer/services/thaiIdCardApi')).default;
            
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
          }}>
            อ่านบัตรประชาชนผู้ค้ำ
          </Button>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Field label="เลขบัตรประชาชน" className="col-span-12 md:col-span-4">
            <InputField hideLabel value={formData.guarantorIdCard || ''} onChange={(e) => setField('guarantorIdCard', e.target.value)} />
          </Field>
          <Field label="คำนำหน้า" className="col-span-12 md:col-span-2">
            <LookupField label="" value={formData.guarantorPrefix} placeholder="เลือก" onClick={() => setModalOpen?.('guarantorPrefix', true)} />
          </Field>
          <Field label="ชื่อ" className="col-span-12 md:col-span-3">
            <InputField hideLabel value={formData.guarantorFirstName || ''} onChange={(e) => setField('guarantorFirstName', e.target.value)} />
          </Field>
          <Field label="นามสกุล" className="col-span-12 md:col-span-3">
            <InputField hideLabel value={formData.guarantorLastName || ''} onChange={(e) => setField('guarantorLastName', e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Field label="ที่อยู่ตามบัตร" className="col-span-12 md:col-span-12">
            <InputField hideLabel value={formData.guarantorAddress || ''} onChange={(e) => setField('guarantorAddress', e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <Field label="เบอร์โทร 1" className="col-span-12 md:col-span-4">
            <InputField hideLabel value={formData.guarantorTel1 || ''} onChange={(e) => setField('guarantorTel1', e.target.value)} />
          </Field>
          <Field label="สถานภาพ" className="col-span-12 md:col-span-4">
            <LookupField label="" value={formData.guarantorMaritalStatus} placeholder="เลือกสถานภาพ" onClick={() => setModalOpen?.('guarantorMaritalStatus', true)} />
          </Field>
          <Field label="ความสัมพันธ์กับผู้ซื้อ" className="col-span-12 md:col-span-4">
            <LookupField label="" value={formData.guarantorRelation} placeholder="เลือกความสัมพันธ์" onClick={() => setModalOpen?.('guarantorRelation', true)} />
          </Field>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Guarantor Address */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">ที่อยู่ปัจจุบันของผู้ค้ำประกัน</h3>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ที่อยู่ปัจจุบัน" className="col-span-12">
              <textarea className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 min-h-[80px] bg-white" value={formData.guarantorCurrentAddress || ''} onChange={(e) => setField('guarantorCurrentAddress', e.target.value)} />
            </Field>
            <Field label="ลักษณะที่อยู่อาศัย" className="col-span-12">
              <LookupField label="" value={formData.guarantorHousingType} placeholder="เลือกลักษณะที่อยู่อาศัย" onClick={() => setModalOpen?.('guarantorHousingType', true)} />
            </Field>
          </div>
        </div>

        {/* Guarantor Occupation */}
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">อาชีพหลักของผู้ค้ำประกัน</h3>
          <div className="grid grid-cols-12 gap-4">
            <Field label="ชื่ออาชีพ" className="col-span-12 md:col-span-6">
              <LookupField label="" value={formData.guarantorOccName} placeholder="เลือกอาชีพ" onClick={() => setModalOpen?.('guarantorOccName', true)} />
            </Field>
            <Field label="รายได้ต่อเดือน" className="col-span-12 md:col-span-6">
              <UnitInput type="text" value={formData.guarantorIncome || ''} onChange={(e) => setField('guarantorIncome', e.target.value)} unit="บาท" />
            </Field>
            <Field label="สถานที่ทำงาน" className="col-span-12">
              <InputField hideLabel value={formData.guarantorWorkplace || ''} onChange={(e) => setField('guarantorWorkplace', e.target.value)} />
            </Field>
            <Field label="ประเภทที่ดิน" className="col-span-12 md:col-span-6">
              <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 bg-white h-[42px]" value={formData.guarantorLandType || ''} onChange={(e) => setField('guarantorLandType', e.target.value)}>
                <option value="">เลือก...</option>
                <option value="own">ตัวเอง</option>
                <option value="rent">เช่า</option>
              </select>
            </Field>
            <Field label="จำนวน (ไร่)" className="col-span-12 md:col-span-6">
              <UnitInput type="text" value={formData.guarantorLandArea || ''} onChange={(e) => setField('guarantorLandArea', e.target.value)} unit="ไร่" />
            </Field>
          </div>
        </div>
      </div>

    </fieldset>
  );
};
