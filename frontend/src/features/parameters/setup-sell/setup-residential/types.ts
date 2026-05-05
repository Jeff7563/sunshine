export interface ResidentialTypeFormData {
	residential_type_code: string;
	residential_type_description: string;
	score: number | '';
}

export interface ResidentialTypeResult {
	residential_type_code: string;
	residential_type_description: string;
	score: number;
}

export type ResidentialTypeItem = ResidentialTypeResult;
