// RegionAPI: Hook layer
// File: wbst\web_setting\hook.ts
// Purpose: Wrap API calls with React state and convenient cascade helpers.

import { useEffect, useState, useCallback } from 'react';
import { webSettingAPI } from './api';
import type { 
  WebSettingListParams, 
  WebSettingRecord, 
  CreateWebSettingRequest, 
  UpdateWebSettingRequest 
} from './types';

export const useWebSetting = (initialParams?: WebSettingListParams) => {
  const [data, setData] = useState<WebSettingRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async (params?: WebSettingListParams) => {
    setLoading(true);
    setError(null);

    try {
      const rows = await webSettingAPI.list(params ?? initialParams);
      setData(rows);
      return rows;
    } catch (err) {
      console.error('Error fetching web settings:', err);
      setError('ไม่สามารถดึงข้อมูลตั้งค่าเว็บไซต์ได้ (ใช้ Mock Data ทดสอบ UI ชั่วคราว)');
      
      // MOCK DATA: สำหรับทดสอบ UI หน้า Login ตอนที่ Backend พังหรือติด 401
      const mockCompanies = [
        { id: 991, web_setting_name: '🔵 (จำลอง) บจก. ซันไชน์ บลู', web_setting_color: '#3b82f6', web_setting_logo: '' },
        { id: 992, web_setting_name: '🟢 (จำลอง) บจก. ซันไชน์ กรีน', web_setting_color: '#10b981', web_setting_logo: '' },
        { id: 993, web_setting_name: '🔴 (จำลอง) บจก. ซันไชน์ เรด', web_setting_color: '#ef4444', web_setting_logo: '' }
      ] as WebSettingRecord[];
      
      setData(mockCompanies);
      return mockCompanies;
    } finally {
      setLoading(false);
    }
  }, [initialParams]);

  const createSetting = async (req: CreateWebSettingRequest) => {
    try {
      const id = await webSettingAPI.create(req);
      await fetchSettings();
      return id;
    } catch (err) {
      console.error('Error creating web setting:', err);
      throw err;
    }
  };

  const updateSetting = async (id: number, req: UpdateWebSettingRequest) => {
    try {
      const success = await webSettingAPI.update(id, req);
      if (success) {
        await fetchSettings();
      }
      return success;
    } catch (err) {
      console.error('Error updating web setting:', err);
      throw err;
    }
  };

  const deleteSetting = async (id: number) => {
    try {
      const success = await webSettingAPI.delete(id);
      if (success) {
        await fetchSettings();
      }
      return success;
    } catch (err) {
      console.error('Error deleting web setting:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchSettings(initialParams);
  }, [fetchSettings]);

  return {
    data,
    loading,
    error,
    refetch: fetchSettings,
    createSetting,
    updateSetting,
    deleteSetting,
  };
};
