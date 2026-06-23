// RegionAPI: React Hooks for System Users
// File: ac/users/hooks.ts

import { useState, useCallback } from 'react';
import { systemUserAPI } from './api';
import type { SystemUser } from './types';


export function useSystemUsers() {
  const [data, setData] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const users = await systemUserAPI.listUsers();
      setData(users);
      return users;
    } catch (err: any) {
      console.error('Error fetching system users:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
      // You can optionally show a global error alert here:
      // Alert.error('ดึงข้อมูลล้มเหลว', 'ไม่สามารถดึงข้อมูลผู้ใช้งานระบบได้');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    data,
    loading,
    error,
    fetchUsers,
  };
}
