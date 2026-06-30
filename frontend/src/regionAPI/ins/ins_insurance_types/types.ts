export interface InsInsuranceTypeRecord {
  id: number;
  insurance_type_code: string;
  insurance_type_name: string;
  insurance_remark?: string;
  insurance_is_active: boolean;
}

export interface InsInsuranceTypeUpsertPayload {
  insurance_type_code: string;
  insurance_type_name: string;
  insurance_remark?: string;
  insurance_is_active?: boolean;
}
