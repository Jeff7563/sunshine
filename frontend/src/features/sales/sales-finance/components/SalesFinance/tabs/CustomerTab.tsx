import DatePicker from "@/components/forms/DatePicker";
import { FormField as Field, InputField, LookupField } from '@/components/forms';
import { Button, FormSection } from '@/components';
import { TbFolder } from 'react-icons/tb';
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
              <label className="block mb-2 pl-3 pt-1 text-sm text-gray-600">เลขที่ใบเสนอราคา</label>
              <div className="mt-2 w-full">
                <LookupField label="" value={formData.quotationNo ?? ''} placeholder="เลือกใบเสนอราคา" onClick={() => setModalOpen('quotationModalOpen', true)} />
              </div>
            </div>
          </div>
        </FormSection>

        {/* กลุ่ม 2: ข้อมูลลูกค้า */}
        <FormSection title="ข้อมูลลูกค้า" cols={1} showDivider={false} className="pt-4">
          <div className="space-y-4 pt-2">
            <div>
              <label className="block mb-2 pl-3 pt-1 text-sm text-gray-600">ชื่อ-สกุล</label>
              <div className="grid grid-cols-1 lg:grid-cols-[120px_1fr_1fr_auto] gap-3">
                <LookupField label="" value={formData.prefix ?? ''} placeholder="คำนำหน้า" onClick={() => setModalOpen('prefixModalOpen', true)} />
                <InputField hideLabel className="h-9 text-sm" type="text" placeholder="ชื่อจริง" value={formData.firstName ?? ''} onChange={(e) => setField('firstName', e.target.value)} />
                <InputField hideLabel className="h-9 text-sm" type="text" placeholder="นามสกุล" value={formData.lastName ?? ''} onChange={(e) => setField('lastName', e.target.value)} />
                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                  <Button size="sm" variant="outline" className="h-9 px-3" onClick={() => setModalOpen('customerModalOpen', true)}>รหัสลูกค้า</Button>
                  <Button size="sm" className="h-9 px-3 bg-orange-500 text-white hover:bg-orange-600" onClick={() => setModalOpen('customerDetailModalOpen', true)}>รายละเอียด</Button>
                </div>
              </div>
            </div>
          </div>
        </FormSection>

        {/* กลุ่ม 3: ข้อมูลรถ */}
        <FormSection title="ข้อมูลรถ" cols={2} showDivider={false} className="pt-4">
          <Field label="เลขตัวถัง">
            <div className="mt-2">
              <LookupField label="" value={formData.chassisNo ?? ''} placeholder="เลือกเลขตัวถัง" onClick={() => setModalOpen('chassisModalOpen', true)} />
            </div>
          </Field>
          <Field label="ทะเบียน">
            <div className="flex items-center gap-2 pt-1">
              <div className="flex-1 min-w-0">
                <InputField hideLabel className="h-9 text-sm w-full" type="text" value={formData.licensePlate ?? ''} onChange={(e) => setField('licensePlate', e.target.value)} placeholder="ทะเบียนรถ" />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setModalOpen('licensePlateModalOpen', true)}
                  className="w-10 h-9 flex items-center justify-center rounded-md bg-orange-500 text-white hover:bg-orange-600"
                >
                  <TbFolder className="w-4 h-4" />
                </button>
                <Button type="button" size="sm" variant="outline" className="h-9 px-3" onClick={() => setModalOpen('licenseDetailModalOpen', true)}>
                  รายละเอียด
                </Button>
              </div>
            </div>
          </Field>
          <Field label="รหัสสินค้า">
            <InputField hideLabel value={formData.productCode ?? ''} onChange={(e) => setField('productCode', e.target.value)} />
          </Field>
          <Field label="รหัสคลังสินค้า">
            <div className="mt-2">
              <LookupField label="" value={(formData as any).warehouse_code ?? ''} placeholder="เลือกคลังสินค้า" onClick={() => { }} />
            </div>
          </Field>
        </FormSection>

        {/* กลุ่ม 4: ตัวเลือกการขาย */}
        <FormSection title="ตัวเลือกการขาย" cols={1} showDivider={false} className="pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-end">
            <Field label="อัตรา VAT (%)">
              <InputField hideLabel type="text" value={formData.vatRate ?? 7} onChange={(e) => setField('vatRate', Number(String(e.target.value).replace(/[^0-9.]/g, '')))} />
            </Field>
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
          </div>
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <Field label="วิธีการชำระเงิน">
                <LookupField label="" value={formData.paymentMethod ?? ''} placeholder="เลือกวิธีการชำระเงิน" onClick={() => setModalOpen('paymentMethodModalOpen', true)} />
              </Field>
            </div>
            <div className="w-20">
              <Field label="ที่อยู่พิมพ์">
                <InputField hideLabel type="text" className={`${inputCls} text-center`} value={formData.printAddress ?? '1'} maxLength={1} onChange={(e) => setField('printAddress', e.target.value)} />
              </Field>
            </div>
          </div>
        </FormSection>
      </div>
    </>
  );
};
