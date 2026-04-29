import type {
	BrandApiPayload,
	BrandApiResponse,
	BrandFormData,
	BrandItem,
} from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');

const getHeaders = (): HeadersInit => {
	const token = localStorage.getItem('token');
	return {
		'Content-Type': 'application/json',
		...(token ? { Authorization: `Bearer ${token}` } : {}),
	};
};

const mapBrandFromApi = (item: BrandApiResponse): BrandItem => ({
	id: item.brand_id,
	brandCode: item.brand_code,
	brandName: item.brand_name,
	note: '',
	isActive: item.is_active,
});

const mapPayloadToApi = (form: BrandFormData, categoryId: number): BrandApiPayload => ({
	category_id: categoryId,
	brand_code: form.brandCode,
	brand_name: form.brandName,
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

export const brandApi = {
	getAll: async (): Promise<BrandItem[]> => {
		const res = await fetch(`${API_URL}/products/brands`, {
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch product brands'));
		}

		const data = (await res.json()) as BrandApiResponse[];
		return data.map(mapBrandFromApi);
	},

	getById: async (id: number): Promise<BrandItem> => {
		const res = await fetch(`${API_URL}/products/brands/${id}`, {
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch product brand'));
		}

		const data = (await res.json()) as BrandApiResponse;
		return mapBrandFromApi(data);
	},

	create: async (form: BrandFormData, categoryId: number): Promise<BrandItem> => {
		const payload = mapPayloadToApi(form, categoryId);
		const res = await fetch(`${API_URL}/products/brands`, {
			method: 'POST',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to create product brand'));
		}

		const data = (await res.json()) as BrandApiResponse;
		return mapBrandFromApi(data);
	},

	update: async (id: number, form: BrandFormData, categoryId: number): Promise<BrandItem> => {
		const payload = mapPayloadToApi(form, categoryId);
		const res = await fetch(`${API_URL}/products/brands/${id}`, {
			method: 'PUT',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to update product brand'));
		}

		const data = (await res.json()) as BrandApiResponse;
		return mapBrandFromApi(data);
	},

	delete: async (id: number): Promise<void> => {
		const res = await fetch(`${API_URL}/products/brands/${id}`, {
			method: 'DELETE',
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to delete product brand'));
		}
	},
};

export default brandApi;
