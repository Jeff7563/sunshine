import type {
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';
	GradeApiPayload,
	GradeApiResponse,
	GradeFormData,
	GradeItem,
} from '../types';

const mapGradeFromApi = (item: GradeApiResponse): GradeItem => ({
	grade_id: item.grade_id,
	grade_name: item.grade_name,
	grade_description: item.grade_description ?? '',
	isActive: item.is_active,
	is_active: item.is_active,
});

const mapPayloadToApi = (form: GradeFormData): GradeApiPayload => ({
	grade_name: form.grade_name,
	grade_description: form.grade_description,
	is_active: form.is_active,
});

export const gradesApi = {
	getAll: async (): Promise<GradeItem[]> => {
		const res = await fetch(`${API_URL}/products/groups`, {
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch product grades'));
		}

		const data = (await res.json()) as GradeApiResponse[];
		return data.map(mapGradeFromApi);
	},

	getById: async (id: number): Promise<GradeItem> => {
		const res = await fetch(`${API_URL}/products/groups/${id}`, {
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch product grade'));
		}

		const data = (await res.json()) as GradeApiResponse;
		return mapGradeFromApi(data);
	},

	create: async (form: GradeFormData, categoryId: number): Promise<GradeItem> => {
		const payload = mapPayloadToApi(form, categoryId);
		const res = await fetch(`${API_URL}/products/groups`, {
			method: 'POST',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to create product grade'));
		}

		const data = (await res.json()) as GradeApiResponse;
		return mapGradeFromApi(data);
	},

	update: async (id: number, form: GradeFormData, categoryId: number): Promise<GradeItem> => {
		const payload = mapPayloadToApi(form, categoryId);
		const res = await fetch(`${API_URL}/products/groups/${id}`, {
			method: 'PUT',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to update product grade'));
		}

		const data = (await res.json()) as GradeApiResponse;
		return mapGradeFromApi(data);
	},

	delete: async (id: number): Promise<void> => {
		const res = await fetch(`${API_URL}/products/groups/${id}`, {
			method: 'DELETE',
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to delete product grade'));
		}
	},
};

export default gradesApi;


