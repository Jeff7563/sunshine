export interface TypeOfRepairRecord {
  type_of_repair_id: number;
  type_of_repair_code: string;
  type_of_repair_name: string;
}

export type TypeOfRepair = TypeOfRepairRecord;

export interface CreateTypeOfRepairRecord {
  type_of_repair_code: string;
  type_of_repair_name: string;
}

export type CreateTypeOfRepair = CreateTypeOfRepairRecord;

export interface UpdateTypeOfRepairRecord {
  type_of_repair_code?: string;
  type_of_repair_name?: string;
}

export type UpdateTypeOfRepair = UpdateTypeOfRepairRecord;

export interface TypeOfRepairResponse {
  type_of_repair_id: number;
  type_of_repair_code: string;
  type_of_repair_name: string;
}

