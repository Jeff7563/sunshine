import { FormField as Field } from '@/components';
import { LookupField } from '../../../../../stock/components';
import {
  INST_INPUT as inputCls,
  INST_INPUT_RO as readOnlyCls,
  INST_TEXTAREA,
} from '../installmentFormStyles';

const lookupProps = { hideLabel: true, compact: true } as const;

const numDisplay = (n: number | string | undefined) => (n === 0 || n === '0' ? '' : n ?? '');

export const VehicleTab = ({ formData, set, accessoryTotal, setModal }: any) => (
  <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
    {/* Col 1: ผู้แนะนำและวิธีคำนวณ */}
    <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
      <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ผู้แนะนำและวิธีคำนวณ</h4>

      <Field label="ผู้แนะนำการซื้อ">
        <LookupField {...lookupProps} value={formData.referrer_name} placeholder="เลือกผู้แนะนำ" onClick={() => setModal?.('referrer', true)} />
      </Field>
      <Field label="ชื่อผู้แนะนำการซื้อ">
        <input type="text" value={formData.referrer_name} onChange={(e) => set({ referrer_name: e.target.value })} className={inputCls} placeholder="ชื่อผู้แนะนำ" />
      </Field>
      <Field label="วิธีคำนวณดอกเบี้ย">
        <select value={formData.interest_calculation_method} onChange={(e) => set({ interest_calculation_method: e.target.value })} className={inputCls}>
          <option value="mrr_rate">ตามอัตรา MRR+ค่าคงที่</option>
          <option value="premium_rate">ตามอัตราเบี้ยปรับต่อเดือน</option>
        </select>
      </Field>
      <Field label="วิธีคำนวนส่วนลดตัดสด">
        <select value={formData.discount_calculation_method} onChange={(e) => set({ discount_calculation_method: e.target.value })} className={inputCls}>
          <option value="interest_discount">% ส่วนลดของดอกผลคงเหลือ(สคบ)</option>
          <option value="interest_discount_pct">% ส่วนลดของดอกผลทั้งหมด</option>
          <option value="hp_dos">% ส่วนลดต่อเดือน(HP DOS)</option>
        </select>
      </Field>
    </div>

    {/* Col 2: การชำระเงิน */}
    <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
      <h4 className="text-sm font-bold text-gray-700 border-b pb-2">การชำระเงิน</h4>

      <Field label="ชำระเงินดาวน์แล้ว">
        <input type="text" value={numDisplay(formData.down_payment)} placeholder="0.00" onChange={(e) => set({ down_payment: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} />
      </Field>
      <Field label="รับชำระเงินแล้วทั้งหมด">
        <input type="text" value={numDisplay(formData.down_payment)} placeholder="0.00" onChange={(e) => set({ down_payment: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} />
      </Field>
      <Field label="ค่าคอมบุคคลนอก">
        <input type="text" value={numDisplay(formData.external_referrer_commission)} placeholder="0.00" onChange={(e) => set({ external_referrer_commission: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} />
      </Field>
    </div>

    {/* Col 3: ค่าใช้จ่ายและหมายเหตุ */}
    <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
      <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ค่าใช้จ่ายและหมายเหตุ</h4>

      <Field label="ค่าของแถม">
        <input type="text" value={numDisplay(accessoryTotal)} readOnly className={readOnlyCls} />
      </Field>
      <Field label="ค่าใช้จ่ายอื่นๆ">
        <input type="text" value={numDisplay(formData.other_expenses)} placeholder="0.00" onChange={(e) => set({ other_expenses: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} className={inputCls} />
      </Field>
      <Field label="หมายเหตุ">
        <textarea value={formData.remarks} onChange={(e) => set({ remarks: e.target.value })} className={INST_TEXTAREA} placeholder="หมายเหตุเพิ่มเติม" />
      </Field>
    </div>
  </div>
);
