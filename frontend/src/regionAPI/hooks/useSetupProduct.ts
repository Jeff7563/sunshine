import { useState, useEffect } from 'react';

const UI_BRANDS = [
  { brand_id: 1, brand_code: 'HON', brand_name: 'Honda' },
  { brand_id: 2, brand_code: 'YAM', brand_name: 'Yamaha' },
  { brand_id: 3, brand_code: 'SUZ', brand_name: 'Suzuki' },
  { brand_id: 4, brand_code: 'KAW', brand_name: 'Kawasaki' },
];

const UI_MODELS = [
  { model_id: 1, brand_id: 1, model_code: 'CB150R', model_name: 'CB150R' },
  { model_id: 2, brand_id: 1, model_code: 'CB500F', model_name: 'CB500F' },
  { model_id: 3, brand_id: 2, model_code: 'YZF-R15', model_name: 'YZF-R15' },
];

const UI_COLORS = [
  { color_id: 1, color_code: 'BK', color_name: 'สีดำ' },
  { color_id: 2, color_code: 'RD', color_name: 'สีแดง' },
  { color_id: 3, color_code: 'WH', color_name: 'สีขาว' },
];

export const useSetupProduct = () => {
  const [brands, setBrands] = useState<any[]>([]);
  const [models, setModels] = useState<any[]>([]);
  const [colors, setColors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        setBrands(UI_BRANDS);
        setModels(UI_MODELS);
        setColors(UI_COLORS);
      } catch (error) {
        console.error('Failed to fetch product setup data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  return {
    brands,
    models,
    colors,
    loading,
    productTypes: ['รถใหม่', 'รถมือสอง', 'รถยนต์', 'รถไฟฟ้า'],
  };
};
