import { FormField as Field } from "@/components";
import { LookupField } from "../../../../../stock/components";
import {
  INST_INPUT as inputCls,
  INST_INPUT_RO as readOnlyCls,
  INST_TEXTAREA,
} from "../installmentFormStyles";
import type {
  ContractFormSet,
  ContractSetModal,
  SalesInstallmentContractFormData,
} from "../contractFormTypes";

const lookupProps = { hideLabel: true, compact: true } as const;

const numDisplay = (n: number | string | undefined) =>
  n === 0 || n === "0" ? "" : (n ?? "");

type VehicleTabProps = {
  formData: SalesInstallmentContractFormData;
  set: ContractFormSet;
  accessoryTotal: number;
  setModal: ContractSetModal;
};

export const VehicleTab = ({
  formData,
  set,
  accessoryTotal,
  setModal,
}: VehicleTabProps) => (
  <div className="pb-6 mb-6">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Field label="ผู้แนะนำการซื้อ">
        <LookupField
          {...lookupProps}
          value={formData.referrer_name}
          placeholder="เลือกผู้แนะนำ"
          onClick={() => setModal?.("referrer", true)}
        />
      </Field>
      <Field label="ชื่อผู้แนะนำการซื้อ">
        <input
          type="text"
          value={formData.referrer_name}
          onChange={(e) => set({ referrer_name: e.target.value })}
          className={inputCls}
          placeholder="ชื่อผู้แนะนำ"
        />
      </Field>
      <Field label="วิธีคำนวณดอกเบี้ย">
        <select
          value={formData.interest_calculation_method}
          onChange={(e) => set({ interest_calculation_method: e.target.value })}
          className={inputCls}
        >
          <option value="mrr_rate">ตามอัตรา MRR+ค่าคงที่</option>
          <option value="premium_rate">ตามอัตราเบี้ยปรับต่อเดือน</option>
        </select>
      </Field>
      <Field label="วิธีคำนวนส่วนลดตัดสด">
        <select
          value={formData.discount_calculation_method}
          onChange={(e) => set({ discount_calculation_method: e.target.value })}
          className={inputCls}
        >
          <option value="interest_discount">
            % ส่วนลดของดอกผลคงเหลือ(สคบ)
          </option>
          <option value="interest_discount_pct">% ส่วนลดของดอกผลทั้งหมด</option>
          <option value="hp_dos">% ส่วนลดต่อเดือน(HP DOS)</option>
        </select>
      </Field>
      <Field label="ชำระเงินดาวน์แล้ว">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={numDisplay(formData.down_payment)}
            placeholder="0.00"
            onChange={(e) =>
              set({
                down_payment: Number(
                  String(e.target.value).replace(/[^0-9.]/g, ""),
                ),
              })
            }
            className={`${inputCls} flex-1`}
          />
          <span className="text-sm text-gray-500 whitespace-nowrap shrink-0">บาท</span>
        </div>
      </Field>
      <Field label="รับชำระเงินแล้วทั้งหมด">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={numDisplay(formData.down_payment)}
            placeholder="0.00"
            onChange={(e) =>
              set({
                down_payment: Number(
                  String(e.target.value).replace(/[^0-9.]/g, ""),
                ),
              })
            }
            className={`${inputCls} flex-1`}
          />
          <span className="text-sm text-gray-500 whitespace-nowrap shrink-0">บาท</span>
        </div>
      </Field>
      <Field label="ค่าคอมบุคคลนอก">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={numDisplay(formData.external_referrer_commission)}
            placeholder="0.00"
            onChange={(e) =>
              set({
                external_referrer_commission: Number(
                  String(e.target.value).replace(/[^0-9.]/g, ""),
                ),
              })
            }
            className={`${inputCls} flex-1`}
          />
          <span className="text-sm text-gray-500 whitespace-nowrap shrink-0">บาท</span>
        </div>
      </Field>
      <Field label="ค่าของแถม">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={numDisplay(accessoryTotal)}
            readOnly
            className={`${readOnlyCls} flex-1`}
          />
          <span className="text-sm text-gray-500 whitespace-nowrap shrink-0">บาท</span>
        </div>
      </Field>
      <Field label="ค่าใช้จ่ายอื่นๆ">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={numDisplay(formData.other_expenses)}
            placeholder="0.00"
            onChange={(e) =>
              set({
                other_expenses: Number(
                  String(e.target.value).replace(/[^0-9.]/g, ""),
                ),
              })
            }
            className={`${inputCls} flex-1`}
          />
          <span className="text-sm text-gray-500 whitespace-nowrap shrink-0">บาท</span>
        </div>
      </Field>
      <Field label="หมายเหตุ">
        <textarea
          value={formData.remarks}
          onChange={(e) => set({ remarks: e.target.value })}
          className={INST_TEXTAREA}
          placeholder="หมายเหตุเพิ่มเติม"
        />
      </Field>
    </div>
  </div>
);
