import { requestJson } from '@/regionAPI/shared/fetch';

const unwrapList = <T,>(response: unknown, fallback: T): T => {
  const res = response as { data?: unknown };
  if (Array.isArray(res?.data)) return res.data as T;
  const nested = res?.data as { data?: unknown } | undefined;
  return (nested?.data ?? res?.data ?? fallback) as T;
};

export const parseBranchLookup = (list: unknown[]): Record<number, string> => {
  const lookup: Record<number, string> = {};
  list.forEach((item) => {
    const row = item as Record<string, unknown>;
    const rawId = row.branch_id ?? row.id ?? row.OgBranchId ?? row.og_branch_id;
    const id = Number(rawId);
    const name = String(row.branch_name ?? row.name ?? row.OgBranchName ?? row.og_branch_name ?? '').trim();
    if (Number.isFinite(id) && name) {
      lookup[id] = name;
    }
  });
  return lookup;
};

export const rbacLookupAPI = {
  fetchBranchLookup: async (): Promise<Record<number, string>> => {
    try {
      const res = await requestJson<unknown>('/api/stock/branches', { method: 'GET' }, 'Failed to fetch branches');
      return parseBranchLookup(unwrapList<unknown[]>(res, []));
    } catch {
      const res = await requestJson<unknown>('/api/og-branch', { method: 'GET' }, 'Failed to fetch og branches');
      return parseBranchLookup(unwrapList<unknown[]>(res, []));
    }
  },

  fetchCompanies: async (): Promise<unknown[]> => {
    const res = await requestJson<unknown>('/api/og-company', { method: 'GET' }, 'Failed to fetch companies');
    return unwrapList<unknown[]>(res, []);
  },

  fetchDepartments: async (): Promise<unknown[]> => {
    const res = await requestJson<unknown>('/api/accintra/departments', { method: 'GET' }, 'Failed to fetch departments');
    return unwrapList<unknown[]>(res, []);
  },
};
