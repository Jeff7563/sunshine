import DatePicker from "@/components/forms/DatePicker";
import { FormField as Field, InputField, LookupField } from '@/components/forms';
import { Button, FormSection } from '@/components';
import { TbFolder, TbUser, TbCar } from 'react-icons/tb';
import { inputCls } from '../../../../components/SalesUI';

export const CustomerTab = ({ formData, setField, setModalOpen, branches }: any) => {
  return (
    <>
      <div className="pt-4">
        {/* กลุ่ม 1: ข้อมูลเอกสาร */}
        <FormSection title="ข้อมูลเอกสาร" cols={1} showDivider={false}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div>
              <label className="block mb-2 pl-3 pt-1 text-sm text-gray-600">ทำสัญญาขายที่สาขา</label>
              <div className="mt-2 w-full">
                <LookupField
                  label=""
                  value={branches?.find((b: any) => b.branch_id === formData.branch_id)?.branch_name ?? ''}
                  placeholder="เลือกสาขา"
                  onClick={() => setModalOpen('branchModalOpen', true)}
                />
              </div>
            </div>
            <div>
              <label className="block mb-2 pl-3 pt-1 text-sm text-gray-600">วันทำสัญญา *</label>
              <div className="mt-2">
                <DatePicker value={formData.contractDate ?? ''} onChange={(val) => setField('contractDate', val)} />
              </div>
            </div>
            <div>
              <label className="block mb-2 pl-3 pt-1 text-sm text-gray-600">เลขที่ใบจอง</label>
              <div className="mt-2 w-full">
                <LookupField label="" value={formData.bookingNo ?? ''} placeholder="เลือกใบจอง" onClick={() => setModalOpen('bookingModalOpen', true)} />
              </div>
            </div>
            <div>
              <label className="block mb-2 pl-3 pt-1 text-sm text-gray-600">เลขที่สัญญา</label>
              <InputField hideLabel className="mt-2 h-9 text-sm w-full" value={formData.saleDocumentNo ?? ''} onChange={(e) => setField('saleDocumentNo', e.target.value)} />
            </div>
            <div>
              <label className="block mb-2 pl-3 pt-1 text-sm text-gray-600">เลขที่ใบอนุมัติ</label>
              <InputField hideLabel className="mt-2 h-9 text-sm w-full" value={formData.creditApprovalNo ?? ''} onChange={(e) => setField('creditApprovalNo', e.target.value)} />
            </div>
            <div>
              <label className="block mb-2 pl-3 pt-1 text-sm text-gray-600">รหัสลูกค้า</label>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex-1">
                  <LookupField label="" value={formData.customerId ?? ''} placeholder="เลือกรหัสลูกค้า" onClick={() => setModalOpen('customerModalOpen', true)} />
                </div>
              </div>
            </div>
          </div>
        </FormSection>

        {/* กลุ่ม 2: ข้อมูลลูกค้า */}
        <FormSection title="ข้อมูลลูกค้า" cols={1} showDivider={false} className="pt-4">
          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between items-end mb-2 pl-3 pr-1 pt-1">
                <label className="text-sm text-gray-600">ชื่อ-สกุล</label>
                <button
                  type="button"
                  onClick={() => setModalOpen('customerDetailModalOpen', true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-indigo-200 bg-indigo-50 text-indigo-600 text-[10px] font-semibold hover:bg-indigo-100 transition-colors"
                >
                  <TbUser className="w-3 h-3" />
                  รายละเอียดลูกค้า
                </button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-[180px_1fr_1fr] gap-3">
                <LookupField label="" value={formData.prefix ?? ''} placeholder="คำนำหน้า" onClick={() => setModalOpen('prefixModalOpen', true)} />
                <InputField hideLabel className="h-9 text-sm" type="text" placeholder="ชื่อจริง" value={formData.firstName ?? ''} onChange={(e) => setField('firstName', e.target.value)} />
                <InputField hideLabel className="h-9 text-sm" type="text" placeholder="นามสกุล" value={formData.lastName ?? ''} onChange={(e) => setField('lastName', e.target.value)} />
              </div>
            </div>
          </div>
        </FormSection>

        {/* กลุ่ม 3: ตัวเลือกการขาย */}
        <FormSection title="ตัวเลือกการขาย" cols={1} showDivider={false} className="pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-end">
            <Field label="รูปแบบการป้อนจำนวนเงิน">
              <div className="flex items-center gap-6 h-[42px]">
                {['include', 'exclude'].map((v) => (
                  <label key={v} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                    <input type="radio" name="vatType" value={v} checked={formData.vatType === v} onChange={() => setField('vatType', v as 'include' | 'exclude')} className="accent-gray-800" />
                    {v === 'include' ? 'รวม VAT' : 'แยก VAT'}
                  </label>
                ))}
              </div>
            </Field>
            <Field label="อัตราภาษี (%)">
              <InputField hideLabel type="text" value={formData.vatRate ?? 7} onChange={(e) => setField('vatRate', Number(String(e.target.value).replace(/[^0-9.]/g, '')))} />
            </Field>
            <Field label="ที่อยู่พิมพ์เอกสาร">
              <InputField hideLabel type="text" className={`${inputCls} text-center`} value={formData.printAddress ?? '1'} maxLength={1} onChange={(e) => setField('printAddress', e.target.value)} />
            </Field>
          </div>
        </FormSection>

        {/* กลุ่ม 4: ข้อมูลรถ */}
        <FormSection title="ข้อมูลรถ" cols={1} showDivider={false} className="pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <Field label="เลขตัวถัง">
              <div className="mt-2 flex items-center gap-2">
                <div className="flex-1">
                  <LookupField label="" value={formData.chassisNo ?? ''} placeholder="เลือกเลขตัวถัง" onClick={() => setModalOpen('chassisModalOpen', true)} />
                </div>
              </div>
            </Field>
            <Field 
              label="ทะเบียน"
              labelRight={
                <button
                  type="button"
                  onClick={() => setModalOpen('licenseDetailModalOpen', true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-primary-200 bg-primary-50 text-primary-600 text-[10px] font-semibold hover:bg-primary-100 transition-colors"
                >
                  <TbCar className="w-3 h-3" />
                  รายละเอียดตัวถัง
                </button>
              }
            >
              <div className="mt-2">
                <LookupField 
                  hideLabel 
                  value={formData.licensePlate ?? ''} 
                  onChange={(e: any) => setField('licensePlate', e.target.value)} 
                  placeholder="ทะเบียนรถ" 
                  readOnly={false}
                  onClick={() => setModalOpen('licensePlateModalOpen', true)} 
                />
              </div>
            </Field>
            <Field label="รหัสคลังสินค้า">
              <div className="mt-2">
                <LookupField label="" value={(formData as any).warehouse_code ?? ''} placeholder="เลือกคลังสินค้า" onClick={() => { }} />
              </div>
            </Field>
          </div>
        </FormSection>
      </div>
    </>
  );
};
