import { useEffect, useState } from 'react';
import { ctmCountryAPI } from './api';
import type { CtmCountryRecord, CtmCountryUpsertPayload } from './types';

export const useCtmCountry = () => {
  const [data, setData] = useState<CtmCountryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ctmCountryAPI.listCountries();
      setData(result);
    } catch (err) {
      console.error('Error fetching countries:', err);
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: CtmCountryUpsertPayload) => {
    try {
      await ctmCountryAPI.createCountry(payload);
      await fetchItems();
    } catch (err) {
      console.error('Error creating country:', err);
      throw err;
    }
  };

  const updateItem = async (id: number, payload: CtmCountryUpsertPayload) => {
    try {
      await ctmCountryAPI.updateCountry(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating country:', err);
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    try {
      await ctmCountryAPI.deleteCountry(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting country:', err);
      throw err;
    }
  };

  useEffect(() => { fetchItems(); }, []);

  return { data, loading, error, refetch: fetchItems, createItem, updateItem, deleteItem };
};
