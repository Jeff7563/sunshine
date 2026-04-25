export type VendorType = 'goods' | 'service' | 'goods-service';
export type PaymentMethod = 'cash' | 'transfer' | 'cheque' | 'credit';
export type OrgType = 'head-office' | 'branch';

export interface VendorCompany {
  id: number;
  vendorId: string;
  vendorName: string;
  address: string;
  phoneNo: string;
  email: string;
  creditTermDays: number;
  vendorType: VendorType;
  accountCode: string;
  customerRefId: string;
  taxId: string;
  orgType: OrgType;
  branchNo: string;
  defaultPaymentMethod: PaymentMethod;
  remark: string;
  isActive: boolean;
}

export interface VendorCompanyFormData {
  vendorId: string;
  vendorName: string;
  address: string;
  phoneNo: string;
  email: string;
  creditTermDays: number;
  vendorType: VendorType;
  accountCode: string;
  customerRefId: string;
  taxId: string;
  orgType: OrgType;
  branchNo: string;
  defaultPaymentMethod: PaymentMethod;
  remark: string;
  isActive: boolean;
}
