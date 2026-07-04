import { useState } from "react";
import { TbCalculator } from "react-icons/tb";
import FormInput from "@/components/setup/FormInput";
import type {
  PdProductPriceFinanceSection,
  PdProductPriceRecord,
} from "@/regionAPI/pd/pd_product_price";
import ProductIdentityFields, {
  formatPriceWithDecimal,
  parsePriceField,
  type ProductIdentityFieldsProps,
} from "./ProductIdentityFields";
import SectionFormSelect from "./SectionFormSelect";
import {
  FIELD_GROUP,
  FIELD_GROUP_TITLE,
  SECTION_GRID,
  SECTION_WRAP,
} from "./sectionLayout";
import {
  FINANCE_INTEREST_RATE_OPTIONS,
  withCurrentOption,
  withCurrentInstallmentOption,
} from "@/regionAPI/pd/pd_product_price/financeSelectOptions";
import InstallmentCalculatorModal from "../InstallmentCalculatorModal";

interface FinancePriceSectionProps
  extends Omit<
    ProductIdentityFieldsProps,
    "brandId" | "modelId" | "designStyleId" | "onBrandChange" | "onModelChange" | "onDesignChange"
  > {
  finance: PdProductPriceFinanceSection;
  onFinanceFieldChange: <K extends keyof PdProductPriceFinanceSection>(
    field: K,
    value: PdProductPriceFinanceSection[K],
  ) => void;
  priceRecords: PdProductPriceRecord[];
}

const FinancePriceSection = ({
  finance,
  onFinanceFieldChange,
  priceRecords,
  ...identityProps
}: FinancePriceSectionProps) => {
  const [calcOpen, setCalcOpen] = useState(false);

  const interestOptions = withCurrentOption(
    FINANCE_INTEREST_RATE_OPTIONS,
    finance.interest_rate,
    (v) => `${v}%`,
  );
  const installmentOptions = withCurrentInstallmentOption(
    finance.installment_count,
  ).map((n) => ({ value: n, label: `${n} งวด` }));

  return (
    <div className={SECTION_WRAP}>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setCalcOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-100 transition"
        >
          <TbCalculator className="h-4 w-4" />
          คำนวณค่างวดรถ
        </button>
      </div>

      <div className={FIELD_GROUP}>
        <p className={FIELD_GROUP_TITLE}>สินค้า</p>
        <div className={SECTION_GRID}>
          <ProductIdentityFields
            {...identityProps}
            brandId={finance.brand_id}
            modelId={finance.model_id}
            designStyleId={finance.design_style_id}
            onBrandChange={(val) => onFinanceFieldChange("brand_id", val)}
            onModelChange={(val) => onFinanceFieldChange("model_id", val)}
            onDesignChange={(val) => onFinanceFieldChange("design_style_id", val)}
          />
        </div>
      </div>

      <div className={FIELD_GROUP}>
        <p className={FIELD_GROUP_TITLE}>ยอดจัด / ดาวน์</p>
        <div className={SECTION_GRID}>
          <FormInput
            label="ยอดจัด"
            type="number"
            placeholder="0.00"
            value={finance.finance_amount ?? ""}
            onChange={(v) =>
              onFinanceFieldChange("finance_amount", parsePriceField(v))
            }
            required
          />
          <FormInput
            label="%ดาวน์"
            type="number"
            placeholder="0.00"
            value={finance.down_percent ?? ""}
            onChange={(v) =>
              onFinanceFieldChange("down_percent", parsePriceField(v))
            }
          />
          <FormInput
            label="ดาวน์"
            type="text"
            placeholder="อัตโนมัติ"
            value={formatPriceWithDecimal(finance.down_payment)}
            onChange={() => {}}
            readOnly
          />
          <FormInput
            label="ยอดจัดหลังดาวน์"
            type="text"
            placeholder="อัตโนมัติ"
            value={formatPriceWithDecimal(finance.finance_after_down)}
            onChange={() => {}}
            readOnly
          />
        </div>
      </div>

      <div className={FIELD_GROUP}>
        <p className={FIELD_GROUP_TITLE}>ค่างวด</p>
        <div className={SECTION_GRID}>
          <SectionFormSelect
            label="ดอกเบี้ย"
            placeholder="เลือกดอกเบี้ย..."
            value={finance.interest_rate}
            options={interestOptions}
            onChange={(val) => onFinanceFieldChange("interest_rate", val)}
          />
          <SectionFormSelect
            label="จำนวนงวด"
            placeholder="เลือกจำนวนงวด..."
            value={finance.installment_count}
            options={installmentOptions}
            onChange={(val) => onFinanceFieldChange("installment_count", val)}
            required
          />
          <FormInput
            label="จำนวนเงินค่างวด"
            type="text"
            placeholder="เช่น 100,000.00 "
            value={finance.installment_amount ?? ""}
            onChange={(v) => onFinanceFieldChange("installment_amount", parsePriceField(v))}
            required
          />
        </div>
      </div>

      <InstallmentCalculatorModal
        isOpen={calcOpen}
        onClose={() => setCalcOpen(false)}
        priceRecords={priceRecords}
        brandOptions={identityProps.brandOptions}
        submodelOptions={identityProps.submodelOptions}
        designOptions={identityProps.designOptions}
        prefill={{
          brand_id: finance.brand_id,
          model_id: finance.model_id,
          design_style_id: finance.design_style_id,
        }}
      />
    </div>
  );
};

export default FinancePriceSection;
