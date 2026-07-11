export interface InsInsuranceTypeRecord {
  ins_insurance_types_id: number;
  insurance_type_code: string;
  insurance_type_name: string;
  insurance_remark?: string;
  insurance_is_active: boolean;
  insurance_created_by?: string;
  insurance_updated_by?: string;
}

export type InsInsuranceType = InsInsuranceTypeRecord;

export interface InsInsuranceTypeUpsertPayload {
  insurance_type_code: string;
  insurance_type_name: string;
  insurance_remark?: string;
  insurance_is_active?: boolean;
}

export type InsInsuranceTypeUpsertRequest = InsInsuranceTypeUpsertPayload;

export interface InsInsuranceTypeResponse {
  ins_insurance_types_id: number;
  insurance_type_code: string;
  insurance_type_name: string;
  insurance_remark?: string;
  insurance_is_active: boolean;
  insurance_created_by?: string;
  insurance_updated_by?: string;
}


