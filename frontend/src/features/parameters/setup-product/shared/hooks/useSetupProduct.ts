import { useState, useEffect } from 'react';

/**
 * Hook ????????????????????? (??????, ????, ??) ??????? Parameter Setup ????????
 */
export const useSetupProduct = () => {
  const [brands, setBrands] = useState<any[]>([]);
  const [models, setModels] = useState<any[]>([]);
  const [colors, setColors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        // ???????????? Centralized ui Registry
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
    productTypes: ['??????', '????????', '??????', '??????'],
  };
};
