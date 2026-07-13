// แปลงข้อมูลฟอร์ม ↔ API og_set_insurverse_company — ใช้ใน InsuranceTypesPage
import type { InsInsuranceTypeRecord } from "@/regionAPI/ins/ins_insurance_types/types";
import type {
  OgSetInsurverseCompanyRecord,
  OgSetInsurverseCompanyUpsertPayload,
} from "@/regionAPI/og/og_set_insurverse_company/types";
import type { PdProductBrandRecord } from "@/regionAPI/pd/pd_product_brand/types";
import type { PdProductSubmodelRecord } from "@/regionAPI/pd/pd_product_submodel/types";
import { calcInsuranceTotalDays } from "./insuranceDuration";

const parseCommission = (val: string | number | undefined | null) => {
  if (val === undefined || val === null || val === "") return 0;
  const num = Number(val);
  return Number.isNaN(num) ? 0 : num;
};

const emptyToUndefined = (value: string | undefined) => value || undefined;

// ฟอร์ม → payload บันทึก/แก้ไข (handleSubmit)
export const prepareCompanyPayload = (
  rawForm: OgSetInsurverseCompanyUpsertPayload,
): OgSetInsurverseCompanyUpsertPayload => ({
  insurance_type_id: rawForm.insurance_type_id,
  insurverse_company_code: rawForm.insurverse_company_code,
  prefix_id: rawForm.prefix_id,
  insurverse_company_name: rawForm.insurverse_company_name,
  insurverse_address_line1: emptyToUndefined(rawForm.insurverse_address_line1),
  insurverse_address_line2: emptyToUndefined(rawForm.insurverse_address_line2),
  insurverse_phone_number1: emptyToUndefined(rawForm.insurverse_phone_number1),
  insurverse_phone_number2: emptyToUndefined(rawForm.insurverse_phone_number2),
  insurverse_tax_id: emptyToUndefined(rawForm.insurverse_tax_id),
  insurverse_organization_type: rawForm.insurverse_organization_type,
  insurverse_branch_no: emptyToUndefined(rawForm.insurverse_branch_no),
  insurverse_commission_insurance_pct: parseCommission(
    rawForm.insurverse_commission_insurance_pct,
  ),
  insurverse_commission_compulsory_pct: parseCommission(
    rawForm.insurverse_commission_compulsory_pct,
  ),
  insurverse_commission_insurance_sales_pct: parseCommission(
    rawForm.insurverse_commission_insurance_sales_pct,
  ),
  insurverse_commission_compulsory_sales_pct: parseCommission(
    rawForm.insurverse_commission_compulsory_sales_pct,
  ),
  insurverse_remark: emptyToUndefined(rawForm.insurverse_remark),
  brand_id: rawForm.brand_id,
  submodel_id: rawForm.submodel_id,
  insurance_duration_days: rawForm.insurance_duration_days,
  insurance_activation_date: emptyToUndefined(rawForm.insurance_activation_date),
  insurance_expiry_date: emptyToUndefined(rawForm.insurance_expiry_date),
  insurverse_is_active: rawForm.insurverse_is_active ?? true,
});

// แถวจาก API → ค่าในฟอร์มตอนกดแก้ไข (handleEdit)
export const recordToFormData = (
  item: OgSetInsurverseCompanyRecord,
  insuranceTypes: InsInsuranceTypeRecord[],
): OgSetInsurverseCompanyUpsertPayload => {
  const matchedType = insuranceTypes.find(
    (t) =>
      t.ins_insurance_types_id === item.ins_insurance_types_id ||
      (item.ins_insurance_types_id &&
        t.insurance_type_code === item.insurance_type_code),
  );

  return {
    ins_insurance_types_id: item.ins_insurance_types_id ?? matchedType?.ins_insurance_types_id,
    insurance_type_code:
      item.insurance_type_code ?? matchedType?.insurance_type_code ?? "",
    insurance_type_name:
      item.insurance_type_code ?? matchedType?.insurance_type_code ?? "",
    insurverse_company_code: item.insurverse_company_code,
    prefix_id: item.prefix_id,
    insurverse_company_name: item.insurverse_company_name,
    insurverse_address_line1: item.insurverse_address_line1 ?? "",
    insurverse_address_line2: item.insurverse_address_line2 ?? "",
    insurverse_phone_number1: item.insurverse_phone_number1 ?? "",
    insurverse_phone_number2: item.insurverse_phone_number2 ?? "",
    insurverse_tax_id: item.insurverse_tax_id ?? "",
    insurverse_organization_type: item.insurverse_organization_type,
    insurverse_branch_no: item.insurverse_branch_no ?? "",
    insurverse_commission_insurance_pct: item.insurverse_commission_insurance_pct,
    insurverse_commission_compulsory_pct: item.insurverse_commission_compulsory_pct,
    insurverse_commission_insurance_sales_pct:
      item.insurverse_commission_insurance_sales_pct,
    insurverse_commission_compulsory_sales_pct:
      item.insurverse_commission_compulsory_sales_pct,
    insurverse_remark: item.insurverse_remark ?? "",
    pd_product_brand_id: item.pd_product_brand_id ?? undefined,
    pd_product_sub_model_id: item.pd_product_sub_model_id ?? undefined,
    insurance_duration_days:
      (item.activation_date && item.expiry_date
        ? calcInsuranceTotalDays(
            item.activation_date,
            item.expiry_date,
          )
        : undefined) ?? item.insurance_duration_days,
    activation_date: item.activation_date ?? "",
    expiry_date: item.expiry_date ?? "",
    insurance_is_active: item.insurverse_is_active ?? true,
  };
};

// แปลง payload ให้ตรง schema validate ข้อมูลบริษัท (handleSubmit)
export const toCompanyValidation = (
  payload: OgSetInsurverseCompanyUpsertPayload,
) => ({
  insurverse_company_code: payload.insurverse_company_code,
  insurverse_company_name: payload.insurverse_company_name,
  insurverse_address_line1: payload.insurverse_address_line1,
  insurverse_address_line2: payload.insurverse_address_line2,
  insurverse_phone_number1: payload.insurverse_phone_number1,
  insurverse_phone_number2: payload.insurverse_phone_number2,
  insurverse_tax_id: payload.insurverse_tax_id,
  insurverse_organization_type: payload.insurverse_organization_type as
    | "HQ"
    | "BRANCH",
  insurverse_branch_no: payload.insurverse_branch_no,
  insurverse_commission_insurance_pct: payload.insurverse_commission_insurance_pct,
  insurverse_commission_compulsory_pct: payload.insurverse_commission_compulsory_pct,
  insurverse_commission_insurance_sales_pct:
    payload.insurverse_commission_insurance_sales_pct,
  insurverse_commission_compulsory_sales_pct:
    payload.insurverse_commission_compulsory_sales_pct,
  insurverse_remark: payload.insurverse_remark,
  insurverse_is_active: payload.insurverse_is_active ?? true,
});

// ตรวจรหัสบริษัทซ้ำก่อนสร้างใหม่ (handleSubmit)
export const checkDuplicateCompanyCode = (
  items: OgSetInsurverseCompanyRecord[],
  code: string,
  excludeId: number | null,
) =>
  items.some(
    (item) => item.insurverse_company_code === code && item.og_set_insurverse_company_id !== excludeId,
  );

// เติมชื่อประเภทประกัน/ยี่ห้อ/รุ่นให้ตาราง เมื่อ API ไม่ส่ง joined fields
export const enrichCompanyRows = (
  items: OgSetInsurverseCompanyRecord[],
  insuranceTypes: InsInsuranceTypeRecord[],
  brands: PdProductBrandRecord[],
  submodels: PdProductSubmodelRecord[],
): OgSetInsurverseCompanyRecord[] =>
  items.map((item) => {
    const type = insuranceTypes.find((t) => t.ins_insurance_types_id === item.ins_insurance_types_id);
    const brand = brands.find((b) => b.id === item.pd_product_brand_id);
    const submodel = submodels.find((s) => s.id === item.pd_product_sub_model_id);

    return {
      ...item,
      insurance_type_code:
        item.insurance_type_code ?? type?.insurance_type_code,
      insurance_type_name:
        item.insurance_type_code ?? type?.insurance_type_code,
      brand_name: item.brand_name ?? brand?.name,
      submodel_name: item.submodel_name ?? submodel?.name,
    };
  });
