import type { SizeApiPayload, SizeApiResponse, SizeFormData, SizeItem } from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');

const getHeaders = (): HeadersInit => {
	const token = localStorage.getItem('token');
	return {
		'Content-Type': 'application/json',
		...(token ? { Authorization: `Bearer ${token}` } : {}),
	};
};

const mapSizeFromApi = (item: SizeApiResponse): SizeItem => ({
	id: item.size_id,
	size: item.size_name,
	note: item.remark ?? '',
	isActive: item.is_active,
});

const mapPayloadToApi = (form: SizeFormData): SizeApiPayload => ({
	size_name: form.size,
	is_active: form.isActive,
	// Engine size schema currently has no remark field; keep optional for compatibility.
	remark: form.note || undefined,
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
		const res = await fetch(`${API_URL}/products/sizes`, { headers: getHeaders() });
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch engine sizes'));
		}

		const data = (await res.json()) as SizeApiResponse[];
		return data.map(mapSizeFromApi);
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
