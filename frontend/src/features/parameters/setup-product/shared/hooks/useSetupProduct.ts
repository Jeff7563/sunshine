import { useState, useEffect } from 'react';
import { BRAND_MOCK_DATA } from '../../product-brand/mocks/brand.mocks';
import { MAIN_MODEL_MOCK_DATA } from '../../product-model/mocks/model.mocks';
import { COLOR_MOCK_DATA } from '../../product-color/mocks/color.mocks';
import { PRODUCT_TYPE_MOCK_DATA } from '../../product-type/mocks/productType.mocks';

export const useSetupProduct = () => {
  const [brands, setBrands] = useState<any[]>([]);
  const [models, setModels] = useState<any[]>([]);
  const [colors, setColors] = useState<any[]>([]);
  const [productTypes, setProductTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In the future, this can be replaced with actual API calls from setup-product services.
    // For now, we simulate loading the setup data.
    const loadSetupData = async () => {
      setLoading(true);
      try {
        // Map the data to match the expected format used in Stock forms (e.g. brand_code, brand_name)
        setBrands(BRAND_MOCK_DATA.filter(b => b.is_active));
        setModels(MAIN_MODEL_MOCK_DATA.filter(m => m.is_active));
        setColors(COLOR_MOCK_DATA.filter(c => c.is_active));
        setProductTypes(PRODUCT_TYPE_MOCK_DATA ? PRODUCT_TYPE_MOCK_DATA.filter((p: any) => p.is_active) : []);
      } catch (error) {
        console.error('Failed to load setup product data', error);
      } finally {
        setLoading(false);
      }
    };

    loadSetupData();
  }, []);

  return {
    brands,
    models,
    colors,
    productTypes,
    loading,
    refetch: () => {}
  };
};
