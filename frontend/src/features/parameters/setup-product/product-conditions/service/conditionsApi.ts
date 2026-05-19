import type {
	ConditionApiPayload,
	ConditionApiResponse,
	ConditionFormData,
	ConditionItem,
} from '../types';
import { MOCK_CONDITIONS } from '@/mocks/parameters';

const API_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008').replace(/\/$/, '');

const getHeaders = (): HeadersInit => {
	const token = localStorage.getItem('token');
	return {
		'Content-Type': 'application/json',
		...(token ? { Authorization: `Bearer ${token}` } : {}),
	};
};

const mapConditionFromApi = (item: ConditionApiResponse): ConditionItem => ({
	cond_id: item.cond_id,
	cond_name: item.cond_name,
	isActive: item.is_active,
	is_active: item.is_active,
});

const mapPayloadToApi = (form: ConditionFormData): ConditionApiPayload => ({
	cond_name: form.cond_name,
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

export const conditionsApi = {
	getAll: async (): Promise<ConditionItem[]> => {
		try {
			const res = await fetch(`${API_URL}/products/conditions`, {
				headers: getHeaders(),
			});

			if (!res.ok) {
				throw new Error(await parseError(res, 'Failed to fetch vehicle conditions'));
			}

			const data = (await res.json()) as ConditionApiResponse[];
			return data.length > 0 ? data.map(mapConditionFromApi) : (MOCK_CONDITIONS as any);
		} catch (error) {
			console.warn('Backend unavailable, using MOCK_CONDITIONS');
			return MOCK_CONDITIONS as any;
		}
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
