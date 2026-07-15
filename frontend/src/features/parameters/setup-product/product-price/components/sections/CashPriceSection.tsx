/**
 * Component: แท็บเงินสด — ฟอร์มตั้งราคามาตรฐาน
 *
 * หน้าที่:
 * - แสดงฟิลด์ยี่ห้อ/รุ่น/แบบ, ราคาสด, หมายเหตุ
 *
 * เชื่อมกับ:
 * - หน้า: pages/PriceSetup.tsx (แท็บ "เงินสด" ใน LineTabs)
 * - Parent ส่ง: cash, onCashFieldChange, identity options + create callbacks
 * - ลูก: ProductIdentityFields
 * - API: @/regionAPI/pd/pd_product_price (PdProductPriceCashSection)
 */
import FormInput from "@/components/setup/FormInput";
import type { PdProductPriceCashSection } from "@/regionAPI/pd/pd_product_price";
import ProductIdentityFields, {
  parsePriceField,
  type ProductIdentityFieldsProps,
} from "./ProductIdentityFields";
import {
  FIELD_GROUP,
  FIELD_GROUP_TITLE,
  SECTION_GRID,
  SECTION_WRAP,
} from "./sectionLayout";

interface CashPriceSectionProps extends Omit<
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
  cash: PdProductPriceCashSection;
  onCashFieldChange: <K extends keyof PdProductPriceCashSection>(
    field: K,
    value: PdProductPriceCashSection[K],
  ) => void;
}

const CashPriceSection = ({
  cash,
  onCashFieldChange,
  ...identityProps
}: CashPriceSectionProps) => (
  <div className={SECTION_WRAP}>
    <div className={FIELD_GROUP}>
      <p className={FIELD_GROUP_TITLE}>สินค้า</p>
      <div className={SECTION_GRID}>
        <ProductIdentityFields
          {...identityProps}
          productTypeId={cash.product_type_id}
          brandId={cash.brand_id}
          modelId={cash.model_id}
          designStyleId={cash.design_style_id}
          onProductTypeChange={(val) => onCashFieldChange("product_type_id", val)}
          onBrandChange={(val) => onCashFieldChange("brand_id", val)}
          onModelChange={(val) => onCashFieldChange("model_id", val)}
          onDesignChange={(val) => onCashFieldChange("design_style_id", val)}
        />
      </div>
    </div>

    <div className={FIELD_GROUP}>
      <p className={FIELD_GROUP_TITLE}>ราคา</p>
      <div className={SECTION_GRID}>
        <FormInput
          label="ราคาสด"
          type="number"
          placeholder="0.00"
          value={cash.cash_price ?? ""}
          onChange={(v) => onCashFieldChange("cash_price", parsePriceField(v))}
          required
        />
        <div>
          <FormInput
            label="หมายเหตุ"
            placeholder="ระบุรายละเอียดเพิ่มเติม..."
            value={cash.remark}
            onChange={(v) => onCashFieldChange("remark", v as string)}
          />
        </div>
      </div>
    </div>
  </div>
);

export default CashPriceSection;
