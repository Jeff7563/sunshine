/**
 * Component: แท็บประกัน — ฟอร์มตั้งราคามาตรฐาน
 *
 * หน้าที่:
 * - แสดงฟิลด์ผู้จ่ายทะเบียน, ค่าจดทะเบียน, ประกันขโมย 1 ปี
 * - สร้างประเภทประกันใหม่ผ่าน InlineCreateSelect
 *
 * เชื่อมกับ:
 * - หน้า: pages/PriceSetup.tsx (แสดงใต้แท็บเงินสด/เงินผ่อน — ใช้ร่วมทุกแท็บ)
 * - Parent ส่ง: insurance, onInsuranceFieldChange, insuranceTypeOptions
 * - API: @/regionAPI/pd/pd_product_price, useInsInsuranceTypes (ใน PriceSetup)
 */
import { SectionTitle } from "@/components";
import FormInput from "@/components/setup/FormInput";
import type {
  PdProductPriceInsuranceSection,
  RegistrationPayer,
} from "@/regionAPI/pd/pd_product_price";
import { parsePriceField } from "./ProductIdentityFields";
import {
  FIELD_GROUP,
  FIELD_GROUP_TITLE,
  SECTION_GRID,
  SECTION_WRAP,
} from "./sectionLayout";
import { InlineCreateSelect } from "@/components/forms";
import type { SelectOption } from "@/components/forms/InlineCreateSelect";

interface InsuranceSectionProps {
  insurance: PdProductPriceInsuranceSection;
  onInsuranceFieldChange: <K extends keyof PdProductPriceInsuranceSection>(
    field: K,
    value: PdProductPriceInsuranceSection[K],
  ) => void;
  insuranceTypeOptions: SelectOption[];
  onTriggerCreateInsuranceType: (name: string) => void;
}

const selectCls =
  "w-full h-[42px] rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white";

const InsuranceSection = ({
  insurance,
  onInsuranceFieldChange,
  insuranceTypeOptions,
  onTriggerCreateInsuranceType,
}: InsuranceSectionProps) => (
  <div className={`${SECTION_WRAP} pt-1 mt-1 border-t border-gray-100`}>
    <div className={FIELD_GROUP}>
      <SectionTitle as="h4" className={FIELD_GROUP_TITLE}>
        ประกัน
      </SectionTitle>
      <div className={SECTION_GRID}>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-gray-600">
            ค่าทะเบียน
          </label>
          <select
            className={selectCls}
            value={insurance.registration_payer}
            onChange={(e) => {
              const payer = e.target.value as RegistrationPayer | "";
              onInsuranceFieldChange("registration_payer", payer);
              if (payer !== "shop") {
                onInsuranceFieldChange("registration_fee", null);
              }
            }}
          >
            <option value="">เลือก...</option>
            <option value="customer">ลูกค้าจ่ายเอง</option>
            <option value="shop">ร้านออกให้</option>
          </select>
        </div>

        {insurance.registration_payer === "shop" && (
          <FormInput
            label="ราคาค่าทะเบียน (บาท)"
            type="number"
            placeholder="0.00"
            value={insurance.registration_fee ?? ""}
            onChange={(v) =>
              onInsuranceFieldChange("registration_fee", parsePriceField(v))
            }
            required
          />
        )}

        <InlineCreateSelect
          label="ประเภทประกัน"
          placeholder="ค้นหาหรือเพิ่มประเภทประกัน..."
          options={insuranceTypeOptions}
          value={insurance.theft_pa_1y}
          onChange={(v) =>
            onInsuranceFieldChange("theft_pa_1y", parsePriceField(v))
          }
          onTriggerCreate={onTriggerCreateInsuranceType}
        />

        <FormInput
          label="ราคาประกัน (บาท)"
          type="number"
          placeholder="0.00"
          value={insurance.theft_pa_1y ?? ""}
          onChange={(v) =>
            onInsuranceFieldChange("theft_pa_1y", parsePriceField(v))
          }
          required
        />
      </div>
    </div>
  </div>
);

export default InsuranceSection;
