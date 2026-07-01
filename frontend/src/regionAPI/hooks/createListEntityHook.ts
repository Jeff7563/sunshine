import { useCallback, useEffect, useState } from 'react';

interface ListApi<T> {
  getAll: () => Promise<T[]>;
}

export function createListEntityHook<T>(api: ListApi<T>, errorMessage: string) {
  return function useEntityList() {
    const [data, setData] = useState<T[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const refetch = useCallback(async () => {
      setLoading(true);
      setError(null);
      try {
        const rows = await api.getAll();
        setData(rows);
        return rows;
      } catch (err) {
        console.error(errorMessage, err);
        setError(errorMessage);
        return [];
      } finally {
        setLoading(false);
      }
    }, []);

    useEffect(() => {
      void refetch();
    }, [refetch]);

    return { data, loading, error, refetch };
  };
}
