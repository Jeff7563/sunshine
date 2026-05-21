import { useState, useEffect } from 'react';
import { MOCK_BRANDS, MOCK_MODELS, MOCK_COLORS } from '@/mocks/parameters';

/**
 * Hook สำหรับดึงข้อมูลตั้งค่ารถจักรยานยนต์ (ยี่ห้อ, รุ่น, สี) เพื่อใช้ใน Parameter Setup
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
        // กำหนดข้อมูล mock เบื้องต้นสำหรับการแสดงผล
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
    productTypes: ['รถครอบครัว', 'รถสปอร์ต', 'บิ๊กไบค์', 'รถออโตเมติก'],
  };
};
