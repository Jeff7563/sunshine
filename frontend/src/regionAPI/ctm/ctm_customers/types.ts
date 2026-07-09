export interface CtmCustomerRecord {
  og_prefixes_company_id?: any; // auto-injected
  id: number;
  customer_code: string;
  customer_type: string;
  full_name: string;
  first_name: string;
  last_name: string;
  name_prefix: string;
  customer_group: string;
  customer_grade: string;
  card_type: string;
  card_number?: string;
  tax_id?: string;
  nationality: string;
  director_name: string;
  company_type: string;
  id_card_picture?: string;
  updated_by: string;
  gps: any;
  created_at: string;
  updated_at: string;
}

export type CtmCustomer = CtmCustomerRecord;

export interface CtmCustomerMutationInputRecord {
  customer_code: string;
  customer_type: string;
  full_name: string;
  first_name: string;
  last_name: string;
  name_prefix: string;
  customer_group: string;
  customer_grade: string;
  card_type: string;
  card_number?: string;
  tax_id?: string;
  nationality: string;
  director_name: string;
  company_type: string;
  id_card_picture?: string;
  updated_by: string;
  gps: any;
}

export type CtmCustomerMutationInput = CtmCustomerMutationInputRecord;

export interface CustomerListQuery {
  customer_code?: string;
}

export interface UploadPhotoUpsertPayload {
  file_name: string;
  mime_type: string;
  image_base64: string;
}

export type UploadPhotoRequest = UploadPhotoUpsertPayload;

