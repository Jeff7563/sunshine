import DatePicker from "@/components/forms/DatePicker";
import { FormField as Field, InputField, LookupField } from '@/components/forms';
import { TbUser, TbCar } from 'react-icons/tb';
import { inputCls } from '../../../../components/SalesUI';

export const CustomerTab = ({ formData, setField, setModalOpen, branches }: any) => {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Col 1: ข้อมูลเอกสาร */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ข้อมูลเอกสาร</h4>

        <Field label="ทำสัญญาขายที่สาขา">
          <LookupField
            label=""
            value={branches?.find((b: any) => b.branch_id === formData.branch_id)?.branch_name ?? ''}
            placeholder="เลือกสาขา"
            onClick={() => setModalOpen('branchModalOpen', true)}
          />
        </Field>
        <Field label="วันทำสัญญา" required>
          <DatePicker value={formData.contractDate ?? ''} onChange={(val) => setField('contractDate', val)} />
        </Field>
        <Field label="เลขที่ใบจอง">
          <LookupField label="" value={formData.bookingNo ?? ''} placeholder="เลือกใบจอง" onClick={() => setModalOpen('bookingModalOpen', true)} />
        </Field>
        <Field label="เลขที่สัญญา">
          <InputField hideLabel value={formData.saleDocumentNo ?? ''} onChange={(e) => setField('saleDocumentNo', e.target.value)} />
        </Field>
        <Field label="เลขที่ใบอนุมัติ">
          <InputField hideLabel value={formData.creditApprovalNo ?? ''} onChange={(e) => setField('creditApprovalNo', e.target.value)} />
        </Field>
        <Field label="รหัสลูกค้า">
          <LookupField label="" value={formData.customerId ?? ''} placeholder="เลือกรหัสลูกค้า" onClick={() => setModalOpen('customerModalOpen', true)} />
        </Field>
      </div>

      {/* Col 2: ข้อมูลลูกค้า */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ข้อมูลลูกค้า</h4>

        <Field
          label="คำนำหน้า"
          labelRight={
            <button
              type="button"
              onClick={() => setModalOpen('customerDetailModalOpen', true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-indigo-200 bg-indigo-50 text-indigo-600 text-[10px] font-semibold hover:bg-indigo-100 transition-colors"
            >
              <TbUser className="w-3 h-3" />
              รายละเอียดลูกค้า
            </button>
          }
        >
          <LookupField label="" value={formData.prefix ?? ''} placeholder="คำนำหน้า" onClick={() => setModalOpen('prefixModalOpen', true)} />
        </Field>
        <Field label="ชื่อจริง" required>
          <InputField hideLabel type="text" placeholder="ชื่อจริง" value={formData.firstName ?? ''} onChange={(e) => setField('firstName', e.target.value)} />
        </Field>
        <Field label="นามสกุล" required>
          <InputField hideLabel type="text" placeholder="นามสกุล" value={formData.lastName ?? ''} onChange={(e) => setField('lastName', e.target.value)} />
        </Field>
      </div>

      {/* Col 3: ตัวเลือกการขาย + ข้อมูลรถ */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ตัวเลือกการขาย</h4>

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

        <h4 className="text-sm font-bold text-gray-700 border-b pb-2 pt-2">ข้อมูลรถ</h4>

        <Field label="เลขตัวถัง">
          <LookupField label="" value={formData.chassisNo ?? ''} placeholder="เลือกเลขตัวถัง" onClick={() => setModalOpen('chassisModalOpen', true)} />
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
          <LookupField
            label=""
            value={formData.licensePlate ?? ''}
            onChange={(e: any) => setField('licensePlate', e.target.value)}
            placeholder="ทะเบียนรถ"
            readOnly={false}
            onClick={() => setModalOpen('licensePlateModalOpen', true)}
          />
        </Field>
        <Field label="รหัสคลังสินค้า">
          <LookupField label="" value={(formData as any).warehouse_code ?? ''} placeholder="เลือกคลังสินค้า" onClick={() => { }} />
        </Field>
      </div>
    </div>
  );
};
