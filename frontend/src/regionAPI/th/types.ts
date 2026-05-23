// RegionAPI: Type definitions
// File: th\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

export interface ThGeography {
	id: number;
	name: string;
}

export interface ThProvince {
	id: number;
	name_th: string;
	name_en: string;
	geography_id: number;
}

export interface ThAmphure {
	id: number;
	name_th: string;
	name_en: string;
	province_id: number;
}

export interface ThDistrict {
	id: number;
	zip_code: string;
	name_th: string;
	name_en: string;
	amphure_id: number;
}

export interface ThTambon {
	tambon_code: string;
	tambon_name: string;
	amphur_code: string;
	amphur_name: string;
	province_code: string;
	province_name: string;
	zip_code: string;
}
