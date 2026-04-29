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
	id: item.group_id,
	gradeCode: item.account_code || `GRD-${item.group_id}`,
	gradeName: item.group_name,
	// Backend group schema does not include vehicle direction yet.
	vehicleDirection: 'inbound',
	// Backend group schema does not include description/remark for groups.
	description: '',
	isActive: item.is_active,
});

const mapPayloadToApi = (form: GradeFormData, categoryId: number): GradeApiPayload => ({
	group_name: form.gradeName,
	account_code: form.gradeCode,
	// UI grade form does not manage discount fields; send neutral defaults.
	discount_limit: 0,
	purchase_discount: 0,
	category_id: categoryId,
	is_active: form.isActive,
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
