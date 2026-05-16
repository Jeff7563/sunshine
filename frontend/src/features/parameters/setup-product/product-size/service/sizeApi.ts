import type { SizeApiPayload, SizeApiResponse, SizeFormData, SizeItem } from '../types';
import { MOCK_SIZES } from '@/mocks/parameters';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');

const getHeaders = (): HeadersInit => {
	const token = localStorage.getItem('token');
	return {
		'Content-Type': 'application/json',
		...(token ? { Authorization: `Bearer ${token}` } : {}),
	};
};

const mapSizeFromApi = (item: SizeApiResponse): SizeItem => ({
	size_id: item.size_id,
	size_cc: item.size_cc,
	remark: item.remark ?? '',
});

const mapPayloadToApi = (form: SizeFormData): SizeApiPayload => ({
	size_cc: form.size_cc,
	remark: form.remark,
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

export const sizeApi = {
	getAll: async (): Promise<SizeItem[]> => {
		try {
			const res = await fetch(`${API_URL}/products/sizes`, { headers: getHeaders() });
			if (!res.ok) {
				throw new Error(await parseError(res, 'Failed to fetch engine sizes'));
			}

			const data = (await res.json()) as SizeApiResponse[];
			return data.length > 0 ? data.map(mapSizeFromApi) : (MOCK_SIZES as any);
		} catch (error) {
			console.warn('Backend unavailable, using MOCK_SIZES');
			return MOCK_SIZES as any;
		}
	},

	getById: async (id: number): Promise<SizeItem> => {
		const res = await fetch(`${API_URL}/products/sizes/${id}`, { headers: getHeaders() });
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch engine size'));
		}

		const data = (await res.json()) as SizeApiResponse;
		return mapSizeFromApi(data);
	},

	create: async (form: SizeFormData): Promise<SizeItem> => {
		const payload = mapPayloadToApi(form);
		const res = await fetch(`${API_URL}/products/sizes`, {
			method: 'POST',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to create engine size'));
		}

		const data = (await res.json()) as SizeApiResponse;
		return mapSizeFromApi(data);
	},

	update: async (id: number, form: SizeFormData): Promise<SizeItem> => {
		const payload = mapPayloadToApi(form);
		const res = await fetch(`${API_URL}/products/sizes/${id}`, {
			method: 'PUT',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to update engine size'));
		}

		const data = (await res.json()) as SizeApiResponse;
		return mapSizeFromApi(data);
	},

	delete: async (id: number): Promise<void> => {
		const res = await fetch(`${API_URL}/products/sizes/${id}`, {
			method: 'DELETE',
			headers: getHeaders(),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to delete engine size'));
		}
	},
};

export default sizeApi;
