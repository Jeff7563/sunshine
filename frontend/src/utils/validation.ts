import { z } from "zod";

// ==================== Reusable Core Validation Rules (Fixed & Clean) ====================
const THAI_CHAR_REGEX = /[ก-ฺเ-๏]/;
const DIGITS_ONLY_REGEX = /^\d+$/;
const PASSPORT_NUMBER_REGEX = /^[A-Za-z0-9]+$/;
const ALIEN_CARD_REGEX = /^(?:\d{13}|[A-Za-z]{1,2}\d{6,8})$/;

const requiredText = (message: string) => z.string().trim().min(1, message);

const requiredDigitText = (
  requiredMessage: string,
  invalidMessage: string,
  maxLengthMessage?: string,
  maxLength?: number,
) => {
  let schema = requiredText(requiredMessage).regex(
    DIGITS_ONLY_REGEX,
    invalidMessage,
  );

  if (typeof maxLength === "number" && maxLengthMessage) {
    schema = schema.max(maxLength, maxLengthMessage);
  }

  return schema;
};

// 1. กฎสำหรับ เบอร์โทรศัพท์ (บังคับกรอก)
export const requiredPhoneNumber = z
  .string()
  .min(1, "กรุณาระบุเบอร์โทรศัพท์")
  .max(10, "เบอร์โทรศัพท์ต้องไม่เกิน 10 หลัก")
  .regex(DIGITS_ONLY_REGEX, "กรอกได้แค่ตัวเลขเท่านั้น")
  .startsWith("0", "เบอร์โทรศัพท์ต้องเริ่มต้นด้วยเลข 0"); // แก้ไขตรงนี้ให้ถูกต้องตามมาตรฐาน Zod

// 2. กฎสำหรับ เบอร์โทรศัพท์ (ไม่บังคับกรอก - รองรับทั้งค่าว่าง สตริงว่าง และ undefined)
const optionalPhoneNumber = z
  .string()
  .optional()
  .or(z.literal(""))
  .refine(
    (val) => !val || val === "" || DIGITS_ONLY_REGEX.test(val),
    "กรอกได้แค่ตัวเลขเท่านั้น",
  )
  .refine(
    (val) => !val || val === "" || val.length <= 10,
    "เบอร์โทรศัพท์ต้องไม่เกิน 10 หลัก",
  )
  .refine(
    (val) => !val || val === "" || val.startsWith("0"),
    "เบอร์โทรศัพท์ต้องเริ่มต้นด้วยเลข 0",
  );

// 3. กฎสำหรับ เลขประจำตัวผู้เสียภาษี (ไม่บังคับกรอก - รองรับสตริงว่าง)
const optionalTaxId = z
  .string()
  .optional()
  .or(z.literal(""))
  .refine(
    (val) => !val || val === "" || DIGITS_ONLY_REGEX.test(val),
    "กรอกได้แค่ตัวเลขเท่านั้น",
  );

// 4. กฎสำหรับ อีเมล (บังคับกรอก และห้ามมีภาษาไทย)
const requiredEmail = z
  .string()
  .min(1, "กรุณาระบุอีเมล")
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "รูปแบบอีเมลไม่ถูกต้อง")
  .refine((val) => !THAI_CHAR_REGEX.test(val), {
    message: "อีเมลต้องไม่มีพยัญชนะหรือสระภาษาไทย",
  });

// 5. กฎสำหรับ อีเมล (ไม่บังคับกรอก - เป็นค่าว่างได้ แต่ถ้ากรอกต้องถูกต้องและไม่มีภาษาไทย)
const optionalEmail = z
  .string()
  .optional()
  .or(z.literal(""))
  .refine(
    (val) => !val || val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
    "รูปแบบอีเมลไม่ถูกต้อง",
  )
  .refine((val) => !val || val === "" || !THAI_CHAR_REGEX.test(val), {
    message: "อีเมลต้องไม่มีพยัญชนะหรือสระภาษาไทย",
  });

// ==================== Form Schemas (เรียกใช้งานกฎส่วนกลาง) ====================

// 1. User Form Schema
export const userFormSchema = z.object({
  citizenId: z
    .string()
    .min(1, "กรุณาระบุเลขบัตรประชาชน")
    .max(13, "เลขบัตรประชาชนต้องไม่เกิน 13 หลัก")
    .regex(DIGITS_ONLY_REGEX, "กรอกได้แค่ตัวเลขเท่านั้น"),
  phoneNumber: requiredPhoneNumber,
  taxId: z
    .string()
    .min(1, "กรุณาระบุเลขประจำตัวผู้เสียภาษี")
    .regex(DIGITS_ONLY_REGEX, "กรอกได้แค่ตัวเลขเท่านั้น"),
  email: requiredEmail,
});
export type UserFormData = z.infer<typeof userFormSchema>;

// 2. Company Profile Form Schema
export const companyProfileSchema = z.object({
  // license_key: z.string().min(1, "กรุณาระบุ License Key"),
  company_name: z.string().min(1, "กรุณาระบุชื่อบริษัท"),
  phone_number: requiredPhoneNumber,
  address_line: z.string().optional(),
  tax_id: optionalTaxId,
  email: requiredEmail,
  is_active: z.boolean(),
});
export type CompanyProfileFormData = z.infer<typeof companyProfileSchema>;

// 3. Insurance Company Form Schema
export const insuranceCompanySchema = z.object({
  insurverse_company_code: z.string().min(1, "กรุณาระบุรหัสบริษัท"),
  insurverse_company_name: z.string().min(1, "กรุณาระบุชื่อบริษัท"),
  insurverse_address_line1: z.string().optional(),
  insurverse_address_line2: z.string().optional(),
  insurverse_phone_number1: optionalPhoneNumber,
  insurverse_phone_number2: optionalPhoneNumber,
  insurverse_tax_id: optionalTaxId,
  insurverse_organization_type: z.enum(["HQ", "BRANCH"]),
  insurverse_branch_no: z.string().optional(),
  insurverse_commission_compulsory_pct: z.number().optional(),
  insurverse_commission_insurance_pct: z.number().optional(),
  insurverse_commission_insurance_sales_pct: z.number().optional(),
  insurverse_commission_compulsory_sales_pct: z.number().optional(),
  insurverse_remark: z.string().optional(),
  insurverse_is_active: z.boolean(),
});
export type InsuranceCompanyFormData = z.infer<typeof insuranceCompanySchema>;

// 4. Finance Company Form Schema
export const financeCompanySchema = z.object({
  financeCode: z.string().min(1, "กรุณาระบุรหัสไฟแนนซ์"),
  financeName: z.string().min(1, "กรุณาระบุชื่อไฟแนนซ์"),
  address1: z.string().optional(),
  address2: z.string().optional(),
  phone: requiredPhoneNumber,
  email: requiredEmail,
  financeCommission: z.number().optional(),
  compulsoryInsuranceCommission: z.number().optional(),
  salesStaffCommission: z.number().optional(),
  compulsoryInsuranceSalesStaffCommission: z.number().optional(),
  debtorAccountCode: z.string().optional(),
  taxId: optionalTaxId,
  organizationType: z.enum(["head-office", "branch"]),
  branch: z.string().optional(),
  commissionCalculationMethod: z.enum(["installment-years", "fix-years"]),
  fixYears: z.number().optional(),
  isActive: z.boolean(),
});
export type FinanceCompanyFormData = z.infer<typeof financeCompanySchema>;

// 5. Customer Group Form Schema
export const customerGroupSchema = z.object({
  group_code: z.string().min(1, "กรุณาระบุรหัสกลุ่ม"),
  group_name: z.string().min(1, "กรุณาระบุชื่อกลุ่ม"),
  discount: z
    .number()
    .finite("ส่วนลดต้องเป็นตัวเลข")
    .min(0, "ส่วนลดต้องไม่ต่ำกว่า 0")
    .max(100, "ส่วนลดต้องไม่เกิน 100")
    .optional(),
  is_active: z.boolean(),
});
export type CustomerGroupFormData = z.infer<typeof customerGroupSchema>;

// 6.1 VAT Type Form Schema
export const vatTypeSchema = z.object({
  code: z.string().trim().min(1, "กรุณาระบุรหัสประเภท VAT"),
  name: z.string().trim().min(1, "กรุณาระบุชื่อประเภท VAT"),
  is_active: z.boolean(),
});
export type VatTypeFormData = z.infer<typeof vatTypeSchema>;

// 6. Vendor Company Form Schema
export const vendorCompanySchema = z.object({
  vendor_name: z.string().min(1, "กรุณาระบุชื่อเจ้าหนี้/บริษัท"),
  address: z.string().optional(),
  phone_no: requiredPhoneNumber,
  email: optionalEmail,
  credit_term_days: z.number().optional(),
  vendor_type: z.enum(["company", "individual"]),
  account_code: z.string().optional(),
  customer_ref_id: z.string().optional(),
  tax_id: optionalTaxId,
  org_type: z.enum(["head-office", "branch"]),
  branch_no: z.string().optional(),
  default_payment_method: z.string().min(1, "กรุณาระบุวิธีการชำระเงินหลัก"),
  remark: z.string().optional(),
  is_active: z.boolean(),
});
export type VendorCompanyFormData = z.infer<typeof vendorCompanySchema>;

// 7. Customer Profile (Person) Form Schema
export const customerProfilePersonSchema = z
  .object({
    customerCode: z.string().min(1, "กรุณาเลือกรหัสลูกค้า"),
    namePrefix: z.string().min(1, "กรุณาเลือกคำนำหน้า"),
    cardType: z.enum(["THAICARD", "PassportCARD", "AlienCARD"]),
    cardNumber: z.string().trim(),
    country: z.string().trim(),
    nationality: z.string().trim(),
    firstName: z.string().min(1, "กรุณาระบุชื่อ"),
    lastName: z.string().min(1, "กรุณาระบุนามสกุล"),
    customerGroup: z.string().min(1, "กรุณาเลือกกลุ่มลูกค้า"),
    customerGrade: z.string().min(1, "กรุณาเลือกเกรดลูกค้า"),
    birthday: z.string().min(1, "กรุณาระบุวันเดือนปีเกิด"),
    age: z.string().min(1, "กรุณาระบุอายุ"),
    cardIssuedDate: z.string().min(1, "กรุณาระบุวันที่ออกบัตร"),
    cardExpiryDate: z.string().min(1, "กรุณาระบุวันหมดอายุบัตร"),
    idCardAddress: z.string().min(1, "กรุณาระบุที่อยู่ตามบัตร"),
  })
  .superRefine((data, ctx) => {
    const idValue = data.cardNumber.trim();

    if (data.cardType === "THAICARD") {
      if (
        data.country &&
        data.country !== "Thailand" &&
        data.country !== "ไทย"
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["country"],
          message: "บัตรประชาชนต้องมีประเทศเป็นประเทศไทย",
        });
      }

      if (!data.nationality) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["nationality"],
          message: "กรุณาเลือกสัญชาติ",
        });
      } else if (data.nationality !== "ไทย") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["nationality"],
          message: "บัตรประชาชนต้องมีสัญชาติเป็นไทย",
        });
      }

      if (!idValue) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cardNumber"],
          message: "กรุณาระบุเลขบัตรประชาชน",
        });
        return;
      }

      if (!/^\d{13}$/.test(idValue)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cardNumber"],
          message: "เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก",
        });
        return;
      }
    }

    if (data.cardType === "PassportCARD") {
      if (
        !data.country ||
        data.country === "Thailand" ||
        data.country === "ไทย"
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["country"],
          message: "กรุณาเลือกประเทศ",
        });
      }

      if (!data.nationality) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["nationality"],
          message: "กรุณาเลือกสัญชาติ",
        });
      }

      if (!idValue) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cardNumber"],
          message: "กรุณาระบุเลขพาสปอร์ต",
        });
        return;
      }

      if (!PASSPORT_NUMBER_REGEX.test(idValue)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cardNumber"],
          message: "เลขพาสปอร์ตต้องเป็นตัวอักษรอังกฤษและตัวเลขเท่านั้น",
        });
      }
    }

    if (data.cardType === "AlienCARD") {
      if (
        !data.country ||
        data.country === "Thailand" ||
        data.country === "ไทย"
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["country"],
          message: "กรุณาเลือกประเทศของบัตรต่างด้าว",
        });
      }

      if (!data.nationality) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["nationality"],
          message: "กรุณาเลือกสัญชาติ",
        });
      }

      if (!idValue) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cardNumber"],
          message: "กรุณาระบุเลขบัตรต่างด้าว",
        });
        return;
      }

      if (!ALIEN_CARD_REGEX.test(idValue)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cardNumber"],
          message:
            "เลขบัตรต่างด้าวไม่ถูกต้อง (รองรับ 13 หลัก หรือ A/AA ตามด้วยตัวเลข)",
        });
      }
    }
  });
export type CustomerProfilePersonFormData = z.infer<
  typeof customerProfilePersonSchema
>;

// 8. Customer Profile (Company) Form Schema
export const customerProfileCompanySchema = z
  .object({
    customerCode: z.string().min(1, "กรุณาเลือกรหัสลูกค้า"),
    taxId: requiredDigitText(
      "กรุณาระบุเลขประจำตัวผู้เสียภาษี",
      "กรอกได้แค่ตัวเลขเท่านั้น",
      "เลขประจำตัวผู้เสียภาษีต้องไม่เกิน 13 หลัก",
      13,
    ),
    fullName: z.string().min(1, "กรุณาระบุชื่อบริษัท / นิติบุคคล"),
    directorName: z.string().min(1, "กรุณาระบุชื่อกรรมการตามหนังสือรับรอง"),
    customerGroup: z.string().min(1, "กรุณาเลือกกลุ่มลูกค้า"),
    customerGrade: z.string().min(1, "กรุณาเลือกเกรดลูกค้า"),
    idCardAddress: z.string().min(1, "กรุณาระบุที่อยู่บริษัท / นิติบุคคล"),
    contactPerson: z.string().min(1, "กรุณาระบุชื่อผู้ติดต่อ"),
    phone: requiredPhoneNumber,
    email: optionalEmail,
    companyType: z.string().min(1, "กรุณาเลือกประเภทบริษัท"),
    organizationType: z.enum(["head-office", "branch"]),
    branchCode: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.organizationType === "branch" && !data.branchCode?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["branchCode"],
        message: "กรุณาระบุรหัสสาขา",
      });
    }
  });
export type CustomerProfileCompanyFormData = z.infer<
  typeof customerProfileCompanySchema
>;

export const customerProfileCrmSchema = z.object({
  educationLevel: requiredText("กรุณาเลือกระดับการศึกษา"),
  email1: optionalEmail,
  residenceType: requiredText("กรุณาเลือกลักษณะที่อยู่อาศัย"),
  workplaceName: requiredText("กรุณาระบุชื่อสถานที่ทำงาน"),
  jobTitle: requiredText("กรุณาระบุตำแหน่ง"),
  maritalStatus: requiredText("กรุณาเลือกสถานะภาพสมรส"),
  childrenCount: requiredText("กรุณาระบุจำนวนบุตร"),
  driverLicenseNo: requiredText("กรุณาระบุเลขที่ใบขับขี่"),
  familyIncome: requiredText("กรุณาระบุรายได้/ครอบครัว"),
  spouseFirstName: requiredText("กรุณาระบุชื่อคู่สมรส"),
  spouseLastName: requiredText("กรุณาระบุนามสกุลคู่สมรส"),
  spouseIdCard: requiredDigitText(
    "กรุณาระบุเลขที่บัตรประชาชนคู่สมรส",
    "กรอกได้แค่ตัวเลขเท่านั้น",
    "เลขที่บัตรประชาชนต้องไม่เกิน 13 หลัก",
    13,
  ),
  intendedBrand: requiredText("กรุณาเลือกยี่ห้อรถ"),
  intendedModel: requiredText("กรุณาเลือกรุ่นรถ"),
  intendedVariant: requiredText("กรุณาเลือกแบบรถ"),
  intendedExteriorColor: requiredText("กรุณาเลือกสีภายนอก"),
  intendedInteriorColor: requiredText("กรุณาเลือกสีภายใน"),
  intendedRoofColor: requiredText("กรุณาเลือกสีหลังคา"),
  bookingDate: requiredText("กรุณาระบุวันที่จอง"),
  purchaseDate: requiredText("กรุณาระบุวันที่ซื้อ"),
  accessories: z.string().optional(),
  crmRemark: z.string().optional(),
});
export type CustomerProfileCrmFormData = z.infer<
  typeof customerProfileCrmSchema
>;

export const customerProfileAddressSchema = z
  .object({
    addressType: requiredText("กรุณาเลือกการใช้งานที่อยู่"),
    houseNo: requiredText("กรุณาระบุบ้านเลขที่"),
    soi: z.string().optional(),
    road: z.string().optional(),
    village: requiredText("กรุณาระบุหมู่บ้าน / หมู่ที่"),
    tambonName: requiredText("กรุณาเลือกตำบล"),
    amphurName: requiredText("กรุณาเลือกอำเภอ"),
    provinceName: requiredText("กรุณาเลือกจังหวัด"),
    zipCode: requiredDigitText(
      "กรุณาระบุรหัสไปรษณีย์",
      "รหัสไปรษณีย์ต้องเป็นตัวเลขเท่านั้น",
      "รหัสไปรษณีย์ต้องไม่เกิน 5 หลัก",
      5,
    ),
    phone: requiredPhoneNumber,
    remarks: z.string().optional(),
    lat: z.number().nullable(),
    lng: z.number().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.addressType === "mailing") {
      if (data.lat === null || data.lng === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["lat"],
          message: "กรุณาระบุพิกัด GPS",
        });
      }
    }
  });
export type CustomerProfileAddressFormData = z.infer<
  typeof customerProfileAddressSchema
>;

// 9. Account Receivable Setup Form Schema
export const arSetupSchema = z.object({
  id: z.number().optional(),
  branch_code: z.string().min(1, "กรุณาระบุสาขา"),
  sales_type: z.string().min(1, "กรุณาระบุประเภทการขาย"),
  contract_no: z.string().optional(),
  customer_code: z.string().min(1, "กรุณาระบุรหัสลูกค้า"),
  payment_for: z.string().optional(),
  ref_deposit_no: z.string().optional(),
  reason_credit_note: z.string().optional(),
  ar_date: z.string().min(1, "กรุณาระบุวันที่ตั้งหนี้"),
  due_date: z.string().min(1, "กรุณาระบุวันครบกำหนดชำระ"),
  chassis_no: z.string().optional(),
  customer_name: z.string().min(1, "กรุณาระบุชื่อ-นามสกุล"),
  details: z.string().optional(),
  amount: z.number().min(0, "จำนวนเงินต้องไม่ติดลบ"),
  doc_no: z.string().optional(),
  doc_type: z.enum(["1", "2", "3"]),
  sale_category: z.enum(["1", "2"]),
  ref_doc_no: z.string().optional(),
  tax_inv_no: z.string().optional(),
  tax_inv_date: z.string().optional(),
  tax_rate: z.number().optional(),
  amount_before_tax: z.number().optional(),
  vat_amount: z.number().optional(),
  total_amount_with_tax: z.number().optional(),
});
export type ARSetupFormData = z.infer<typeof arSetupSchema>;

// ==================== Global Validation Function ====================

/**
 * ฟังก์ชันกลางสำหรับรัน Validate ได้ทุก Schema
 */
export const validateForm = (
  schema: z.ZodSchema,
  data: unknown,
): Record<string, string> => {
  const result = schema.safeParse(data);

  if (!result.success) {
    const errors: Record<string, string> = {};
    result.error.issues.forEach((error) => {
      if (error.path.length > 0) {
        const fieldName = error.path[0] as string;
        if (!errors[fieldName]) {
          errors[fieldName] = error.message;
        }
      }
    });
    return errors;
  }

  return {};
};
