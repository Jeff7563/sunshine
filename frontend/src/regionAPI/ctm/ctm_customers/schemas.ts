import { z } from 'zod';
import {
  ALIEN_CARD_REGEX,
  PASSPORT_NUMBER_REGEX,
  optionalEmail,
  requiredDigitText,
  requiredPhoneNumber,
  requiredText,
} from '@/utils/schemas/fields';

const isThailand = (country: string) => country === 'Thailand' || country === 'ไทย';

type CardValidationData = {
  cardType: 'THAICARD' | 'PassportCARD' | 'AlienCARD';
  cardNumber: string;
  country: string;
  nationality: string;
};

function validateThaiCard(data: CardValidationData, ctx: z.RefinementCtx) {
  const idValue = data.cardNumber.trim();

  if (data.country && !isThailand(data.country)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['country'],
      message: 'บัตรประชาชนต้องมีประเทศเป็นประเทศไทย',
    });
  }

  if (!data.nationality) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['nationality'],
      message: 'กรุณาเลือกสัญชาติ',
    });
  } else if (data.nationality !== 'ไทย') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['nationality'],
      message: 'บัตรประชาชนต้องมีสัญชาติเป็นไทย',
    });
  }

  if (!idValue) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['cardNumber'],
      message: 'กรุณาระบุเลขบัตรประชาชน',
    });
    return;
  }

  if (!/^\d{13}$/.test(idValue)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['cardNumber'],
      message: 'เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก',
    });
  }
}

function validatePassportCard(data: CardValidationData, ctx: z.RefinementCtx) {
  const idValue = data.cardNumber.trim();

  if (!data.country || isThailand(data.country)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['country'],
      message: 'กรุณาเลือกประเทศ',
    });
  }

  if (!data.nationality) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['nationality'],
      message: 'กรุณาเลือกสัญชาติ',
    });
  }

  if (!idValue) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['cardNumber'],
      message: 'กรุณาระบุเลขพาสปอร์ต',
    });
    return;
  }

  if (!PASSPORT_NUMBER_REGEX.test(idValue)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['cardNumber'],
      message: 'เลขพาสปอร์ตต้องเป็นตัวอักษรอังกฤษและตัวเลขเท่านั้น',
    });
  }
}

function validateAlienCard(data: CardValidationData, ctx: z.RefinementCtx) {
  const idValue = data.cardNumber.trim();

  if (!data.country || isThailand(data.country)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['country'],
      message: 'กรุณาเลือกประเทศของบัตรต่างด้าว',
    });
  }

  if (!data.nationality) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['nationality'],
      message: 'กรุณาเลือกสัญชาติ',
    });
  }

  if (!idValue) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['cardNumber'],
      message: 'กรุณาระบุเลขบัตรต่างด้าว',
    });
    return;
  }

  if (!ALIEN_CARD_REGEX.test(idValue)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['cardNumber'],
      message: 'เลขบัตรต่างด้าวไม่ถูกต้อง (รองรับ 13 หลัก หรือ A/AA ตามด้วยตัวเลข)',
    });
  }
}

function validateCardIdentity(data: CardValidationData, ctx: z.RefinementCtx) {
  switch (data.cardType) {
    case 'THAICARD':
      validateThaiCard(data, ctx);
      break;
    case 'PassportCARD':
      validatePassportCard(data, ctx);
      break;
    case 'AlienCARD':
      validateAlienCard(data, ctx);
      break;
  }
}

export const customerProfilePersonSchema = z
  .object({
    customerCode: z.string().min(1, 'กรุณาเลือกรหัสลูกค้า'),
    namePrefix: z.string().min(1, 'กรุณาเลือกคำนำหน้า'),
    cardType: z.enum(['THAICARD', 'PassportCARD', 'AlienCARD']),
    cardNumber: z.string().trim(),
    country: z.string().trim(),
    nationality: z.string().trim(),
    firstName: z.string().min(1, 'กรุณาระบุชื่อ'),
    lastName: z.string().min(1, 'กรุณาระบุนามสกุล'),
    customerGroup: z.string().min(1, 'กรุณาเลือกกลุ่มลูกค้า'),
    customerGrade: z.string().min(1, 'กรุณาเลือกเกรดลูกค้า'),
    birthday: z.string().min(1, 'กรุณาระบุวันเดือนปีเกิด'),
    age: z.string().min(1, 'กรุณาระบุอายุ'),
    cardIssuedDate: z.string().min(1, 'กรุณาระบุวันที่ออกบัตร'),
    cardExpiryDate: z.string().min(1, 'กรุณาระบุวันหมดอายุบัตร'),
    idCardAddress: z.string().min(1, 'กรุณาระบุที่อยู่ตามบัตร'),
  })
  .superRefine((data, ctx) => validateCardIdentity(data, ctx));

export type CustomerProfilePersonFormData = z.infer<typeof customerProfilePersonSchema>;

export const customerProfileCompanySchema = z
  .object({
    customerCode: z.string().min(1, 'กรุณาเลือกรหัสลูกค้า'),
    taxId: requiredDigitText(
      'กรุณาระบุเลขประจำตัวผู้เสียภาษี',
      'กรอกได้แค่ตัวเลขเท่านั้น',
      'เลขประจำตัวผู้เสียภาษีต้องไม่เกิน 13 หลัก',
      13,
    ),
    fullName: z.string().min(1, 'กรุณาระบุชื่อบริษัท / นิติบุคคล'),
    directorName: z.string().min(1, 'กรุณาระบุชื่อกรรมการตามหนังสือรับรอง'),
    customerGroup: z.string().min(1, 'กรุณาเลือกกลุ่มลูกค้า'),
    customerGrade: z.string().min(1, 'กรุณาเลือกเกรดลูกค้า'),
    idCardAddress: z.string().min(1, 'กรุณาระบุที่อยู่บริษัท / นิติบุคคล'),
    contactPerson: z.string().min(1, 'กรุณาระบุชื่อผู้ติดต่อ'),
    phone: requiredPhoneNumber,
    email: optionalEmail,
    companyType: z.string().min(1, 'กรุณาเลือกประเภทบริษัท'),
    organizationType: z.string().min(1, 'กรุณาระบุประเภทองค์กร'),
    branchCode: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const isBranch = data.organizationType?.toLowerCase() === 'branch' || data.organizationType?.includes('สาขา');
    if (isBranch && !data.branchCode?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['branchCode'],
        message: 'กรุณาระบุรหัสสาขา',
      });
    }
  });

export type CustomerProfileCompanyFormData = z.infer<typeof customerProfileCompanySchema>;

export const customerProfileCrmSchema = z.object({
  educationLevel: requiredText('กรุณาเลือกระดับการศึกษา'),
  email1: optionalEmail,
  residenceType: requiredText('กรุณาเลือกลักษณะที่อยู่อาศัย'),
  workplaceName: requiredText('กรุณาระบุชื่อสถานที่ทำงาน'),
  jobTitle: requiredText('กรุณาระบุตำแหน่ง'),
  maritalStatus: requiredText('กรุณาเลือกสถานะภาพสมรส'),
  childrenCount: requiredText('กรุณาระบุจำนวนบุตร'),
  driverLicenseNo: requiredText('กรุณาระบุเลขที่ใบขับขี่'),
  familyIncome: requiredText('กรุณาระบุรายได้/ครอบครัว'),
  spouseFirstName: requiredText('กรุณาระบุชื่อคู่สมรส'),
  spouseLastName: requiredText('กรุณาระบุนามสกุลคู่สมรส'),
  spouseIdCard: requiredDigitText(
    'กรุณาระบุเลขที่บัตรประชาชนคู่สมรส',
    'กรอกได้แค่ตัวเลขเท่านั้น',
    'เลขที่บัตรประชาชนต้องไม่เกิน 13 หลัก',
    13,
  ),
  intendedBrand: requiredText('กรุณาเลือกยี่ห้อรถ'),
  intendedModel: requiredText('กรุณาเลือกรุ่นรถ'),
  intendedVariant: requiredText('กรุณาเลือกแบบรถ'),
  intendedExteriorColor: requiredText('กรุณาเลือกสีภายนอก'),
  intendedInteriorColor: requiredText('กรุณาเลือกสีภายใน'),
  intendedRoofColor: requiredText('กรุณาเลือกสีหลังคา'),
  bookingDate: requiredText('กรุณาระบุวันที่จอง'),
  purchaseDate: requiredText('กรุณาระบุวันที่ซื้อ'),
  accessories: z.string().optional(),
  crmRemark: z.string().optional(),
});

export type CustomerProfileCrmFormData = z.infer<typeof customerProfileCrmSchema>;

export const customerProfileAddressSchema = z
  .object({
    addressType: requiredText('กรุณาเลือกการใช้งานที่อยู่'),
    houseNo: requiredText('กรุณาระบุบ้านเลขที่'),
    soi: z.string().optional(),
    road: z.string().optional(),
    village: requiredText('กรุณาระบุหมู่บ้าน / หมู่ที่'),
    tambonName: requiredText('กรุณาเลือกตำบล'),
    amphurName: requiredText('กรุณาเลือกอำเภอ'),
    provinceName: requiredText('กรุณาเลือกจังหวัด'),
    zipCode: requiredDigitText(
      'กรุณาระบุรหัสไปรษณีย์',
      'รหัสไปรษณีย์ต้องเป็นตัวเลขเท่านั้น',
      'รหัสไปรษณีย์ต้องไม่เกิน 5 หลัก',
      5,
    ),
    phone: requiredPhoneNumber,
    remarks: z.string().optional(),
    lat: z.number().nullable(),
    lng: z.number().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.addressType === 'mailing' && (data.lat === null || data.lng === null)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['lat'],
        message: 'กรุณาระบุพิกัด GPS',
      });
    }
  });

export type CustomerProfileAddressFormData = z.infer<typeof customerProfileAddressSchema>;
