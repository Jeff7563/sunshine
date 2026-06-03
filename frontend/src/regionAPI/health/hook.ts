// RegionAPI: Hook layer
// File: health\hook.ts
// Purpose: Wrap health API calls with React state (data/loading/error).

import { useEffect, useState } from 'react';
import { healthAPI } from './api';
import type { DbHealthStatus, ReaderServiceStatus } from './types';

export const useHealthStatus = () => {
  const [dbHealth, setDbHealth] = useState<DbHealthStatus | undefined>();
  const [readerHealth, setReaderHealth] = useState<ReaderServiceStatus | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const [db, reader] = await Promise.all([
        healthAPI.getDbHealth(),
        healthAPI.getThaiReaderHealth(),
      ]);
      setDbHealth(db);
      setReaderHealth(reader);
    } catch (err) {
      console.error('Error fetching health status:', err);
      setError('Failed to fetch health status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refetch();
  }, []);

  return {
    dbHealth,
    readerHealth,
    loading,
    error,
    refetch,
  };
};
