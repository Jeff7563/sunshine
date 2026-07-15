/**
 * Component: ฟิลด์ยี่ห้อ / รุ่น / แบบ (ใช้ร่วมแท็บเงินสดและเงินผ่อน)
 *
 * หน้าที่:
 * - InlineCreateSelect สำหรับเลือกหรือสร้างยี่ห้อ, รุ่น, แบบ
 * - Helper parsePriceField, formatPriceWithDecimal สำหรับฟิลด์ราคา
 *
 * เชื่อมกับ:
 * - ใช้ใน: CashPriceSection, FinancePriceSection, InstallmentCalculatorModal
 * - Master data: pd_product_brand, pd_product_submodel, pd_product_design_style
 * - Modal สร้างใหม่: BrandModal, ModelModal, DesignStyleModal (เปิดจาก PriceSetup)
 */
import { InlineCreateSelect } from "@/components/forms";

export interface SelectOption {
  value: number;
  label: string;
}

export interface ProductIdentityFieldsProps {
  productTypeOptions: SelectOption[];
  brandOptions: SelectOption[];
  submodelOptions: SelectOption[];
  designOptions: SelectOption[];
  productTypeId: number | null;
  brandId: number | null;
  modelId: number | null;
  designStyleId: number | null;
  onProductTypeChange: (val: number) => void;
  onBrandChange: (val: number) => void;
  onModelChange: (val: number) => void;
  onDesignChange: (val: number) => void;
  onTriggerCreateBrand: (name: string) => void;
  onTriggerCreateModel: (name: string) => void;
  onTriggerCreateDesign: (name: string) => void;
  onModelWithoutBrand?: () => void;
}

const ProductIdentityFields = ({
  productTypeOptions,
  brandOptions,
  submodelOptions,
  designOptions,
  productTypeId,
  brandId,
  modelId,
  designStyleId,
  onProductTypeChange,
  onBrandChange,
  onModelChange,
  onDesignChange,
  onTriggerCreateBrand,
  onTriggerCreateModel,
  onTriggerCreateDesign,
  onModelWithoutBrand,
}: ProductIdentityFieldsProps) => (
  <>
    <InlineCreateSelect
      label="ประเภทรถ"
      placeholder="ค้นหาหรือเลือกประเภทรถ..."
      options={productTypeOptions}
      value={productTypeId}
      onChange={(val) => onProductTypeChange(val as number)}
      required
      noCreate
    />
    <InlineCreateSelect
      label="ยี่ห้อ"
      placeholder="ค้นหาหรือเพิ่มยี่ห้อ..."
      options={brandOptions}
      value={brandId}
      onChange={(val) => onBrandChange(val as number)}
      onTriggerCreate={onTriggerCreateBrand}
      required
    />
    <InlineCreateSelect
      label="รุ่น"
      placeholder="ค้นหาหรือเพิ่มรุ่น..."
      options={submodelOptions}
      value={modelId}
      onChange={(val) => onModelChange(val as number)}
      onTriggerCreate={(name) => {
        if (!brandId) {
          onModelWithoutBrand?.();
          return;
        }
        onTriggerCreateModel(name);
      }}
      required
    />
    <InlineCreateSelect
      label="แบบ"
      placeholder="ค้นหาหรือเพิ่มแบบ..."
      options={designOptions}
      value={designStyleId}
      onChange={(val) => onDesignChange(val as number)}
      onTriggerCreate={onTriggerCreateDesign}
    />
  </>
);

export default ProductIdentityFields;

export const parsePriceField = (value: string | number | ""): number | null => {
  if (value === "" || value == null) return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

export const formatPriceWithDecimal = (price: number | null | undefined) =>
  price != null && price !== 0 && Number.isFinite(price)
    ? Number(price).toLocaleString("th-TH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : "";
