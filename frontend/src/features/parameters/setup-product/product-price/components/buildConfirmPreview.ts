/**
 * Helper: สร้างข้อมูล preview สำหรับ SweetAlert ยืนยันก่อนบันทึก
 *
 * หน้าที่:
 * - แปลง form data เป็น label อ่านง่าย (ยี่ห้อ, รุ่น, ราคา, งวด ฯลฯ)
 * - แยก preview ตามแท็บ cash / finance
 *
 * เชื่อมกับ:
 * - หน้า: pages/PriceSetup.tsx (ก่อน save / submit approval)
 * - Form: PdProductPriceFormData จาก useProductPricePage
 */
import type { PdProductPriceFormData } from "@/regionAPI/pd/pd_product_price";

type Option = { value: number; label: string };

export type PriceConfirmTab = "cash" | "finance";

const money = (n: number | null | undefined) =>
  n != null && Number.isFinite(n)
    ? Number(n).toLocaleString("th-TH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : null;

const labelOf = (id: number | null | undefined, options: Option[]) => {
  if (id == null) return null;
  return options.find((o) => o.value === id)?.label ?? String(id);
};

type Lookups = {
  productTypeOptions: Option[];
  brandOptions: Option[];
  modelOptions: Option[];
  designOptions: Option[];
  insuranceTypeOptions: Option[];
};

const buildCashPreview = (
  cash: PdProductPriceFormData["cash"],
  lookups: Lookups,
): Record<string, string | number | boolean | null> => ({
  ประเภทรถ: labelOf(cash.product_type_id, lookups.productTypeOptions),
  ยี่ห้อ: labelOf(cash.brand_id, lookups.brandOptions),
  รุ่น: labelOf(cash.model_id, lookups.modelOptions),
  แบบ: labelOf(cash.design_style_id, lookups.designOptions),
  ราคาสด: money(cash.cash_price),
  หมายเหตุ: cash.remark?.trim() || null,
});

const buildFinancePreview = (
  finance: PdProductPriceFormData["finance"],
  lookups: Lookups,
): Record<string, string | number | boolean | null> => ({
  ประเภทรถ: labelOf(finance.product_type_id, lookups.productTypeOptions),
  ยี่ห้อ: labelOf(finance.brand_id, lookups.brandOptions),
  รุ่น: labelOf(finance.model_id, lookups.modelOptions),
  แบบ: labelOf(finance.design_style_id, lookups.designOptions),
  ยอดจัด: money(finance.finance_amount),
  "%ดาวน์":
    finance.down_percent != null ? String(finance.down_percent) : null,
  ดาวน์: money(finance.down_payment),
  ยอดจัดหลังดาวน์: money(finance.finance_after_down),
  "ดอกเบี้ย (%/เดือน)":
    finance.interest_rate != null ? `${finance.interest_rate}%` : null,
  จำนวนงวด:
    finance.installment_count != null
      ? `${finance.installment_count} งวด`
      : null,
  จำนวนเงินค่างวด: money(finance.installment_amount),
});

const buildInsurancePreview = (
  insurance: PdProductPriceFormData["insurance"],
  lookups: Lookups,
): Record<string, string | number | boolean | null> => {
  const registrationLabel =
    insurance.registration_payer === "customer"
      ? "ลูกค้าจ่ายเอง"
      : insurance.registration_payer === "shop"
        ? "ร้านออกให้"
        : null;

  return {
    ค่าทะเบียน: registrationLabel,
    ...(insurance.registration_payer === "shop"
      ? {
          "ราคาค่าทะเบียน (บาท)": money(insurance.registration_fee),
        }
      : {}),
    ประเภทประกัน: labelOf(
      insurance.theft_pa_1y,
      lookups.insuranceTypeOptions,
    ),
    "ราคาประกัน (บาท)": money(insurance.theft_pa_1y),
  };
};

/** แสดงช่องของ tab ที่เปิดอยู่ + ประกัน (แสดงร่วมทุก tab) */
export const buildProductPriceConfirmPreview = (
  form: PdProductPriceFormData,
  tab: PriceConfirmTab,
  lookups: Lookups,
): Record<string, string | number | boolean | null> => {
  const tabPreview =
    tab === "finance"
      ? buildFinancePreview(form.finance, lookups)
      : buildCashPreview(form.cash, lookups);

  return {
    ...tabPreview,
    ...buildInsurancePreview(form.insurance, lookups),
  };
};
