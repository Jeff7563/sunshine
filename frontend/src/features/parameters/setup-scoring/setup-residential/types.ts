export interface ResidentialTypeFormData {
	residential_type_code: string;
	residential_type_description: string;
	score: number | '';
	is_active?: boolean;
}

export interface ResidentialTypeResult {
	id?: number | string;
	residential_type_code: string;
	residential_type_description: string;
	score: number;
	is_active?: boolean;
}

export type ResidentialTypeItem = ResidentialTypeResult;
