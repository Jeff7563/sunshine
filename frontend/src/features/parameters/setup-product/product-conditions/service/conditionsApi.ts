import type {
	ConditionApiPayload,
	ConditionApiResponse,
	ConditionFormData,
	ConditionItem,
} from '../types';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');

const getHeaders = (): HeadersInit => {
	const token = localStorage.getItem('token');
	return {
		'Content-Type': 'application/json',
		...(token ? { Authorization: `Bearer ${token}` } : {}),
	};
};

const mapConditionFromApi = (item: ConditionApiResponse): ConditionItem => ({
	id: item.cond_id,
	condCode: item.cond_code ?? `COND-${item.cond_id}`,
	condName: item.cond_name,
	note: item.remark ?? '',
	isActive: item.is_active,
});

const mapPayloadToApi = (form: ConditionFormData): ConditionApiPayload => ({
	cond_code: form.condCode,
	cond_name: form.condName,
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

export const conditionsApi = {
	getAll: async (): Promise<ConditionItem[]> => {
		const res = await fetch(`${API_URL}/products/conditions`, {
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch vehicle conditions'));
		}

		const data = (await res.json()) as ConditionApiResponse[];
		return data.map(mapConditionFromApi);
	},

	getById: async (id: number): Promise<ConditionItem> => {
		const res = await fetch(`${API_URL}/products/conditions/${id}`, {
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to fetch vehicle condition'));
		}

		const data = (await res.json()) as ConditionApiResponse;
		return mapConditionFromApi(data);
	},

	create: async (form: ConditionFormData): Promise<ConditionItem> => {
		const payload = mapPayloadToApi(form);
		const res = await fetch(`${API_URL}/products/conditions`, {
			method: 'POST',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to create vehicle condition'));
		}

		const data = (await res.json()) as ConditionApiResponse;
		return mapConditionFromApi(data);
	},

	update: async (id: number, form: ConditionFormData): Promise<ConditionItem> => {
		const payload = mapPayloadToApi(form);
		const res = await fetch(`${API_URL}/products/conditions/${id}`, {
			method: 'PUT',
			headers: getHeaders(),
			body: JSON.stringify(payload),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to update vehicle condition'));
		}

		const data = (await res.json()) as ConditionApiResponse;
		return mapConditionFromApi(data);
	},

	delete: async (id: number): Promise<void> => {
		const res = await fetch(`${API_URL}/products/conditions/${id}`, {
			method: 'DELETE',
			headers: getHeaders(),
		});

		if (!res.ok) {
			throw new Error(await parseError(res, 'Failed to delete vehicle condition'));
		}
	},
};

export default conditionsApi;
