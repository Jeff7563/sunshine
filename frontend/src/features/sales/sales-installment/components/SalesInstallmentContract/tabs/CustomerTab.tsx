import DatePicker from "@/components/forms/DatePicker";
import { FormField as Field, SectionTitle } from '@/components';
import { inputCls } from '../../../../components/SalesUI';
import { LookupField } from '../../../../../stock/components';
import { TbUser, TbCar } from 'react-icons/tb';

export const CustomerTab = ({
  formData, set, activeBranches, setModal
}: any) => {
  return (
    <>
      <div className="space-y-4 pt-4 border-t border-slate-100 first:border-0 first:pt-0">
        <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
          <TbUser className="text-slate-500" size={20} />
          ข้อมูลลูกค้าและเอกสาร
        </SectionTitle>
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="ทำสัญญาขายที่สาขา*">
              <LookupField
                label=""
                value={activeBranches.find((b: any) => b.branch_id === formData.branch_id)?.branch_name ?? ''}
                placeholder="เลือกสาขา"
                onClick={() => setModal('branch', true)}
              />
            </Field>
            <Field label="วันที่ทำสัญญา*">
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
            <Field label="รหัสลูกค้า">
              <LookupField label="" value={formData.customer_id} placeholder="เลือกลูกค้า" onClick={() => setModal('customer', true)} />
            </Field>
          </div>

          <div className="border-t border-dashed border-gray-200 pt-4">
            <div className="flex justify-between items-end mb-2">
              <span className="text-sm text-gray-600 pl-1">ชื่อ-นามสกุล *</span>
              <button
                type="button"
                onClick={() => setModal('customerDetail', true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-indigo-200 bg-indigo-50 text-indigo-600 text-[10px] font-semibold hover:bg-indigo-100 transition-colors"
              >
                <TbUser className="w-3 h-3" />
                รายละเอียดลูกค้า
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="คำนำหน้า *">
                <LookupField label="" value={formData.prefix} placeholder="เลือกคำนำหน้า" onClick={() => setModal('prefix', true)} />
              </Field>
              <Field label="ชื่อจริง *">
                <input type="text" value={formData.first_name} onChange={(e) => set({ first_name: e.target.value })} className={inputCls} placeholder="ชื่อจริง" />
              </Field>
              <Field label="นามสกุล *">
                <input type="text" value={formData.last_name} onChange={(e) => set({ last_name: e.target.value })} className={inputCls} placeholder="นามสกุล" />
              </Field>
            </div>
          </div>

          <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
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
              <input type="text" value={formData.tax_rate} onChange={(e) => set({ tax_rate: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} min={0} max={100} step={0.5} />
            </Field>
            <Field label="ที่อยู่พิมพ์เอกสาร">
              <LookupField
                label=""
                value={formData.printAddressLabel || formData.printAddress}
                placeholder="เลือกประเภทที่อยู่พิมพ์"
                onClick={() => setModal('printAddress', true)}
              />
            </Field>
          </div>

          <div className="border-t border-dashed border-gray-200 pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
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
      </div>
    </>
  );
};
