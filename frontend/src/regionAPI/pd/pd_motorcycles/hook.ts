import { useEffect, useState } from 'react';
import { motorcyclesAPI } from './api';
import type {
  Motorcycle,
  MotorcycleBrand,
  MotorcycleColer,
  MotorcycleModel,
  MotorcycleSearchParams,
  MotorcycleType,
} from './types';

export const useMotorcycles = (_searchParams?: MotorcycleSearchParams) => {
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMotorcycles = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await motorcyclesAPI.getAll();
      setMotorcycles(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch motorcycles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMotorcycles();
  }, []);

  return {
    motorcycles,
    loading,
    error,
    refetch: fetchMotorcycles,
  };
};

export const useMotorcycle = (id: number) => {
  const [motorcycle, setMotorcycle] = useState<Motorcycle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMotorcycle = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await motorcyclesAPI.getById(id);
      setMotorcycle(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch motorcycle');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchMotorcycle();
    }
  }, [id]);

  return {
    motorcycle,
    loading,
    error,
    refetch: fetchMotorcycle,
  };
};

export const useMotorcycleCategories = () => {
  const [brands, setBrands] = useState<MotorcycleBrand[]>([]);
  const [types, setTypes] = useState<MotorcycleType[]>([]);
  const [models, setModels] = useState<MotorcycleModel[]>([]);
  const [colors, setColors] = useState<MotorcycleColer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);

    try {
      const [brandsData, typesData, modelsData, colorsData] = await Promise.all([
        motorcyclesAPI.getBrands(),
        motorcyclesAPI.getTypes(),
        motorcyclesAPI.getModels(),
        motorcyclesAPI.getColors(),
      ]);

      setBrands(brandsData);
      setTypes(typesData);
      setModels(modelsData);
      setColors(colorsData);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return {
    brands,
    types,
    models,
    colors,
    loading,
    error,
    refetch: fetchCategories,
  };
};

export default useMotorcycles;
