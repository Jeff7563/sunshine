// Re-export all customer profile types from regionAPI
export type {
  CustomerType,
  OrganizationType,
  CompanyType,
  CustomerProfileFormFields,
  CustomerProfileForm,
  CustomerProfileApiResponse,
  CustomerProfile,
  CustomerProfileItem,
  CreditHistoryRecord,
  // address types
  ThaiTambon,
  CustomerAddress,
  CustomerAddressOrderKey,
  CustomerAddressOrderItem,
} from '@/regionAPI/ctm/ctm_customers';

import type { CtmPartyTypeRecord } from '@/regionAPI/ctm';

export type CustomerEntityTab = CtmPartyTypeRecord['code'];
export type CustomerProfileTab = 'history' | 'address' | 'salesInfo';

export interface PersonSearchFields {
  cardNumber: string;
  firstName: string;
  lastName: string;
  customerGroup: string;
  customerGrade: string;
}

export interface CompanySearchFields {
  taxId: string;
  companyName: string;
  directorName: string;
  customerGroup: string;
  customerGrade: string;
}
