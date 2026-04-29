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
	id: item.price_config_id,
	// Backend currently stores condition via cond_id; map basic status fallback for UI.
	productStatus: item.cond_id > 0 ? 'new' : 'old',
	brand: item.brand?.brand_name || `Brand #${item.brand_id}`,
	model: item.model?.model_name || `Model #${item.model_id}`,
	style: item.design?.pattern_name || item.design?.design_name || `Style #${item.design_id}`,
	details: '',
	color: item.color?.color_name || `Color #${item.color_id}`,
	size: String(item.size?.size_name || item.size?.engine_size_name || item.size?.cc || item.size_id),
	costPrice: Number(item.cost_exclude_vat || 0),
	retailPrice: Number(item.sale_include_vat || 0),
	note: item.remark ?? '',
	isActive: true,
	carPreviewUrl: '',
});

const mapPayloadToApi = (form: PriceFormData, ids: PriceApiCreateIds): PriceApiPayload => ({
	cond_id: ids.condId,
	brand_id: ids.brandId,
	model_id: ids.modelId,
	sub_model_id: ids.subModelId ?? 0,
	design_id: ids.designId ?? 0,
	color_id: ids.colorId,
	size_id: ids.sizeId,
	cost_exclude_vat: form.costPrice,
	sale_include_vat: form.retailPrice,
	remark: form.note,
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
