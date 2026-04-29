import type {
	ProductTypeApiPayload,
	ProductTypeApiResponse,
	ProductTypeFormData,
	ProductTypeItem,
} from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');

const getHeaders = (): HeadersInit => {
	const token = localStorage.getItem('token');
	return {
		'Content-Type': 'application/json',
		...(token ? { Authorization: `Bearer ${token}` } : {}),
	};
};

const mapTypeFromApi = (item: ProductTypeApiResponse): ProductTypeItem => ({
	id: item.category_id,
	code: `CAT-${item.category_id}`,
	name: item.category_name,
	note: item.remark ?? '',
	isActive: item.is_active,
});

const mapPayloadToApi = (form: ProductTypeFormData): ProductTypeApiPayload => ({
	category_name: form.name,
	remark: form.note,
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

export const typeApi = {
	getAll: async (): Promise<ProductTypeItem[]> => {
		const res = await fetch(`${API_URL}/products/categories`, {
			headers: getHeaders(),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch product types'));
		}

		const data = (await res.json()) as ProductTypeApiResponse[];
		return data.map(mapTypeFromApi);
	},

	getById: async (id: number): Promise<ProductTypeItem> => {
		const res = await fetch(`${API_URL}/products/categories/${id}`, {
			headers: getHeaders(),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch product type'));
		}

		const data = (await res.json()) as ProductTypeApiResponse;
		return mapTypeFromApi(data);
	},

	create: async (form: ProductTypeFormData): Promise<ProductTypeItem> => {
		const payload = mapPayloadToApi(form);
		const res = await fetch(`${API_URL}/products/categories`, {
			method: 'POST',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to create product type'));
		}

		const data = (await res.json()) as ProductTypeApiResponse;
		return mapTypeFromApi(data);
	},

	update: async (id: number, form: ProductTypeFormData): Promise<ProductTypeItem> => {
		const payload = mapPayloadToApi(form);
		const res = await fetch(`${API_URL}/products/categories/${id}`, {
			method: 'PUT',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to update product type'));
		}

		const data = (await res.json()) as ProductTypeApiResponse;
		return mapTypeFromApi(data);
	},

	delete: async (id: number): Promise<void> => {
		const res = await fetch(`${API_URL}/products/categories/${id}`, {
			method: 'DELETE',
			headers: getHeaders(),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to delete product type'));
		}
	},
};

export default typeApi;
