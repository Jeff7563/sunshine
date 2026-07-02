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
  CustomerProfileTab,
  PersonSearchFields,
  CompanySearchFields,
} from './types';

import type { CtmPartyTypeRecord } from '@/regionAPI/ctm';

export type CustomerEntityTab = CtmPartyTypeRecord['code'];

export interface ThaiTambon {
  [key: string]: string;
  tambonCode: string;
  tambonName: string;
  amphurCode: string;
  amphurName: string;
  provinceCode: string;
  provinceName: string;
  zipCode: string;
}

export interface CustomerAddress {
  id: number;
  dbId?: number;
  addressType?: string;
  houseNo: string;
  soi: string;
  road: string;
  village: string;
  tambonCode: string;
  tambonName: string;
  amphurCode: string;
  amphurName: string;
  provinceCode: string;
  provinceName: string;
  zipCode: string;
  phone: string;
  phone2: string;
  email: string;
  remarks: string;
  lat: number | null;
  lng: number | null;
}

export type CustomerAddressOrderKey = string;

export interface CustomerAddressOrderItem {
  key: CustomerAddressOrderKey;
  label: string;
  addressId: number | null;
}
