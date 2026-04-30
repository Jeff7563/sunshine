import type {
	PriceApiCreateIds,
	PriceApiPayload,
	PriceApiResponse,
	PriceFormData,
	PriceItem,
} from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');

const getHeaders = (): HeadersInit => {
	const token = localStorage.getItem('token');
	return {
		'Content-Type': 'application/json',
		...(token ? { Authorization: `Bearer ${token}` } : {}),
	};
};

const mapPriceFromApi = (item: PriceApiResponse): PriceItem => ({
	price_config_id: item.price_config_id,
	cond_name: item.condition?.cond_name || `Condition #${item.cond_id}`,
	brand_id: item.brand_id,
	model_id: item.model_id,
	design_id: item.design_id,
	color_id: item.color_id,
	size_id: item.size_id,
	cost_exclude_vat: Number(item.cost_exclude_vat || 0),
	sale_include_vat: Number(item.sale_include_vat || 0),
	remark: item.remark ?? '',
	isActive: true,
	is_active: true,
});

const mapPayloadToApi = (form: PriceFormData, ids: PriceApiCreateIds): PriceApiPayload => ({
	cond_name: form.cond_name,
	brand_id: ids.brandId,
	model_id: ids.modelId,
	design_id: ids.designId,
	color_id: ids.colorId,
	size_id: ids.sizeId,
	cost_exclude_vat: form.cost_exclude_vat,
	sale_include_vat: form.sale_include_vat,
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

export const priceApi = {
	getAll: async (): Promise<PriceItem[]> => {
		const res = await fetch(`${API_URL}/products/standard-prices`, {
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch standard prices'));
		}

		const data = (await res.json()) as PriceApiResponse[];
		return data.map(mapPriceFromApi);
	},

	getById: async (id: number): Promise<PriceItem> => {
		const res = await fetch(`${API_URL}/products/standard-prices/${id}`, {
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch standard price'));
		}

		const data = (await res.json()) as PriceApiResponse;
		return mapPriceFromApi(data);
	},

	create: async (form: PriceFormData, ids: PriceApiCreateIds): Promise<PriceItem> => {
		const payload = mapPayloadToApi(form, ids);
		const res = await fetch(`${API_URL}/products/standard-prices`, {
			method: 'POST',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to create standard price'));
		}

		const data = (await res.json()) as PriceApiResponse;
		return mapPriceFromApi(data);
	},

	update: async (id: number, form: PriceFormData, ids: PriceApiCreateIds): Promise<PriceItem> => {
		const payload = mapPayloadToApi(form, ids);
		const res = await fetch(`${API_URL}/products/standard-prices/${id}`, {
			method: 'PUT',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to update standard price'));
		}

		const data = (await res.json()) as PriceApiResponse;
		return mapPriceFromApi(data);
	},

	delete: async (id: number): Promise<void> => {
		const res = await fetch(`${API_URL}/products/standard-prices/${id}`, {
			method: 'DELETE',
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to delete standard price'));
		}
	},
};

export default priceApi;
