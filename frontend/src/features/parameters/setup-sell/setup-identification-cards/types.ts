export interface IdentificationCardFormData {
  card_name: string;
  is_active?: boolean;
}

export interface IdentificationCardResult extends IdentificationCardFormData {
  id: number;
}

export type IdentificationCardItem = IdentificationCardResult;

export interface CreateIdentificationCardRequest {
  card_name: string;
  is_active?: boolean;
}

export interface UpdateIdentificationCardRequest {
  card_name: string;
  is_active?: boolean;
}
