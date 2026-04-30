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
	model_id: item.model_id,
	model_name: item.model_name,
	secondary_modal_name: item.secondary_modal_name ?? '',
	brand_id: item.brand_id,
	brand_name: item.brand?.brand_name,
	remark: item.remark ?? '',
	modal_year: item.modal_year,
	isActive: item.is_active,
	is_active: item.is_active,
});

const mapPayloadToApi = (form: ModelFormData, brandId: number): ModelApiPayload => ({
	model_name: form.model_name,
	secondary_modal_name: form.secondary_modal_name,
	brand_id: brandId,
	modal_year: form.modal_year,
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
