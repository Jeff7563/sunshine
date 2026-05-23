import { z } from "zod";

// =============================================================================
// Regular Expression Constants
// =============================================================================

const PHONE_REGEX = /^0\d{8,9}$/;
const TAX_ID_REGEX = /^\d{13}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// =============================================================================
// Reusable Sub-Schemas
// =============================================================================

const requiredPhoneSchema = z // 🔴 บังคับกรอก (ต้องมีค่าและรูปแบบถูกต้อง)
  .string()
  .min(1, { message: "กรุณาระบุเบอร์โทรศัพท์" })
  .transform((val) => val.trim())
  .refine((val) => PHONE_REGEX.test(val), {
    message: "เบอร์โทรศัพท์ต้องขึ้นต้นด้วย 0 และมี 9-10 หลัก",
  });

const optionalPhoneSchema = z // 🟢 ไม่บังคับกรอก (เว้นว่างได้ แต่ถ้ากรอกต้องถูกตามรูปแบบ)
  .string()
  .default("")
  .transform((val) => val.trim())
  .refine((val) => !val || PHONE_REGEX.test(val), {
    message: "เบอร์โทรศัพท์ต้องขึ้นต้นด้วย 0 และมี 9-10 หลัก",
  });

const optionalTaxIdSchema = z // 🟢 ไม่บังคับกรอก (เว้นว่างได้ แต่ถ้ากรอกต้องมี 13 หลัก)
  .string()
  .default("")
  .transform((val) => val.trim())
  .refine((val) => !val || TAX_ID_REGEX.test(val), {
    message: "เลขประจำตัวผู้เสียภาษีต้องมี 13 หลัก",
  });

// =============================================================================
// Validation Helper Functions
// =============================================================================

function createValidationWrapper<T extends z.ZodType>(
  schema: T,
): (formData: unknown) => Partial<Record<keyof z.infer<T>, string>> {
  return (formData: unknown) => {
    const result = schema.safeParse(formData);
    if (result.success) {
      return {};
    }
    return result.error.issues.reduce<Partial<Record<keyof z.infer<T>, string>>>(
      (acc, issue) => {
        const field = issue.path[0] as keyof z.infer<T>;
        if (field) {
          acc[field] = issue.message;
        }
        return acc;
      },
      {},
    );
  };
}

// =============================================================================
// Vendor Company Validation
// =============================================================================

export const vendorCompanySchema = z
  .object({
    vendor_name: z // 🔴 บังคับกรอก (ต้องไม่ว่างและยาว 2 ตัวอักษรขึ้นไป)
      .string()
      .transform((val) => val.trim())
      .refine((val) => val.length >= 2, {
        message: "ชื่อเจ้าหนี้ต้องมีอย่างน้อย 2 ตัวอักษร",
      }),

    phone_no: requiredPhoneSchema, // 🔴 บังคับกรอก

    email: z // 🟢 ไม่บังคับกรอก (เว้นว่างได้ ถ้ากรอกต้องถูก Format)
      .string()
      .default("")
      .transform((val) => val.trim())
      .refine((val) => !val || EMAIL_REGEX.test(val), {
        message: "รูปแบบอีเมลไม่ถูกต้อง",
      }),

    credit_term_days: z // 🟢 ไม่บังคับกรอก (มีค่าเริ่มต้นเป็น 0)
      .number({
        message: "เครดิต (วัน) ต้องเป็นตัวเลข",
      })
      .int({ message: "เครดิต (วัน) ต้องเป็นจำนวนเต็ม" })
      .nonnegative({ message: "เครดิต (วัน) ต้องมากกว่าหรือเท่ากับ 0" })
      .default(0),

    tax_id: optionalTaxIdSchema, // 🟢 ไม่บังคับกรอก

    org_type: z.enum(["head-office", "branch"]).optional(), // 🟢 ไม่บังคับกรอก (เลือกหรือไม่เลือกก็ได้)

    branch_no: z // 🟡 บังคับกรอกเฉพาะเมื่อ org_type เป็น "branch"
      .string()
      .default("")
      .transform((val) => val.trim())
      .optional(),

    address: z // 🟢 ไม่บังคับกรอก (ถ้าว่างจะส่งค่าเป็นสตริงว่าง "")
      .string()
      .default("")
      .transform((val) => val.trim()),

    vendor_type: z // 🟢 ไม่บังคับกรอก (ถ้าไม่เลือก จะมีค่าเริ่มต้นเป็น "company")
      .enum(["goods", "service", "goods_service", "company", "individual"])
      .default("company"),

    account_code: z // 🟢 ไม่บังคับกรอก (ถ้าว่างจะส่งค่าเป็นสตริงว่าง "")
      .string()
      .default("")
      .transform((val) => val.trim()),

    customer_ref_id: z // 🟢 ไม่บังคับกรอก (ถ้าว่างจะส่งค่าเป็นสตริงว่าง "")
      .string()
      .default("")
      .transform((val) => val.trim()),

    default_payment_method: z // 🟢 ไม่บังคับกรอก (ถ้าไม่เลือก จะมีค่าเริ่มต้นเป็น "cash")
      .enum(["cash", "transfer", "cheque", "credit"])
      .default("cash"),

    remark: z // 🟢 ไม่บังคับกรอก (ถ้าว่างจะส่งค่าเป็นสตริงว่าง "")
      .string()
      .default("")
      .transform((val) => val.trim()),

    is_active: z.boolean().default(true), // 🟢 ไม่บังคับกรอก (มีค่าเริ่มต้นเป็น true)
  })
  .superRefine((data, ctx) => {
    // ตรวจสอบเงื่อนไขพ่วง: ถ้าเลือกประเภทเป็นสาขา ต้องบังคับกรอกเลขสาขา
    if (data.org_type === "branch" && !data.branch_no) {
      ctx.addIssue({
        code: "custom",
        message: "กรุณาระบุหมายเลขสาขา",
        path: ["branch_no"],
      });
    }
  });

export type VendorCompanyFormData = z.infer<typeof vendorCompanySchema>;

// =============================================================================
// Finance Company Validation
// =============================================================================

export const financeCompanySchema = z
  .object({
    financeCode: z // 🔴 บังคับกรอก (ห้ามว่าง)
      .string()
      .min(1, { message: "กรุณาระบุรหัสไฟแนนซ์" })
      .transform((val) => val.trim()),

    financeName: z // 🔴 บังคับกรอก (ห้ามว่าง)
      .string()
      .min(1, { message: "กรุณาระบุชื่อไฟแนนซ์" })
      .transform((val) => val.trim()),

    phone: requiredPhoneSchema, // 🔴 บังคับกรอก

    taxId: optionalTaxIdSchema, // 🟢 ไม่บังคับกรอก

    organizationType: z.enum(["head-office", "branch"]), // 🔴 บังคับเลือก (ต้องเลือกอย่างใดอย่างหนึ่ง)

    branch: z // 🟡 บังคับกรอกเฉพาะเมื่อ organizationType เป็น "branch"
      .string()
      .default("")
      .transform((val) => val.trim())
      .optional(),

    commissionCalculationMethod: z.enum(["installment-years", "fix-years"]), // 🔴 บังคับเลือก

    fixYears: z // 🟡 บังคับกรอกเฉพาะเมื่อ commissionCalculationMethod เป็น "fix-years"
      .number({
        message: "จำนวนปีคงที่ต้องเป็นตัวเลข",
      })
      .int({ message: "จำนวนปีคงที่ต้องเป็นจำนวนเต็ม" })
      .positive({ message: "จำนวนปีคงที่ต้องมากกว่า 0" })
      .optional()
      .nullable(),

    address1: z // 🟢 ไม่บังคับกรอก (ถ้าว่างจะส่งค่าเป็นสตริงว่าง "")
      .string()
      .default("")
      .transform((val) => val.trim()),

    address2: z // 🟢 ไม่บังคับกรอก (ถ้าว่างจะส่งค่าเป็นสตริงว่าง "")
      .string()
      .default("")
      .transform((val) => val.trim()),

    financeCommission: z.number().default(0), // 🟢 ไม่บังคับกรอก (มีค่าเริ่มต้นเป็น 0)
    compulsoryInsuranceCommission: z.number().default(0), // 🟢 ไม่บังคับกรอก (มีค่าเริ่มต้นเป็น 0)
    salesStaffCommission: z.number().default(0), // 🟢 ไม่บังคับกรอก (มีค่าเริ่มต้นเป็น 0)
    compulsoryInsuranceSalesStaffCommission: z.number().default(0), // 🟢 ไม่บังคับกรอก (มีค่าเริ่มต้นเป็น 0)

    debtorAccountCode: z // 🟢 ไม่บังคับกรอก (ถ้าว่างจะส่งค่าเป็นสตริงว่าง "")
      .string()
      .default("")
      .transform((val) => val.trim()),

    isActive: z.boolean().default(true), // 🟢 ไม่บังคับกรอก (มีค่าเริ่มต้นเป็น true)
  })
  .superRefine((data, ctx) => {
    // ตรวจสอบเงื่อนไขพ่วง 1: ถ้าคิดคอมมิชชันแบบปีคงที่ ต้องกรอกจำนวนปีคงที่
    if (
      data.commissionCalculationMethod === "fix-years" &&
      (data.fixYears === undefined || data.fixYears === null)
    ) {
      ctx.addIssue({
        code: "custom",
        message: "กรุณากรอกจำนวนปีคงที่",
        path: ["fixYears"],
      });
    }

    // ตรวจสอบเงื่อนไขพ่วง 2: ถ้าเป็นประเภทสาขา ต้องกรอกรหัสสาขา
    if (data.organizationType === "branch" && !data.branch) {
      ctx.addIssue({
        code: "custom",
        message: "กรุณาระบุรหัสสาขา",
        path: ["branch"],
      });
    }
  });

export type FinanceCompanyFormData = z.infer<typeof financeCompanySchema>;

// =============================================================================
// Company Profile Validation
// =============================================================================

export const companyProfileSchema = z.object({
  license_key: z // 🔴 บังคับกรอก
    .string()
    .min(1, { message: "กรุณาระบุ License Key" })
    .transform((val) => val.trim()),

  company_name: z // 🔴 บังคับกรอก
    .string()
    .min(1, { message: "กรุณาระบุชื่อบริษัท" })
    .transform((val) => val.trim()),

  phone_number: requiredPhoneSchema, // 🔴 บังคับกรอก

  email: z // 🔴 บังคับกรอก (ต้องกรอกและรูปแบบต้องถูกต้อง)
    .string()
    .min(1, { message: "กรุณาระบุ E-mail" })
    .transform((val) => val.trim())
    .refine((val) => EMAIL_REGEX.test(val), {
      message: "รูปแบบอีเมลไม่ถูกต้อง",
    }),

  address_line: z // 🟢 ไม่บังคับกรอก (ถ้าว่างจะส่งค่าเป็นสตริงว่าง "")
    .string()
    .default("")
    .transform((val) => val.trim()),

  tax_id: optionalTaxIdSchema, // 🟢 ไม่บังคับกรอก
});

export type CompanyProfileFormData = z.infer<typeof companyProfileSchema>;

// =============================================================================
// Customer Group Validation
// =============================================================================

export const customerGroupSchema = z.object({
  group_code: z // 🔴 บังคับกรอก
    .string()
    .min(1, { message: "กรุณาระบุรหัสกลุ่ม" })
    .transform((val) => val.trim()),

  group_name: z // 🔴 บังคับกรอก
    .string()
    .min(1, { message: "กรุณาระบุชื่อกลุ่ม" })
    .transform((val) => val.trim()),

  discount: z.number().default(0), // 🟢 ไม่บังคับกรอก (มีค่าเริ่มต้นเป็น 0)
  is_active: z.boolean().default(true), // 🟢 ไม่บังคับกรอก (มีค่าเริ่มต้นเป็น true)
});

export type CustomerGroupFormData = z.infer<typeof customerGroupSchema>;

// =============================================================================
// Insurance Company Validation
// =============================================================================

export const insuranceCompanySchema = z
  .object({
    insurverse_company_code: z // 🔴 บังคับกรอก
      .string()
      .min(1, { message: "กรุณาระบุรหัสบริษัท" })
      .transform((val) => val.trim()),

    insurverse_company_name: z // 🔴 บังคับกรอก
      .string()
      .min(1, { message: "กรุณาระบุชื่อบริษัท" })
      .transform((val) => val.trim()),

    insurverse_address_line1: z // 🟢 ไม่บังคับกรอก (ถ้าว่างจะส่งค่าเป็นสตริงว่าง "")
      .string()
      .default("")
      .transform((val) => val.trim()),

    insurverse_address_line2: z // 🟢 ไม่บังคับกรอก (ถ้าว่างจะส่งค่าเป็นสตริงว่าง "")
      .string()
      .default("")
      .transform((val) => val.trim()),

    insurverse_phone_number1: optionalPhoneSchema, // 🟢 ไม่บังคับกรอก

    insurverse_phone_number2: optionalPhoneSchema, // 🟢 ไม่บังคับกรอก

    insurverse_tax_id: optionalTaxIdSchema, // 🟢 ไม่บังคับกรอก

    insurverse_organization_type: z.enum(["head-office", "branch"]), // 🔴 บังคับเลือก

    insurverse_branch_no: z // 🟡 บังคับกรอกเฉพาะเมื่อ insurverse_organization_type เป็น "branch"
      .string()
      .default("")
      .transform((val) => val.trim()),

    insurverse_commission_insurance_pct: z.number().default(0), // 🟢 ไม่บังคับกรอก (มีค่าเริ่มต้นเป็น 0)
    insurverse_commission_compulsory_pct: z.number().default(0), // 🟢 ไม่บังคับกรอก (มีค่าเริ่มต้นเป็น 0)
    insurverse_commission_insurance_sales_pct: z.number().default(0), // 🟢 ไม่บังคับกรอก (มีค่าเริ่มต้นเป็น 0)
    insurverse_commission_compulsory_sales_pct: z.number().default(0), // 🟢 ไม่บังคับกรอก (มีค่าเริ่มต้นเป็น 0)

    insurverse_remark: z // 🟢 ไม่บังคับกรอก (ถ้าว่างจะส่งค่าเป็นสตริงว่าง "")
      .string()
      .default("")
      .transform((val) => val.trim()),

    insurverse_is_active: z.boolean().default(true), // 🟢 ไม่บังคับกรอก (มีค่าเริ่มต้นเป็น true)
  })
  .superRefine((data, ctx) => {
    // ตรวจสอบเงื่อนไขพ่วง: ถ้าเป็นประเภทสาขา ต้องกรอกหมายเลขสาขาของบริษัทประกันด้วย
    if (
      data.insurverse_organization_type === "branch" &&
      !data.insurverse_branch_no
    ) {
      ctx.addIssue({
        code: "custom",
        message: "กรุณาระบุหมายเลขสาขา",
        path: ["insurverse_branch_no"],
      });
    }
  });

export type InsuranceCompanyFormData = z.infer<typeof insuranceCompanySchema>;

// =============================================================================
// Utility Functions
// =============================================================================

export const sanitizePhoneInput = (value: string): string => {
  const digitsOnly = value.replace(/\D/g, "").slice(0, 10);
  if (!digitsOnly) return "";
  if (digitsOnly.startsWith("0")) return digitsOnly;
  return `0${digitsOnly.slice(0, 9)}`;
};

export const sanitizeDigits = (value: string, maxLength: number): string =>
  value.replace(/\D/g, "").slice(0, maxLength);

// =============================================================================
// Validation Wrappers (for backward compatibility)
// =============================================================================

export type VendorFormErrors = Partial<
  Record<keyof VendorCompanyFormData, string>
>;
export type FinanceFormErrors = Partial<
  Record<keyof FinanceCompanyFormData, string>
>;
export type CompanyProfileFormErrors = Partial<
  Record<keyof CompanyProfileFormData, string>
>;
export type CustomerGroupFormErrors = Partial<
  Record<keyof CustomerGroupFormData, string>
>;
export type InsuranceCompanyFormErrors = Partial<
  Record<keyof InsuranceCompanyFormData, string>
>;

export const validateVendorForm =
  createValidationWrapper(vendorCompanySchema);
export const validateFinanceCompanyForm =
  createValidationWrapper(financeCompanySchema);
export const validateCompanyProfileForm =
  createValidationWrapper(companyProfileSchema);
export const validateCustomerGroupForm =
  createValidationWrapper(customerGroupSchema);
export const validateInsuranceCompanyForm =
  createValidationWrapper(insuranceCompanySchema);

// =============================================================================
// Parse Functions
// =============================================================================

export const parseVendorForm = (formData: unknown) =>
  vendorCompanySchema.safeParse(formData);
export const parseFinanceForm = (formData: unknown) =>
  financeCompanySchema.safeParse(formData);
export const parseCompanyProfileForm = (formData: unknown) =>
  companyProfileSchema.safeParse(formData);
export const parseCustomerGroupForm = (formData: unknown) =>
  customerGroupSchema.safeParse(formData);
export const parseInsuranceCompanyForm = (formData: unknown) =>
  insuranceCompanySchema.safeParse(formData);