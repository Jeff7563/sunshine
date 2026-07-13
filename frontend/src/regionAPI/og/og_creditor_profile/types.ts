// ทั้งสามตัวเป็น code จากตาราง lookup ใน DB ไม่ใช่ enum ที่ fix ไว้ในโค้ด
// อย่า union ค่าตายตัว ไม่งั้นเพิ่มประเภทใหม่ใน DB แล้ว TS จะตีตกก่อนถึง backend
export type CreditorType = string;
export type OrganizationType = string;
export type DefaultPaymentMethod = string;

export interface CreditorProfile {
  id: number;
  creditorType: CreditorType;
  creditorName: string;
  address: string;
  phone: string;
  email: string;
  creditDays: number;
  discount: number;
  accountCode: string;
  debtorAccountCode: string;
  taxId: string;
  organizationType: OrganizationType;
  branch?: string;
  defaultPaymentMethod: DefaultPaymentMethod;
}

export interface CreditorProfileFormData {
  creditorType: CreditorType;
  creditorName: string;
  address: string;
  phone: string;
  email: string;
  creditDays: number;
  discount: number;
  accountCode: string;
  debtorAccountCode: string;
  taxId: string;
  organizationType: OrganizationType;
  branch?: string;
  defaultPaymentMethod: DefaultPaymentMethod;
}
