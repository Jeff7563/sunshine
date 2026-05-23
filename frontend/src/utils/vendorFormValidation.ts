import { z } from "zod";

// =============================================================================
// Vendor Company Validation
// =============================================================================

export const vendorCompanySchema = z
  .object({
    vendor_name: z
      .string()
      .min(1, { message: "กรุณาระบุชื่อเจ้าหนี้ / บริษัท" })
      .min(2, { message: "ชื่อเจ้าหนี้ต้องมีอย่างน้อย 2 ตัวอักษร" })
      .transform((val) => val.trim()),

    phone_no: z
      .string()
      .transform((val) => val.trim())
      .refine((val) => !val || /^0\d{8,9}$/.test(val), {
        message: "เบอร์โทรศัพท์ต้องขึ้นต้นด้วย 0 และมี 9-10 หลัก",
      }),

    email: z
      .string()
      .transform((val) => val.trim())
      .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
        message: "รูปแบบอีเมลไม่ถูกต้อง",
      }),

    credit_term_days: z
      .number({
        required_error: "กรุณาระบุวันเครดิต",
        invalid_type_error: "เครดิต (วัน) ต้องเป็นตัวเลข",
      })
      .int({ message: "เครดิต (วัน) ต้องเป็นจำนวนเต็ม" })
      .nonnegative({ message: "เครดิต (วัน) ต้องมากกว่าหรือเท่ากับ 0" })
      .default(0),

    tax_id: z
      .string()
      .transform((val) => val.trim())
      .refine((val) => !val || /^\d{13}$/.test(val), {
        message: "เลขประจำตัวผู้เสียภาษีต้องมี 13 หลัก",
      }),

    org_type: z.enum(["head-office", "branch"]),

    branch_no: z
      .string()
      .transform((val) => val.trim())
      .refine(
        (val, ctx) => {
          if (ctx.parent.org_type === "branch" && !val) {
            return false;
          }
          return true;
        },
        {
          message: "กรุณาระบุหมายเลขสาขา",
          path: ["branch_no"],
        },
      ),

    address: z.string().default(""),
    vendor_type: z.enum(["goods", "service", "goods_service"]).default("goods"),
    account_code: z.string().default(""),
    customer_ref_id: z.string().default(""),
    default_payment_method: z
      .enum(["cash", "transfer", "cheque", "credit"])
      .default("cash"),
    remark: z.string().default(""),
    is_active: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    // Cross-field validation: branch_no required when org_type is "branch"
    if (data.org_type === "branch" && !data.branch_no) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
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
    financeCode: z
      .string()
      .min(1, { message: "กรุณาระบุรหัสไฟแนนซ์" })
      .transform((val) => val.trim()),

    financeName: z
      .string()
      .min(1, { message: "กรุณาระบุชื่อไฟแนนซ์" })
      .transform((val) => val.trim()),

    phone: z
      .string()
      .min(1, { message: "กรุณาระบุเบอร์โทร" })
      .transform((val) => val.trim())
      .refine((val) => /^0\d{8,9}$/.test(val), {
        message: "เบอร์โทรศัพท์ต้องขึ้นต้นด้วย 0 และมี 9-10 หลัก",
      }),

    taxId: z
      .string()
      .transform((val) => val.trim())
      .refine((val) => !val || /^\d{13}$/.test(val), {
        message: "เลขประจำตัวผู้เสียภาษีต้องมี 13 หลัก",
      }),

    organizationType: z.enum(["head-office", "branch"]),

    branch: z
      .string()
      .optional()
      .transform((val) => val?.trim()),

    commissionCalculationMethod: z.enum([
      "installment-years",
      "fix-years",
    ]),

    fixYears: z
      .number({
        invalid_type_error: "จำนวนปีคงที่ต้องเป็นตัวเลข",
      })
      .int({ message: "จำนวนปีคงที่ต้องเป็นจำนวนเต็ม" })
      .positive({ message: "จำนวนปีคงที่ต้องมากกว่า 0" })
      .optional()
      .nullable(),

    address1: z.string().default(""),
    address2: z.string().default(""),
    financeCommission: z.number().default(0),
    compulsoryInsuranceCommission: z.number().default(0),
    salesStaffCommission: z.number().default(0),
    compulsoryInsuranceSalesStaffCommission: z.number().default(0),
    debtorAccountCode: z.string().default(""),
    isActive: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    // Cross-field validation: fixYears required when commissionCalculationMethod is "fix-years"
    if (
      data.commissionCalculationMethod === "fix-years" &&
      (data.fixYears === undefined || data.fixYears === null)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "กรุณากรอกจำนวนปีคงที่",
        path: ["fixYears"],
      });
    }

    // Cross-field validation: branch required when organizationType is "branch"
    if (data.organizationType === "branch" && !data.branch) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "กรุณาระบุรหัสสาขา",
        path: ["branch"],
      });
    }
  });

export type FinanceCompanyFormData = z.infer<typeof financeCompanySchema>;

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

export type VendorFormErrors = Partial<Record<keyof VendorCompanyFormData, string>>;
export type FinanceFormErrors = Partial<Record<keyof FinanceCompanyFormData, string>>;

/**
 * Validate vendor company form using Zod schema.
 * Returns an object with field-level error messages, or empty if valid.
 */
export const validateVendorForm = (
  formData: Partial<VendorCompanyFormData>,
): VendorFormErrors => {
  const result = vendorCompanySchema.safeParse(formData);
  if (result.success) {
    return {};
  }
  return result.error.flatten().fieldErrors as VendorFormErrors;
};

/**
 * Validate finance company form using Zod schema.
 * Returns an object with field-level error messages, or empty if valid.
 */
export const validateFinanceCompanyForm = (
  formData: Partial<FinanceCompanyFormData>,
): FinanceFormErrors => {
  const result = financeCompanySchema.safeParse(formData);
  if (result.success) {
    return {};
  }
  return result.error.flatten().fieldErrors as FinanceFormErrors;
};

/**
 * Safely parse vendor company form data using Zod schema.
 * Returns { success, data, error } object.
 */
export const parseVendorForm = (formData: unknown) =>
  vendorCompanySchema.safeParse(formData);

/**
 * Safely parse finance company form data using Zod schema.
 * Returns { success, data, error } object.
 */
export const parseFinanceForm = (formData: unknown) =>
  financeCompanySchema.safeParse(formData);