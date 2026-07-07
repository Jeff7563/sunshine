// RegionAPI: Type definitions
// File: qrmc/type_of_repair/types.ts

export interface TypeOfRepair {
  type_of_repair_id: number;
  type_of_repair_code: string;
  type_of_repair_name: string;
}

export interface TypeOfRepairInput {
  type_of_repair_code: string;
  type_of_repair_name: string;
}
