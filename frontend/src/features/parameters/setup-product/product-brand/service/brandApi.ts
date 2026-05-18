import type {
	BrandApiPayload,
	BrandApiResponse,
	BrandFormData,
	BrandItem,
} from '../types';
import { MOCK_BRANDS } from '@/mocks/parameters';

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
	brand_id: item.brand_id,
	brand_name: item.brand_name,
	remark: item.remark ?? '',
	isActive: item.is_active,
	is_active: item.is_active,
});

const mapPayloadToApi = (form: BrandFormData, _categoryId: number): BrandApiPayload => ({
	brand_name: form.brand_name,
	remark: form.remark,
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

export const brandApi = {
	getAll: async (): Promise<BrandItem[]> => {
		try {
			const res = await fetch(`${API_URL}/products/brands`, {
				headers: getHeaders(),
			});

			if (!res.ok) {
				throw new Error(await parseError(res, 'Failed to fetch product brands'));
			}

			const data = (await res.json()) as BrandApiResponse[];
			return data.length > 0 ? data.map(mapBrandFromApi) : (MOCK_BRANDS as any);
		} catch (error) {
			console.warn('Backend unavailable, using MOCK_BRANDS');
			return MOCK_BRANDS as any;
		}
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
