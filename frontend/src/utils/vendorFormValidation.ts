import type { VendorCompanyFormData } from "../features/parameters/setup-company/vendor-companies/types";

export type VendorFormErrors = Partial<Record<keyof VendorCompanyFormData, string>>;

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

  if (
    !Number.isInteger(formData.credit_term_days) ||
    formData.credit_term_days < 0
  ) {
    errors.credit_term_days = "เครดิต (วัน) ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป";
  }

  if (trimmedTaxId && !/^\d{13}$/.test(trimmedTaxId)) {
    errors.tax_id = "เลขประจำตัวผู้เสียภาษีต้องมี 13 หลัก";
  }

  if (formData.org_type === "BRANCH" && !trimmedBranchNo) {
    errors.branch_no = "กรุณาระบุหมายเลขสาขา";
  }

  return errors;
};
