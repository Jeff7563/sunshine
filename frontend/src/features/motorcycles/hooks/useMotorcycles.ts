// Motorcycles Feature Hook
import { useState, useEffect } from 'react';
import motorcyclesAPI from '../services/motorcyclesApi';
import type {
  Motorcycle,
  MotorcycleFormData,
  MotorcycleSearchParams,
} from '../types';

export const useMotorcycles = (params?: MotorcycleSearchParams) => {
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMotorcycles = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await motorcyclesAPI.getAll(params);
      setMotorcycles(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch motorcycles');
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
    } catch (err: any) {
      setError(err.message || 'Failed to fetch motorcycle');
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
  const MOCK_BRANDS = [
    { brand_id: 1, brand_code: 'HON', brand_name: 'Honda' },
    { brand_id: 2, brand_code: 'YAM', brand_name: 'Yamaha' },
    { brand_id: 3, brand_code: 'SUZ', brand_name: 'Suzuki' },
    { brand_id: 4, brand_code: 'KAW', brand_name: 'Kawasaki' },
    { brand_id: 5, brand_code: 'KTM', brand_name: 'KTM' },
  ];

  const MOCK_MODELS = [
    { model_id: 1, brand_id: 1, model_code: 'CB150R', model_name: 'CB150R' },
    { model_id: 2, brand_id: 1, model_code: 'CB500F', model_name: 'CB500F' },
    { model_id: 3, brand_id: 2, model_code: 'YZF-R15', model_name: 'YZF-R15' },
    { model_id: 4, brand_id: 2, model_code: 'MT-07', model_name: 'MT-07' },
    { model_id: 5, brand_id: 3, model_code: 'GSX150', model_name: 'GSX150' },
    { model_id: 6, brand_id: 4, model_code: 'Ninja250', model_name: 'Ninja 250' },
  ];

  const MOCK_COLORS = [
    { color_id: 1, color_code: 'BK', color_name: 'สีดำ' },
    { color_id: 2, color_code: 'RD', color_name: 'สีแดง' },
    { color_id: 3, color_code: 'WH', color_name: 'สีขาว' },
    { color_id: 4, color_code: 'BL', color_name: 'สีน้ำเงิน' },
    { color_id: 5, color_code: 'GR', color_name: 'สีเขียว' },
    { color_id: 6, color_code: 'YL', color_name: 'สีเหลือง' },
    { color_id: 7, color_code: 'SL', color_name: 'สีเงิน' },
  ];

  const MOCK_TYPES = [
    { type_id: 1, type_code: 'NEW', type_name: 'รถใหม่' },
    { type_id: 2, type_code: 'USED', type_name: 'รถมือสอง' },
    { type_id: 3, type_code: 'OLD', type_name: 'รถเก่า' },
  ];

  const [brands, setBrands] = useState<any[]>(MOCK_BRANDS);
  const [types, setTypes] = useState<any[]>(MOCK_TYPES);
  const [models, setModels] = useState<any[]>(MOCK_MODELS);
  const [colors, setColors] = useState<any[]>(MOCK_COLORS);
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
    } catch (err: any) {
      setError(err.message || 'Failed to fetch categories');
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