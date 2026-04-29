import type {
	ModelApiPayload,
	ModelApiResponse,
	ModelFormData,
	ModelItem,
} from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');

const getHeaders = (): HeadersInit => {
	const token = localStorage.getItem('token');
	return {
		'Content-Type': 'application/json',
		...(token ? { Authorization: `Bearer ${token}` } : {}),
	};
};

const mapModelFromApi = (item: ModelApiResponse): ModelItem => ({
	id: item.model_id,
	modelCode: `MDL-${item.model_id}`,
	modelName: item.model_name,
	brand: item.brand?.brand_name || `Brand #${item.brand_id}`,
	note: item.remark ?? '',
	isActive: item.is_active,
	parentModel: null,
});

const mapPayloadToApi = (form: ModelFormData, brandId: number): ModelApiPayload => ({
	model_name: form.modelName,
	brand_id: brandId,
	// UI model form does not manage model year yet.
	model_year: new Date().getFullYear(),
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

export const modalApi = {
	getAll: async (): Promise<ModelItem[]> => {
		const res = await fetch(`${API_URL}/products/models`, {
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch product models'));
		}

		const data = (await res.json()) as ModelApiResponse[];
		return data.map(mapModelFromApi);
	},

	getById: async (id: number): Promise<ModelItem> => {
		const res = await fetch(`${API_URL}/products/models/${id}`, {
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch product model'));
		}

		const data = (await res.json()) as ModelApiResponse;
		return mapModelFromApi(data);
	},

	create: async (form: ModelFormData, brandId: number): Promise<ModelItem> => {
		const payload = mapPayloadToApi(form, brandId);
		const res = await fetch(`${API_URL}/products/models`, {
			method: 'POST',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to create product model'));
		}

		const data = (await res.json()) as ModelApiResponse;
		return mapModelFromApi(data);
	},

	update: async (id: number, form: ModelFormData, brandId: number): Promise<ModelItem> => {
		const payload = mapPayloadToApi(form, brandId);
		const res = await fetch(`${API_URL}/products/models/${id}`, {
			method: 'PUT',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to update product model'));
		}

		const data = (await res.json()) as ModelApiResponse;
		return mapModelFromApi(data);
	},

	delete: async (id: number): Promise<void> => {
		const res = await fetch(`${API_URL}/products/models/${id}`, {
			method: 'DELETE',
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to delete product model'));
		}
	},
};

export default modalApi;
