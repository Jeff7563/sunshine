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
      setError('ไม่สามารถดึงข้อมูลตั้งค่าเว็บไซต์ได้');
      setData([]);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [initialParams]);

  const createSetting = async (req: CreateWebSettingRequest) => {
    const id = await webSettingAPI.create(req);
    await fetchSettings();
    return id;
  };

  const updateSetting = async (id: number, req: UpdateWebSettingRequest) => {
    const success = await webSettingAPI.update(id, req);
    if (success) {
      await fetchSettings();
    }
    return success;
  };

  const deleteSetting = async (id: number) => {
    const success = await webSettingAPI.delete(id);
    if (success) {
      await fetchSettings();
    }
    return success;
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
