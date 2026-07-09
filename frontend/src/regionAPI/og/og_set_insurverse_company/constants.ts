import { OgSetInsurverseCompanyUpsertPayload } from '@/regionAPI/og/og_set_insurverse_company/types';
import type { InsInsuranceTypeUpsertUpsertPayload } from '@/regionAPI/ins/ins_insurance_types/types';
import type { PdProductBrandUpsertPayload } from '@/regionAPI/pd/pd_product_brand/types';
import type { PdProductSubmodelUpsertPayload } from '@/regionAPI/pd/pd_product_submodel/types';
import type { OgSetInsurverseCompany, OgSetInsurverseCompanyRecord } from './types';

export const FORM_GRID =
  'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-5 items-start';

export const ORG_TYPE_OPTIONS = [
  { value: 'HQ', label: 'สำนักงานใหญ่' },
  { value: 'BRANCH', label: 'สาขา' },
];

export const SEARCH_FIELDS: (keyof OgSetInsurverseCompanyRecord)[] = [
  'insurance_type_code',
  'insurance_type_name',
  'insurverse_company_code',
  'insurverse_company_name',
  'brand_name',
  'submodel_name',
  'insurverse_remark',
];

export const INITIAL_FORM: OgSetInsurverseCompanyUpsertPayload = {
  insurance_type_id: undefined,
  insurance_type_code: '',
  insurance_type_name: '',
  insurverse_company_code: '',
  prefix_id: undefined,
  insurverse_company_name: '',
  insurverse_address_line1: '',
  insurverse_address_line2: '',
  insurverse_phone_number1: '',
  insurverse_phone_number2: '',
  insurverse_tax_id: '',
  insurverse_organization_type: 'HQ',
  insurverse_branch_no: '',
  insurverse_commission_insurance_pct: undefined,
  insurverse_commission_compulsory_pct: undefined,
  insurverse_commission_insurance_sales_pct: undefined,
  insurverse_commission_compulsory_sales_pct: undefined,
  insurverse_remark: '',
  brand_id: undefined,
  submodel_id: undefined,
  insurance_duration_days: undefined,
  insurance_activation_date: '',
  insurance_expiry_date: '',
  insurance_is_active: true,
};

export const DEFAULT_INSURANCE_TYPE_FORM: InsInsuranceTypeUpsertUpsertPayload = {
  insurance_type_code: '',
  insurance_type_name: '',
  insurance_is_active: true,
};

export const DEFAULT_BRAND_FORM: PdProductBrandUpsertPayload = {
  name: '',
  remark: '',
  is_active: true,
};

export const DEFAULT_SUBMODEL_FORM: PdProductSubmodelUpsertPayload = {
  submodel_name: '',
  model_id: 0,
  remark: '',
  is_active: true,
};
