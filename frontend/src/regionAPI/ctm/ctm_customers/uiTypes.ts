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

export type {
  ThaiTambon,
  CustomerAddress,
  CustomerAddressOrderKey,
  CustomerAddressOrderItem,
} from './useCustomerAddressForm';

import type { CtmPartyTypeRecord } from '@/regionAPI/ctm';

export type CustomerEntityTab = CtmPartyTypeRecord['code'];
