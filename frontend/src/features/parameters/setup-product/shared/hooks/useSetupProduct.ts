import { useState, useEffect } from 'react';
import { MOCK_BRANDS, MOCK_MODELS, MOCK_COLORS } from '@/mocks';

/**
 * Hook สำหรับดึงข้อมูลสินค้า (ยี่ห้อ, รุ่น, สี) จากระบบ Parameter Setup ส่วนกลาง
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
        // ดึงข้อมูลจาก Centralized Mock Registry
        setBrands(MOCK_BRANDS);
        setModels(MOCK_MODELS);
        setColors(MOCK_COLORS);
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
    productTypes: ['รถใหม่', 'รถมือสอง', 'อะไหล่', 'ของแถม'],
  };
};
