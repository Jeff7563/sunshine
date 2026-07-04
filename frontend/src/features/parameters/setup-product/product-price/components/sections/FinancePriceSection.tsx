import FormInput from "@/components/setup/FormInput";
import type { PdProductPriceFinanceSection } from "@/regionAPI/pd/pd_product_price";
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
}

const FinancePriceSection = ({
  finance,
  onFinanceFieldChange,
  ...identityProps
}: FinancePriceSectionProps) => {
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
            label="ดอกเบี้ย (%/เดือน)"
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
    </div>
  );
};

export default FinancePriceSection;
