import type {
	GradeApiPayload,
	GradeApiResponse,
	GradeFormData,
	GradeItem,
} from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');

const getHeaders = (): HeadersInit => {
	const token = localStorage.getItem('token');
	return {
		'Content-Type': 'application/json',
		...(token ? { Authorization: `Bearer ${token}` } : {}),
	};
};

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

const parseError = async (res: Response, fallbackMessage: string) => {
	try {
		const body = await res.json();
		if (typeof body?.error === 'string' && body.error.trim()) {
			return body.error;
		}
	} catch {
		// Ignore JSON parse errors and use fallback message.
	}
	return fallbackMessage;
};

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
