// Motorcycles Feature Types
export interface Motorcycle {
  motorcycle_id: number;
  model_id: number;
  type_id: number;
  coler_id: number;
  year: number;
  license_plate?: string;
  cc: number;
  Model?: MotorcycleModel;
  Type?: MotorcycleType;
  Coler?: MotorcycleColor;
  Brand?: MotorcycleBrand;
}

export interface MotorcycleModel {
  model_id: number;
  model_name: string;
  brand_id: number;
}

export interface MotorcycleBrand {
  brand_id: number;
  brand_name: string;
}

export interface MotorcycleType {
  type_id: number;
  type_name: string;
}

export interface MotorcycleColor {
  coler_id: number;
  coler_name: string;
}

export type MotorcycleColer = MotorcycleColor;

export interface MotorcycleFormData {
  model_id: number;
  type_id: number;
  coler_id: number;
  year: number;
  license_plate?: string;
  cc: number;
}

export interface MotorcycleSearchParams {
  page?: number;
  limit?: number;
  brand_id?: number;
  type_id?: number;
  coler_id?: number;
  year?: number;
  search?: string;
}