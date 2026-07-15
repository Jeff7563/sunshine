/**
 * Component: แท็บเงินผ่อน — ฟอร์มตั้งราคามาตรฐาน
 *
 * หน้าที่:
 * - แสดงฟิลด์ยี่ห้อ/รุ่น/แบบ, ยอดจัด, %ดาวน์, ดอกเบี้ย, จำนวนงวด, ค่างวด
 * - เปิด InstallmentCalculatorModal สำหรับคำนวณค่างวดแล้วนำผลกลับเข้าฟอร์ม
 * - ดึงตัวเลือก %ดาวน์ / ดอกเบี้ย / งวด จาก useFinanceFieldOptions (API)
 *
 * เชื่อมกับ:
 * - หน้า: pages/PriceSetup.tsx (แท็บ "เงินผ่อน" ใน LineTabs)
 * - Parent ส่ง: finance, onFinanceFieldChange, applyFinanceFromCalculator, priceRecords, identity options
 * - ลูก: InstallmentCalculatorModal, ProductIdentityFields
 * - API/Logic: @/regionAPI/pd/pd_product_price (useFinanceFieldOptions, financeCalc, useProductPricePage)
 */
import { useMemo, useState } from "react";
import { TbCalculator } from "react-icons/tb";
import FormInput from "@/components/setup/FormInput";
import type {
  PdProductPriceFinanceSection,
  PdProductPriceRecord,
} from "@/regionAPI/pd/pd_product_price";
import type { InstallmentCalculatorApplyPayload } from "@/regionAPI/pd/pd_product_price/financeCalc";
import { useFinanceFieldOptions } from "@/regionAPI/pd/pd_product_price/useFinanceFieldOptions";
import { InlineCreateSelect } from "@/components/forms";
import ProductIdentityFields, {
  formatPriceWithDecimal,
  parsePriceField,
  type ProductIdentityFieldsProps,
} from "./ProductIdentityFields";
import {
  FIELD_GROUP,
  FIELD_GROUP_TITLE,
  SECTION_GRID,
  SECTION_WRAP,
} from "./sectionLayout";
import InstallmentCalculatorModal from "../InstallmentCalculatorModal";

interface FinancePriceSectionProps
  extends Omit<
    ProductIdentityFieldsProps,
    | "brandId"
    | "modelId"
    | "designStyleId"
    | "productTypeId"
    | "onBrandChange"
    | "onModelChange"
    | "onDesignChange"
    | "onProductTypeChange"
  > {
  finance: PdProductPriceFinanceSection;
  onFinanceFieldChange: <K extends keyof PdProductPriceFinanceSection>(
    field: K,
    value: PdProductPriceFinanceSection[K],
  ) => void;
  onApplyFromCalculator?: (payload: InstallmentCalculatorApplyPayload) => void;
  priceRecords: PdProductPriceRecord[];
}

const FinancePriceSection = ({
  finance,
  onFinanceFieldChange,
  onApplyFromCalculator,
  priceRecords,
  ...identityProps
}: FinancePriceSectionProps) => {
  const [calcOpen, setCalcOpen] = useState(false);
  const {
    loading: financeOptionsLoading,
    getDownPercentOptions,
    getInterestOptions,
    getInstallmentOptions,
  } = useFinanceFieldOptions();

  const downPercentOptions = useMemo(
    () => getDownPercentOptions(finance.down_percent),
    [getDownPercentOptions, finance.down_percent],
  );
  const interestOptions = useMemo(
    () => getInterestOptions(finance.interest_rate),
    [getInterestOptions, finance.interest_rate],
  );
  const installmentOptions = useMemo(
    () => getInstallmentOptions(finance.installment_count, "งวด"),
    [getInstallmentOptions, finance.installment_count],
  );

  const financeSelectProps = useMemo(
    () => ({
      downPercentOptions,
      interestOptions,
      installmentOptions,
      optionsLoading: financeOptionsLoading,
    }),
    [
      downPercentOptions,
      interestOptions,
      installmentOptions,
      financeOptionsLoading,
    ],
  );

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
          productTypeId={finance.product_type_id}
            brandId={finance.brand_id}
            modelId={finance.model_id}
            designStyleId={finance.design_style_id}
          onProductTypeChange={(val) => onFinanceFieldChange("product_type_id", val)}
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
          <InlineCreateSelect
            label="%ดาวน์"
            placeholder={
              financeOptionsLoading
                ? "กำลังโหลด..."
                : "ค้นหาหรือเลือก %ดาวน์..."
            }
            options={downPercentOptions}
            value={finance.down_percent}
            onChange={(val) =>
              onFinanceFieldChange("down_percent", val as number)
            }
            disabled={financeOptionsLoading}
            noCreate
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
          <InlineCreateSelect
            label="ดอกเบี้ย"
            placeholder={
              financeOptionsLoading
                ? "กำลังโหลด..."
                : "ค้นหาหรือเลือกดอกเบี้ย..."
            }
            options={interestOptions}
            value={finance.interest_rate}
            onChange={(val) =>
              onFinanceFieldChange("interest_rate", val as number)
            }
            disabled={financeOptionsLoading}
            noCreate
          />
          <InlineCreateSelect
            label="จำนวนงวด"
            placeholder={
              financeOptionsLoading
                ? "กำลังโหลด..."
                : "ค้นหาหรือเลือกจำนวนงวด..."
            }
            options={installmentOptions}
            value={finance.installment_count}
            onChange={(val) =>
              onFinanceFieldChange("installment_count", val as number)
            }
            disabled={financeOptionsLoading}
            noCreate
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
        {...identityProps}
        {...financeSelectProps}
        prefill={{
          product_type_id: finance.product_type_id,
          brand_id: finance.brand_id,
          model_id: finance.model_id,
          design_style_id: finance.design_style_id,
        }}
        onApplyToForm={onApplyFromCalculator}
      />
    </div>
  );
};

export default FinancePriceSection;
