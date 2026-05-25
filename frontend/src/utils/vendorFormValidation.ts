import type { OgVendorCompanyUpsertPayload as VendorCompanyFormData } from "../regionAPI/og/og_vendor_company/types";
import type { FinanceCompanyFormData } from "../features/parameters/setup-company/finance-companies/types";

export type VendorFormErrors = Partial<Record<keyof VendorCompanyFormData, string>>;
export type FinanceFormErrors = Partial<
  Record<keyof FinanceCompanyFormData, string>
>;

export const sanitizePhoneInput = (value: string): string => {
  const digitsOnly = value.replace(/\D/g, "").slice(0, 10);
  if (!digitsOnly) return "";
  if (digitsOnly.startsWith("0")) return digitsOnly;
  return `0${digitsOnly.slice(0, 9)}`;
};

export const sanitizeDigits = (value: string, maxLength: number): string =>
  value.replace(/\D/g, "").slice(0, maxLength);

export const validateVendorForm = (
  formData: VendorCompanyFormData,
): VendorFormErrors => {
  const errors: VendorFormErrors = {};
  const trimmedVendorName = formData.vendor_name.trim();
  const trimmedPhone = formData.phone_no.trim();
  const trimmedEmail = formData.email.trim();
  const trimmedTaxId = formData.tax_id.trim();
  const trimmedBranchNo = formData.branch_no.trim();
  const creditTermDays =
    (formData.credit_term_days as any) === '' ? 0 : Number(formData.credit_term_days || 0);

  if (!trimmedVendorName) {
    errors.vendor_name = "กรุณาระบุชื่อเจ้าหนี้ / บริษัท";
  } else if (trimmedVendorName.length < 2) {
    errors.vendor_name = "ชื่อเจ้าหนี้ต้องมีอย่างน้อย 2 ตัวอักษร";
  }

  if (trimmedPhone && !/^0\d{8,9}$/.test(trimmedPhone)) {
    errors.phone_no = "เบอร์โทรศัพท์ต้องขึ้นต้นด้วย 0 และมี 9-10 หลัก";
  }

  if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = "รูปแบบอีเมลไม่ถูกต้อง";
  }

  if (!Number.isInteger(creditTermDays) || creditTermDays < 0) {
    errors.credit_term_days = "เครดิต (วัน) ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป";
  }

  if (trimmedTaxId && !/^\d{13}$/.test(trimmedTaxId)) {
    errors.tax_id = "เลขประจำตัวผู้เสียภาษีต้องมี 13 หลัก";
  }

  if (formData.org_type === "branch" && !trimmedBranchNo) {
    errors.branch_no = "กรุณาระบุหมายเลขสาขา";
  }

  return errors;
};

export const validateFinanceCompanyForm = (
  formData: FinanceCompanyFormData,
): FinanceFormErrors => {
  const errors: FinanceFormErrors = {};
  const trimmedCode = formData.financeCode.trim();
  const trimmedName = formData.financeName.trim();
  const trimmedPhone = formData.phone.trim();
  const trimmedTaxId = formData.taxId.trim();
  const trimmedBranch = (formData.branch || "").trim();

  if (!trimmedCode) {
    errors.financeCode = "กรุณาระบุรหัสไฟแนนซ์";
  }

  if (!trimmedName) {
    errors.financeName = "กรุณาระบุชื่อไฟแนนซ์";
  }

  if (!trimmedPhone) {
    errors.phone = "กรุณาระบุเบอร์โทร";
  } else if (!/^0\d{8,9}$/.test(trimmedPhone)) {
    errors.phone = "เบอร์โทรศัพท์ต้องขึ้นต้นด้วย 0 และมี 9-10 หลัก";
  }

  if (trimmedTaxId && !/^\d{13}$/.test(trimmedTaxId)) {
    errors.taxId = "เลขประจำตัวผู้เสียภาษีต้องมี 13 หลัก";
  }

  if (formData.organizationType === "branch" && !trimmedBranch) {
    errors.branch = "กรุณาระบุรหัสสาขา";
  }

  if (formData.commissionCalculationMethod === "fix-years") {
    if (!formData.fixYears) {
      errors.fixYears = "กรุณากรอกจำนวนปีคงที่";
    } else if (!Number.isInteger(formData.fixYears) || formData.fixYears <= 0) {
      errors.fixYears = "จำนวนปีคงที่ต้องเป็นจำนวนเต็มมากกว่า 0";
    }
  }

  return errors;
};
