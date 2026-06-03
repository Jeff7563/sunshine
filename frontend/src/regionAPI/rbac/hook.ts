// RegionAPI: Hook layer
// File: rbac\hook.ts
// Purpose: Provide simple state helpers for key RBAC collections.

import { useEffect, useState } from 'react';
import { rbacAPI } from './api';
import type { RbacModule, RbacRole } from './types';

export const useRbacBasics = () => {
  const [modules, setModules] = useState<RbacModule[]>([]);
  const [roles, setRoles] = useState<RbacRole[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const [m, r] = await Promise.all([rbacAPI.listModules(), rbacAPI.listRoles()]);
      setModules(m);
      setRoles(r);
    } catch (err) {
      console.error('Error fetching RBAC basics:', err);
      setError('Failed to fetch RBAC data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, []);

  return {
    modules,
    roles,
    loading,
    error,
    refetch,
  };
};
