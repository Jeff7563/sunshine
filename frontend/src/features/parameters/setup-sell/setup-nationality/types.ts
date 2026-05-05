export interface NationalityFormData {
	nationality_name: string;
}

export interface NationalityResult extends NationalityFormData {
	id: number;
}

export type NationalityItem = NationalityResult;

