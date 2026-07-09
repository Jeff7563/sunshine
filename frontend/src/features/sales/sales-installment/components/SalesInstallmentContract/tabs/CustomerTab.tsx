import DatePicker from "@/components/forms/DatePicker";
import { FormField as Field } from '@/components';
import { inputCls } from '../../../../components/SalesUI';
import { LookupField } from '../../../../../stock/components';
import { TbUser, TbCar } from 'react-icons/tb';
import { InputField } from '@/components/forms';

export const CustomerTab = ({
  formData, set, activeBranches, setModal, onNewCustomerClick
}: any) => {
  const hasCustomer = Boolean(formData.customer_id);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Col 1: ข้อมูลเอกสาร */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ข้อมูลเอกสาร</h4>

        <Field label="ทำสัญญาขายที่สาขา" required>
          <LookupField
            label=""
            value={activeBranches.find((b: any) => b.branch_id === formData.branch_id)?.branch_name ?? ''}
            placeholder="เลือกสาขา"
            onClick={() => setModal('branch', true)}
          />
        </Field>
        <Field label="วันที่ทำสัญญา" required>
          <DatePicker value={formData.contract_date} onChange={(val) => set({ contract_date: val })} />
        </Field>
        <Field label="เลขที่ใบจอง">
          <LookupField label="" value={formData.booking_no} placeholder="เลือกเลขที่ใบจอง" onClick={() => setModal('booking', true)} />
        </Field>
        <Field label="เลขที่สัญญา">
          <input type="text" value={formData.contract_no} onChange={(e) => set({ contract_no: e.target.value })} className={inputCls} placeholder="เลขที่สัญญา" />
        </Field>
        <Field label="เลขที่ใบอนุมัติ">
          <LookupField label="" value={formData.credit_approval_no} placeholder="เลือกใบอนุมัติสินเชื่อ" onClick={() => setModal('creditApproval', true)} />
        </Field>
      </div>

      {/* Col 2: ข้อมูลลูกค้า */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ข้อมูลลูกค้า</h4>

        <Field
          label="รหัสลูกค้า"
          labelRight={
            <button
              type="button"
              onClick={onNewCustomerClick || (() => { })}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-green-200 bg-green-50 text-green-600 text-[10px] font-semibold hover:bg-green-100 transition-colors"
            >
              <TbUser className="w-3 h-3" />
              จัดการข้อมูลลูกค้า
            </button>
          }
        >
          <LookupField label="" value={formData.customer_id} placeholder="เลือกลูกค้า" onClick={() => setModal('customer', true)} />
        </Field>

        <div className="flex items-center gap-2">
          <Field label="คำนำหน้า">
            <InputField
              hideLabel
              type="text"
              value={formData.prefix ?? ''}
              disabled
              placeholder={hasCustomer ? '' : 'เลือกรหัสลูกค้าก่อน'}
            />
          </Field>
          <Field label="ชื่อจริง" required>
            <InputField
              hideLabel
              type="text"
              disabled
              placeholder={hasCustomer ? '' : 'เลือกรหัสลูกค้าก่อน'}
              value={hasCustomer ? (formData.first_name ?? '') : ''}
            />
          </Field>
          <Field label="นามสกุล" required>
            <InputField
              hideLabel
              type="text"
              disabled
              placeholder={hasCustomer ? '' : 'เลือกรหัสลูกค้าก่อน'}
              value={hasCustomer ? (formData.last_name ?? '') : ''}
            />
          </Field>
        </div>

        <button
          type="button"
          onClick={() => setModal('customerDetail', true)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-indigo-200 bg-indigo-50 text-indigo-600 text-[10px] font-semibold hover:bg-indigo-100 transition-colors"
        >
          <TbUser className="w-3 h-3" />
          รายละเอียดลูกค้า
        </button>
      </div>

      {/* Col 3: ตัวเลือกการขาย + ข้อมูลรถ */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ตัวเลือกการขาย</h4>

        <Field label="รูปแบบการป้อนจำนวนเงิน">
          <div className="flex items-center gap-6 h-[42px]">
            {(['inclusive', 'exclusive'] as const).map((v) => (
              <label key={v} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input type="radio" name="vatType" value={v} checked={formData.vatType === v} onChange={() => set({ vatType: v })} className="accent-gray-800" />
                {v === 'inclusive' ? 'รวม VAT' : 'แยก VAT'}
              </label>
            ))}
          </div>
        </Field>
        <Field label="อัตราภาษี (%)">
          <input type="text" value={formData.tax_rate} onChange={(e) => set({ tax_rate: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} />
        </Field>
        <Field label="ที่อยู่พิมพ์เอกสาร">
          <LookupField
            label=""
            value={formData.printAddressLabel || formData.printAddress}
            placeholder="เลือกประเภทที่อยู่พิมพ์"
            onClick={() => setModal('printAddress', true)}
          />
        </Field>

        <h4 className="text-sm font-bold text-gray-700 border-b pb-2 pt-2">ข้อมูลรถ</h4>

        <Field label="เลขถัง">
          <LookupField label="" value={formData.chassisNo ?? ''} placeholder="เลือกเลขตัวถัง" onClick={() => setModal('chassis', true)} />
        </Field>
        <Field
          label="ทะเบียน"
          labelRight={
            <button
              type="button"
              onClick={() => setModal('chassisDetail', true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-primary-200 bg-primary-50 text-primary-600 text-[10px] font-semibold hover:bg-primary-100 transition-colors"
            >
              <TbCar className="w-3 h-3" />
              รายละเอียดตัวถัง
            </button>
          }
        >
          <input type="text" value={formData.license_plate} onChange={(e) => set({ license_plate: e.target.value })} className={inputCls} placeholder="ทะเบียนรถ" />
        </Field>
        <Field label="วิธีชำระเงิน">
          <LookupField label="" value={formData.payment_method} placeholder="เลือกวิธีชำระเงิน" onClick={() => set({ payment_method: '' })} />
        </Field>
        <Field label="รหัสคลังสินค้า">
          <input type="text" value={formData.warehouse_code} onChange={(e) => set({ warehouse_code: e.target.value })} className={inputCls} placeholder="รหัสคลังสินค้า" />
        </Field>
      </div>
    </div>
  );
};
