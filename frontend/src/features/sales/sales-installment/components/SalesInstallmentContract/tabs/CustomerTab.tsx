import DatePicker from '@/components/forms/DatePicker';
import { FormField as Field } from '@/components';
import { LookupField } from '../../../../../stock/components';
import { TbUser } from 'react-icons/tb';
import {
  INST_INPUT as inputCls,
  INST_TAB_ROOT,
  INST_SECTION_TITLE,
  INST_GRID,
  INST_DIVIDER_SECTION,
} from '../installmentFormStyles';

const lookupProps = { hideLabel: true, compact: true } as const;

export const CustomerTab = ({ formData, set, activeBranches, setModal }: any) => (
  <div className={INST_TAB_ROOT}>
    <h3 className={INST_SECTION_TITLE}>
      <TbUser className="text-slate-500" size={18} />
      ข้อมูลลูกค้าและเอกสาร
    </h3>

    <div className={INST_GRID}>
      <Field label="ทำสัญญาขายที่สาขา*">
        <LookupField
          {...lookupProps}
          value={activeBranches.find((b: any) => b.branch_id === formData.branch_id)?.branch_name ?? ''}
          placeholder="เลือกสาขา"
          onClick={() => setModal('branch', true)}
        />
      </Field>
      <Field label="วันที่ทำสัญญา*">
        <DatePicker compact value={formData.contract_date} onChange={(val) => set({ contract_date: val })} />
      </Field>
      <Field label="เลขที่ใบจอง">
        <LookupField {...lookupProps} value={formData.booking_no} placeholder="เลือกเลขที่ใบจอง" onClick={() => setModal('booking', true)} />
      </Field>
      <Field label="เลขที่สัญญา">
        <input type="text" value={formData.contract_no} onChange={(e) => set({ contract_no: e.target.value })} className={inputCls} placeholder="เลขที่สัญญา" />
      </Field>
      <Field label="เลขที่ใบอนุมัติ">
        <LookupField {...lookupProps} value={formData.credit_approval_no} placeholder="เลือกใบอนุมัติสินเชื่อ" onClick={() => setModal('creditApproval', true)} />
      </Field>
      <Field label="รหัสลูกค้า">
        <LookupField {...lookupProps} value={formData.customer_id} placeholder="เลือกลูกค้า" onClick={() => setModal('customer', true)} />
      </Field>
    </div>

    <div className={`${INST_DIVIDER_SECTION} ${INST_GRID}`}>
      <Field label="คำนำหน้า *">
        <LookupField {...lookupProps} value={formData.prefix} placeholder="เลือกคำนำหน้า" onClick={() => setModal('prefix', true)} />
      </Field>
      <Field label="ชื่อจริง *">
        <input type="text" value={formData.first_name} onChange={(e) => set({ first_name: e.target.value })} className={inputCls} placeholder="ชื่อจริง" />
      </Field>
      <Field label="นามสกุล *">
        <input type="text" value={formData.last_name} onChange={(e) => set({ last_name: e.target.value })} className={inputCls} placeholder="นามสกุล" />
      </Field>
    </div>

    <div className={`${INST_DIVIDER_SECTION} ${INST_GRID}`}>
      <Field label="รูปแบบการป้อนจำนวนเงิน">
        <div className="flex items-center gap-4 h-[38px]">
          {[
            { v: 'inclusive' as const, label: 'รวม VAT' },
            { v: 'exclusive' as const, label: 'แยก VAT' },
          ].map(({ v, label }) => (
            <label key={v} className="flex items-center gap-1.5 text-sm text-gray-700 cursor-pointer">
              <input
                type="radio"
                name="vatType"
                checked={formData.vatType === v}
                onChange={() => set({ vatType: v })}
                className="accent-gray-800"
              />
              {label}
            </label>
          ))}
        </div>
      </Field>
      <Field label="อัตราภาษี (%)">
        <input type="text" value={formData.tax_rate} onChange={(e) => set({ tax_rate: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} />
      </Field>
      <Field label="ที่อยู่พิมพ์">
        <input type="text" className={`${inputCls} text-center`} value={formData.printAddress ?? '1'} maxLength={1} onChange={(e) => set({ printAddress: e.target.value })} />
      </Field>
    </div>

    <div className={`${INST_DIVIDER_SECTION} ${INST_GRID}`}>
      <Field label="เลขถัง">
        <LookupField {...lookupProps} value={formData.chassisNo ?? ''} placeholder="เลือกเลขตัวถัง" onClick={() => setModal('chassis', true)} />
      </Field>
      <Field label="ทะเบียน">
        <input type="text" value={formData.license_plate} onChange={(e) => set({ license_plate: e.target.value })} className={inputCls} placeholder="ทะเบียนรถ" />
      </Field>
      <Field label="วิธีชำระเงิน">
        <LookupField {...lookupProps} value={formData.payment_method} placeholder="เลือกวิธีชำระเงิน" onClick={() => setModal('paymentMethod', true)} />
      </Field>
      <Field label="รหัสคลังสินค้า">
        <input type="text" value={formData.warehouse_code} onChange={(e) => set({ warehouse_code: e.target.value })} className={inputCls} placeholder="รหัสคลังสินค้า" />
      </Field>
    </div>
  </div>
);
