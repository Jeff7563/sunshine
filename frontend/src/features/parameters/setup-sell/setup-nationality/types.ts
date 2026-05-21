export interface NationalityFormData {
	nationality_name: string;
	is_active?: boolean;
}

export interface NationalityResult extends NationalityFormData {
	id: number;
}

export type NationalityItem = NationalityResult;

