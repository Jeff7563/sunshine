import type {
	StatusApiPayload,
	StatusApiResponse,
	StatusFormData,
	StatusItem,
} from '../types';
import { API_URL, getHeaders, parseError } from '@/regionAPI/pd';
import { MOCK_STATUSES } from '@/mocks/parameters';

const mapStatusFromApi = (item: StatusApiResponse): StatusItem => ({
	status_id: item.status_id,
	status_name: item.status_name,
	warehouse_id: item.warehouse_id,
	isActive: item.is_active,
	is_active: item.is_active,
});

const mapPayloadToApi = (form: StatusFormData): StatusApiPayload => ({
	status_name: form.status_name,
	warehouse_id: form.warehouse_id,
	is_active: form.is_active,
});

export const statusApi = {
	getAll: async (): Promise<StatusItem[]> => {
		try {
			const res = await fetch(`${API_URL}/products/statuses`, {
				headers: getHeaders(),
			});
			if (!res.ok) {
				throw new Error(await parseError(res, 'Failed to fetch product statuses'));
			}

			const data = (await res.json()) as StatusApiResponse[];
			return data.length > 0 ? data.map(mapStatusFromApi) : (MOCK_STATUSES as any);
		} catch (error) {
			console.warn('Backend unavailable, using MOCK_STATUSES');
			return MOCK_STATUSES as any;
		}
	},

	getById: async (id: number): Promise<StatusItem> => {
		const res = await fetch(`${API_URL}/products/statuses/${id}`, {
			headers: getHeaders(),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch product status'));
		}

		const data = (await res.json()) as StatusApiResponse;
		return mapStatusFromApi(data);
	},

	create: async (form: StatusFormData): Promise<StatusItem> => {
		const payload = mapPayloadToApi(form);
		const res = await fetch(`${API_URL}/products/statuses`, {
			method: 'POST',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to create product status'));
		}

		const data = (await res.json()) as StatusApiResponse;
		return mapStatusFromApi(data);
	},

	update: async (id: number, form: StatusFormData): Promise<StatusItem> => {
		const payload = mapPayloadToApi(form);
		const res = await fetch(`${API_URL}/products/statuses/${id}`, {
			method: 'PUT',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to update product status'));
		}

		const data = (await res.json()) as StatusApiResponse;
		return mapStatusFromApi(data);
	},

	delete: async (id: number): Promise<void> => {
		const res = await fetch(`${API_URL}/products/statuses/${id}`, {
			method: 'DELETE',
			headers: getHeaders(),
		});
		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to delete product status'));
		}
	},
};

export default statusApi;


