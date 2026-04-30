import type {
	StyleApiPayload,
	StyleApiResponse,
	StyleFormData,
	StyleItem,
} from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');

const getHeaders = (): HeadersInit => {
	const token = localStorage.getItem('token');
	return {
		'Content-Type': 'application/json',
		...(token ? { Authorization: `Bearer ${token}` } : {}),
	};
};

const mapStyleFromApi = (item: StyleApiResponse): StyleItem => ({
	design_id: item.design_id,
	brand_name: item.brand_name,
	model_name: item.model_name,
	description: item.description ?? '',
	is_active: item.is_active,
});

const mapPayloadToApi = (form: StyleFormData): StyleApiPayload => ({
	brand_name: form.brand_name,
	model_name: form.model_name,
	description: form.description,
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

export const styleApi = {
	getAll: async (): Promise<StyleItem[]> => {
		const res = await fetch(`${API_URL}/products/styles`, {
			headers: getHeaders(),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch product styles'));
		}

		const data = (await res.json()) as StyleApiResponse[];
		return data.map(mapStyleFromApi);
	},

	getById: async (id: number): Promise<StyleItem> => {
		const res = await fetch(`${API_URL}/products/styles/${id}`, {
			headers: getHeaders(),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch product style'));
		}

		const data = (await res.json()) as StyleApiResponse;
		return mapStyleFromApi(data);
	},

	create: async (form: StyleFormData): Promise<StyleItem> => {
		const payload = mapPayloadToApi(form);
		const res = await fetch(`${API_URL}/products/styles`, {
			method: 'POST',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to create product style'));
		}

		const data = (await res.json()) as StyleApiResponse;
		return mapStyleFromApi(data);
	},

	update: async (id: number, form: StyleFormData): Promise<StyleItem> => {
		const payload = mapPayloadToApi(form);
		const res = await fetch(`${API_URL}/products/styles/${id}`, {
			method: 'PUT',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to update product style'));
		}

		const data = (await res.json()) as StyleApiResponse;
		return mapStyleFromApi(data);
	},

	delete: async (id: number): Promise<void> => {
		const res = await fetch(`${API_URL}/products/styles/${id}`, {
			method: 'DELETE',
			headers: getHeaders(),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to delete product style'));
		}
	},
};

export default styleApi;
