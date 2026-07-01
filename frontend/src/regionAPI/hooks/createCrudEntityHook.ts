import { useCallback, useEffect, useState } from 'react';

export interface CrudApi<TForm, TRecord> {
  getAll: () => Promise<TRecord[]>;
  create: (data: TForm) => Promise<TRecord>;
  update: (id: number, data: TForm) => Promise<TRecord>;
  delete: (id: number) => Promise<void>;
}

export function createCrudEntityHook<TForm, TRecord>(
  api: CrudApi<TForm, TRecord>,
  errorMessage: string,
) {
  return function useEntityCrud() {
    const [data, setData] = useState<TRecord[]>([]);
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

    const create = async (form: TForm) => {
      const row = await api.create(form);
      await refetch();
      return row;
    };

    const update = async (id: number, form: TForm) => {
      const row = await api.update(id, form);
      await refetch();
      return row;
    };

    const remove = async (id: number) => {
      await api.delete(id);
      await refetch();
    };

    useEffect(() => {
      void refetch();
    }, [refetch]);

    return { data, loading, error, refetch, create, update, delete: remove };
  };
}
