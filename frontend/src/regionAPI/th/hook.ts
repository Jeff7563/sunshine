// RegionAPI: Hook layer
// File: th\hook.ts
// Purpose: Wrap API calls with React state (data/loading/error) and CRUD helper methods.

import { useState, useCallback } from 'react';
import { thGeographyAPI } from './api';
import type { ThGeography, ThProvince, ThAmphure, ThDistrict, ThTambon } from './types';

export const useThailandGeography = () => {
  const [geographies, setGeographies] = useState<ThGeography[]>([]);
  const [provinces, setProvinces] = useState<ThProvince[]>([]);
  const [amphures, setAmphures] = useState<ThAmphure[]>([]);
  const [districts, setDistricts] = useState<ThDistrict[]>([]);
  const [tambons, setTambons] = useState<ThTambon[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadGeographies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await thGeographyAPI.listGeographies();
      setGeographies(data);
    } catch (err) {
      console.error('Error loading geographies:', err);
      setError('เกิดข้อผิดพลาดในการดึงข้อมูล');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadProvinces = useCallback(async (geographyId?: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await thGeographyAPI.listProvinces(geographyId);
      setProvinces(data);
    } catch (err) {
      console.error('Error loading provinces:', err);
      setError('เกิดข้อผิดพลาดในการดึงข้อมูล');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAmphures = useCallback(async (provinceId: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await thGeographyAPI.listAmphures(provinceId);
      setAmphures(data);
      setDistricts([]);
      setTambons([]);
    } catch (err) {
      console.error('Error loading amphures:', err);
      setError('เกิดข้อผิดพลาดในการดึงข้อมูล');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDistricts = useCallback(async (amphureId: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await thGeographyAPI.listDistricts(amphureId);
      setDistricts(data);
    } catch (err) {
      console.error('Error loading districts:', err);
      setError('เกิดข้อผิดพลาดในการดึงข้อมูล');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTambons = useCallback(async (params?: { province_id?: number; amphure_id?: number; q?: string }) => {
    setLoading(true);
    setError(null);
    try {
      const data = await thGeographyAPI.listTambons(params);
      setTambons(data);
    } catch (err) {
      console.error('Error loading tambons:', err);
      setError('เกิดข้อผิดพลาดในการดึงข้อมูล');
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    geographies,
    provinces,
    amphures,
    districts,
    tambons,
    loading,
    error,
    loadGeographies,
    loadProvinces,
    loadAmphures,
    loadDistricts,
    loadTambons,
  };
};
