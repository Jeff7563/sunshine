import { FormField as Field } from '@/components';
import { LookupField } from '../../../../../stock/components';
import { TbFile } from 'react-icons/tb';
import {
  INST_INPUT as inputCls,
  INST_INPUT_RO as readOnlyCls,
  INST_TEXTAREA,
  INST_TAB_ROOT,
  INST_SECTION_TITLE,
  INST_GRID,
  INST_DIVIDER_SECTION,
} from '../installmentFormStyles';

const lookupProps = { hideLabel: true, compact: true } as const;

export const VehicleTab = ({ formData, set, accessoryTotal, setModal }: any) => (
  <div className={INST_TAB_ROOT}>
    <h3 className={INST_SECTION_TITLE}>
      <TbFile className="text-slate-500" size={18} />
      รายละเอียดสัญญา
    </h3>

    <div className={INST_GRID}>
      <Field label="ผู้แนะนำการซื้อ">
        <LookupField {...lookupProps} value={formData.referrer_name} placeholder="เลือกผู้แนะนำ" onClick={() => setModal?.('referrer', true)} />
      </Field>
      <Field label="ชื่อผู้แนะนำการซื้อ">
        <input type="text" value={formData.referrer_name} onChange={(e) => set({ referrer_name: e.target.value })} className={inputCls} placeholder="ชื่อผู้แนะนำ" />
      </Field>
    </div>

    <div className={`${INST_DIVIDER_SECTION} ${INST_GRID}`}>
      <Field label="วิธีคำนวณดอกเบี้ย">
        <select value={formData.interest_calculation_method} onChange={(e) => set({ interest_calculation_method: e.target.value })} className={inputCls}>
          <option value="mrr_rate">ตามอัตรา MRR+ค่าคงที่</option>
          <option value="premium_rate">ตามอัตราเบี้ยปรับต่อเดือน</option>
        </select>
      </Field>
      <Field label="วิธีคำนวนส่วนลดตัดสดคำนวนจาก">
        <select value={formData.discount_calculation_method} onChange={(e) => set({ discount_calculation_method: e.target.value })} className={inputCls}>
          <option value="interest_discount">% ส่วนลดของดอกผลคงเหลือ(สคบ)</option>
          <option value="interest_discount_pct">% ส่วนลดของดอกผลทั้งหมด</option>
          <option value="hp_dos">% ส่วนลดต่อเดือน(HP DOS)</option>
        </select>
      </Field>
    </div>

    <div className={`${INST_DIVIDER_SECTION} ${INST_GRID}`}>
      <Field label="ชำระเงินดาวน์แล้ว">
        <input type="text" value={formData.down_payment} onChange={(e) => set({ down_payment: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} />
      </Field>
      <Field label="รับชำระเงินแล้วทั้งหมด">
        <input type="text" value={formData.down_payment} onChange={(e) => set({ down_payment: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} />
      </Field>
      <Field label="ค่าคอมบุคคลนอก">
        <input type="text" value={formData.external_referrer_commission} onChange={(e) => set({ external_referrer_commission: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} />
      </Field>
      <Field label="ค่าของแถม">
        <input type="text" value={accessoryTotal} readOnly className={readOnlyCls} />
      </Field>
      <Field label="ค่าใช้จ่ายอื่นๆ">
        <input type="text" value={formData.other_expenses} onChange={(e) => set({ other_expenses: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} />
      </Field>
      <Field label="หมายเหตุ" colSpan={2}>
        <textarea value={formData.remarks} onChange={(e) => set({ remarks: e.target.value })} className={INST_TEXTAREA} placeholder="หมายเหตุเพิ่มเติม" />
      </Field>
    </div>
  </div>
);
