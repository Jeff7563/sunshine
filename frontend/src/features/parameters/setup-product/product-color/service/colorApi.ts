import type {
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';
	ColorApiPayload,
	ColorApiResponse,
	ColorFormData,
	ColorItem,
} from '../types';

const mapColorFromApi = (item: ColorApiResponse): ColorItem => ({
	id: item.color_id,
	color_id: item.color_id,
	color_name: item.color_name,
	remark: item.remark ?? '',
	isActive: item.is_active,
	is_active: item.is_active,
});

const mapPayloadToApi = (form: ColorFormData): ColorApiPayload => ({
	color_name: form.color_name,
	remark: form.remark,
	is_active: form.is_active,
});

export const colorApi = {
	getAll: async (): Promise<ColorItem[]> => {
		const res = await fetch(`${API_URL}/products/colors`, {
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch product colors'));
		}

		const data = (await res.json()) as ColorApiResponse[];
		return data.map(mapColorFromApi);
	},

	getById: async (id: number): Promise<ColorItem> => {
		const res = await fetch(`${API_URL}/products/colors/${id}`, {
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch product color'));
		}

		const data = (await res.json()) as ColorApiResponse;
		return mapColorFromApi(data);
	},

	create: async (form: ColorFormData): Promise<ColorItem> => {
		const payload = mapPayloadToApi(form);
		const res = await fetch(`${API_URL}/products/colors`, {
			method: 'POST',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to create product color'));
		}

		const data = (await res.json()) as ColorApiResponse;
		return mapColorFromApi(data);
	},

	update: async (id: number, form: ColorFormData): Promise<ColorItem> => {
		const payload = mapPayloadToApi(form);
		const res = await fetch(`${API_URL}/products/colors/${id}`, {
			method: 'PUT',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to update product color'));
		}

		const data = (await res.json()) as ColorApiResponse;
		return mapColorFromApi(data);
	},

	delete: async (id: number): Promise<void> => {
		const res = await fetch(`${API_URL}/products/colors/${id}`, {
			method: 'DELETE',
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to delete product color'));
		}
	},
};

export default colorApi;


