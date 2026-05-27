export interface VatItem {
  vat_id: number;
  vat_percentage: number;
  isActive?: boolean;
  is_active?: boolean;
}

export interface VatFormData {
  vat_percentage: number | '';
  is_active: boolean;
}

export interface VatApiResponse {
  vat_id: number;
  vat_percentage: number;
  is_active: boolean;
}

export interface VatApiPayload {
  vat_percentage: number;
  is_active: boolean;
}