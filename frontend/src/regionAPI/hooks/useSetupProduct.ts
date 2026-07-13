import { useMemo } from 'react';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/queries';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/queries';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/queries';

export const useSetupProduct = () => {
  const { data: brandRows, loading: brandsLoading } = usePdProductBrand();
  const { data: modelRows, loading: modelsLoading } = usePdProductModel();
  const { data: colorRows, loading: colorsLoading } = usePdProductColor();

  const brands = useMemo(
    () =>
      brandRows.map((b) => ({
        brand_id: b.id,
        brand_code: String(b.id),
        brand_name: b.name,
      })),
    [brandRows],
  );

  const models = useMemo(
    () =>
      modelRows.map((m) => ({
        model_id: m.id,
        model_code: String(m.id),
        model_name: m.name,
        brand_id: (m as { brand_id?: number }).brand_id,
      })),
    [modelRows],
  );

  const colors = useMemo(
    () =>
      colorRows.map((c) => ({
        color_id: c.id,
        color_code: (c as { code?: string }).code ?? String(c.id),
        color_name: c.name,
      })),
    [colorRows],
  );

  return {
    brands,
    models,
    colors,
    loading: brandsLoading || modelsLoading || colorsLoading,
    productTypes: ['รถใหม่', 'รถมือสอง', 'รถยนต์', 'รถไฟฟ้า'],
  };
};
