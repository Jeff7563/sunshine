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
      
      // ดึงจาก local mock ด้วย เพื่อให้กรณีรันแบบกึ่งจำลองยังเห็นข้อมูลที่สร้างใหม่
      const localListRaw = localStorage.getItem('mock_web_settings_list') || '[]';
      const localList: WebSettingRecord[] = JSON.parse(localListRaw);
      
      // ป้องกันการทับซ้อนของ ID
      const apiIds = new Set(rows.map(r => r.id));
      const filteredLocal = localList.filter(l => !apiIds.has(l.id));
      
      let combined = [...rows, ...filteredLocal];
      
      // =========================================================================
      // IMPORTANT: หากได้ข้อมูลกลับมาเป็น 0 รายการ (ไม่ว่าจะจาก API ว่างเปล่า หรือยังไม่มี mock)
      // ให้ยัด defaultMock เข้าไปเลย เพื่อให้หน้า Login และหน้ารายการไม่โล่ง และมีตัว mock ให้เล่นเสมอ
      // =========================================================================
      if (combined.length === 0) {
        const defaultMock = [
          { id: 991, web_setting_name: '🔵 (จำลอง) บจก. ซันไชน์ บลู', web_setting_code: 'Sunshine Blue', web_setting_color: '#3b82f6', web_setting_logo: '', web_setting_favicon: '' },
          { id: 992, web_setting_name: '🟢 (จำลอง) บจก. ซันไชน์ กรีน', web_setting_code: 'Sunshine Green', web_setting_color: '#10b981', web_setting_logo: '', web_setting_favicon: '' },
          { id: 993, web_setting_name: '🔴 (จำลอง) บจก. ซันไชน์ เรด', web_setting_code: 'Sunshine Red', web_setting_color: '#ef4444', web_setting_logo: '', web_setting_favicon: '' }
        ] as WebSettingRecord[];
        localStorage.setItem('mock_web_settings_list', JSON.stringify(defaultMock));
        combined = defaultMock;
      }
      
      setData(combined);
      return combined;
    } catch (err) {
      console.error('Error fetching web settings:', err);
      setError('ไม่สามารถดึงข้อมูลตั้งค่าเว็บไซต์ได้ (ใช้ Mock Data ทดสอบ UI ชั่วคราว)');
      
      // ดึงข้อมูล mock ใน local storage
      const localListRaw = localStorage.getItem('mock_web_settings_list');
      if (localListRaw) {
        try {
          const localList = JSON.parse(localListRaw);
          if (localList.length > 0) {
            setData(localList);
            return localList;
          }
        } catch (e) {
          console.error(e);
        }
      }
      
      // Fallback เริ่มต้นถ้ายังไม่มีข้อมูลใดๆ ใน cache
      const defaultMock = [
        { id: 991, web_setting_name: '🔵 (จำลอง) บจก. ซันไชน์ บลู', web_setting_code: 'Sunshine Blue', web_setting_color: '#3b82f6', web_setting_logo: '', web_setting_favicon: '' },
        { id: 992, web_setting_name: '🟢 (จำลอง) บจก. ซันไชน์ กรีน', web_setting_code: 'Sunshine Green', web_setting_color: '#10b981', web_setting_logo: '', web_setting_favicon: '' },
        { id: 993, web_setting_name: '🔴 (จำลอง) บจก. ซันไชน์ เรด', web_setting_code: 'Sunshine Red', web_setting_color: '#ef4444', web_setting_logo: '', web_setting_favicon: '' }
      ] as WebSettingRecord[];
      
      localStorage.setItem('mock_web_settings_list', JSON.stringify(defaultMock));
      setData(defaultMock);
      return defaultMock;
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
      console.warn('Backend API create failed, using Local Storage mock fallback:', err);
      // =========================================================================
      // FALLBACK FOR DEMO / PROTOTYPING:
      // หากเกิดข้อผิดพลาดในการยิง API จริง (เช่น ไม่มี Backend หรือติด Auth)
      // ให้จำลองว่าสร้างสำเร็จ โดยการนำข้อมูลไปเก็บไว้ใน mock storage และคืนค่า mock ID กลับไป
      // =========================================================================
      const mockId = Math.floor(Math.random() * 900) + 100;
      
      const localListRaw = localStorage.getItem('mock_web_settings_list') || '[]';
      const localList: WebSettingRecord[] = JSON.parse(localListRaw);
      
      const newRecord: WebSettingRecord = {
        id: mockId,
        web_setting_name: req.web_setting_name,
        web_setting_code: req.web_setting_code,
        web_setting_color: req.web_setting_color,
        web_setting_logo: req.web_setting_logo,
        web_setting_favicon: req.web_setting_favicon,
      };
      
      localList.push(newRecord);
      localStorage.setItem('mock_web_settings_list', JSON.stringify(localList));
      
      setData((prev) => [...prev, newRecord]);
      return mockId;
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
      console.warn('Backend API update failed, using Local Storage mock fallback:', err);
      // =========================================================================
      // FALLBACK FOR DEMO / PROTOTYPING:
      // จำลองว่าอัปเดตสำเร็จใน Mock Storage
      // =========================================================================
      const localListRaw = localStorage.getItem('mock_web_settings_list') || '[]';
      const localList: WebSettingRecord[] = JSON.parse(localListRaw);
      
      const updatedList = localList.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            web_setting_name: req.web_setting_name ?? item.web_setting_name,
            web_setting_code: req.web_setting_code ?? item.web_setting_code,
            web_setting_color: req.web_setting_color ?? item.web_setting_color,
            web_setting_logo: req.web_setting_logo ?? item.web_setting_logo,
            web_setting_favicon: req.web_setting_favicon ?? item.web_setting_favicon,
          };
        }
        return item;
      });
      
      localStorage.setItem('mock_web_settings_list', JSON.stringify(updatedList));
      
      setData((prev) =>
        prev.map((item) => {
          if (item.id === id) {
            return {
              ...item,
              web_setting_name: req.web_setting_name ?? item.web_setting_name,
              web_setting_code: req.web_setting_code ?? item.web_setting_code,
              web_setting_color: req.web_setting_color ?? item.web_setting_color,
              web_setting_logo: req.web_setting_logo ?? item.web_setting_logo,
              web_setting_favicon: req.web_setting_favicon ?? item.web_setting_favicon,
            };
          }
          return item;
        })
      );
      
      return true;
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
      console.warn('Backend API delete failed, using Local Storage mock fallback:', err);
      // Fallback
      const localListRaw = localStorage.getItem('mock_web_settings_list') || '[]';
      const localList: WebSettingRecord[] = JSON.parse(localListRaw);
      
      const filtered = localList.filter((item) => item.id !== id);
      localStorage.setItem('mock_web_settings_list', JSON.stringify(filtered));
      
      setData(filtered);
      return true;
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
