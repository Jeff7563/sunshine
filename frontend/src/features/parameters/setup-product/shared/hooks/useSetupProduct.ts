import { useState, useEffect } from 'react';
import { BRAND_MOCK_DATA } from '../../product-brand/mocks/brand.mocks';
import { MAIN_MODEL_MOCK_DATA } from '../../product-model/mocks/model.mocks';
import { COLOR_MOCK_DATA } from '../../product-color/mocks/color.mocks';
import type { BrandItem } from '../../product-brand/types';
import type { ModelItem } from '../../product-model/types';
import type { ColorItem } from '../../product-color/types';

/**
 * Hook สำหรับดึงข้อมูลสินค้า (ยี่ห้อ, รุ่น, สี) จากระบบ Parameter Setup
 * เพื่อใช้แทนที่ useMotorcycleCategories เดิมในโมดูล Stock
 */
export const useSetupProduct = () => {
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [models, setModels] = useState<ModelItem[]>([]);
  const [colors, setColors] = useState<ColorItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ในอนาคตสามารถเปลี่ยนจาก Mock เป็นการดึงจาก API จริงผ่าน Service ได้ที่นี่
    const fetchAllData = async () => {
      try {
        setLoading(true);
        // จำลองการโหลดข้อมูล
        setBrands(BRAND_MOCK_DATA);
        setModels(MAIN_MODEL_MOCK_DATA);
        setColors(COLOR_MOCK_DATA);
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
    // เพิ่มเติมหมวดหมู่สินค้ามาตรฐาน (Product Types)
    productTypes: ['รถใหม่', 'รถมือสอง', 'อะไหล่', 'ของแถม'],
  };
};
