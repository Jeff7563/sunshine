// RegionAPI: og_company hook
// File: og\og_company\hook.ts
// Purpose: React hook for og_company CRUD operations (Setup Company Profile page).

import { useState, useEffect, useCallback } from 'react';
import { ogCompanyAPI } from './api';
import type { OgCompanyRecord, OgCompanyUpsertUpsertPayload } from './types';

export const useOgCompany = () => {
	const [data, setData] = useState<OgCompanyRecord[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchData = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const result = await ogCompanyAPI.list();
			setData(result);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to load data');
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchData();
	}, [fetchData]);

	const createOgCompany = async (payload: OgCompanyUpsertUpsertPayload) => {
		const created = await ogCompanyAPI.create(payload);
		setData((prev) => [...prev, created]);
		return created;
	};

	const updateOgCompany = async (id: number, payload: OgCompanyUpsertUpsertPayload) => {
		const updated = await ogCompanyAPI.update(id, payload);
		setData((prev) => prev.map((item) => (item.company_os_id === og_company_id ? updated : item)));
		return updated;
	};

	const deleteOgCompany = async (id: number) => {
		await ogCompanyAPI.delete(id);
		setData((prev) => prev.filter((item) => item.company_os_id !== og_company_id));
	};

	return {
		data,
		loading,
		error,
		refetch: fetchData,
		createOgCompany,
		updateOgCompany,
		deleteOgCompany,
	};
};
