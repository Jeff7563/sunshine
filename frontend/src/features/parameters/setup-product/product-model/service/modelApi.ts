import type {
	ModelApiPayload,
	ModelApiResponse,
	ModelFormData,
	ModelItem,
} from '../types';
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';

const mapModelFromApi = (item: ModelApiResponse): ModelItem => ({
	model_id: item.model_id,
	model_name: item.model_name,
	secondary_model_name: item.secondary_model_name ?? '',
	brand_id: item.brand_id,
	brand_name: item.brand?.brand_name,
	remark: item.remark ?? '',
	model_year: item.model_year,
	isActive: item.is_active,
	is_active: item.is_active,
});

const mapPayloadToApi = (form: ModelFormData, brandId: number): ModelApiPayload => ({
	model_name: form.model_name,
	secondary_model_name: form.secondary_model_name,
	brand_id: brandId,
	model_year: form.model_year,
	remark: form.remark,
	is_active: form.is_active,
});

export const modelApi = {
	getAll: async (): Promise<ModelItem[]> => {
		try {
			const res = await fetch(`${API_URL}/products/models`, {
				headers: getHeaders(),
			});

			if (!res.ok) {
				throw new Error(await parseError(res, 'Failed to fetch product models'));
			}

			const data = (await res.json()) as ModelApiResponse[];
			return data.length > 0 ? data.map(mapModelFromApi) : [];
		} catch (error) {
			console.warn('Backend unavailable, returning empty product model list');
			return [];
		}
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

export default modelApi;


