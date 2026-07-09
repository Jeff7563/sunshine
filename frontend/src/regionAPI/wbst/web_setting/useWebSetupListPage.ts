import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/alerts/sweetalert';
import { useWebSetting } from './hook';
import type { WebSettingRecord } from './types';

export interface CompanyTheme {
  id: number;
  company_name: string;
  browser_title: string;
  primary_color: string;
  font_family: string;
  logo_url: string;
  is_active: boolean;
}

const resolveCompanySettings = (s: WebSettingRecord): CompanyTheme => {
  const cacheKey = `web_setting_local_cache_${s.web_setting_id}`;
  let cached: Record<string, string> = {};
  try {
    const raw = localStorage.getItem(cacheKey);
    if (raw) cached = JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse local cache:', e);
  }

  const browser_title = s.web_setting_code || cached.browser_title || 'Sunshine ERP';
  const font_family = (s as WebSettingRecord & { web_setting_font_family?: string }).web_setting_font_family
    || cached.font_family
    || 'Kanit';

  return {
    web_setting_id: s.web_setting_id,
    company_name: s.web_setting_name,
    browser_title,
    primary_color: s.web_setting_color || '#f97316',
    font_family,
    logo_url: s.web_setting_logo || '',
    is_active: true,
  };
};

const LEGACY_CACHE_KEYS = [
  'web_setting_local_cache_969',
  'web_setting_local_cache_145',
  'login_image_969',
  'login_image_145',
];

export function useWebSetupListPage() {
  const navigate = useNavigate();
  const { data: webSettings, loading, error, deleteSetting, refetch } = useWebSetting();
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    try {
      LEGACY_CACHE_KEYS.forEach((key) => localStorage.removeItem(key));
      refetch();
    } catch (e) {
      console.error('Failed to clean legacy cache:', e);
    }
  }, [refetch]);

  const companies = useMemo(() => {
    if (!webSettings) return [];
    return webSettings.map(resolveCompanySettings);
  }, [webSettings]);

  const filtered = useMemo(
    () =>
      companies.filter(
        (c) =>
          c.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.browser_title.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    [companies, searchTerm],
  );

  const handleEdit = useCallback(
    (id: number) => {
      navigate(`/parameters/setup-web/theme?id=${id}`);
    },
    [navigate],
  );

  const handleDelete = useCallback(
    async (id: number) => {
      const confirmed = await Alert.confirm(
        'ยืนยันการลบ',
        'คุณแน่ใจหรือไม่ที่จะลบการตั้งค่าแบรนดิ้งของบริษัทนี้? ข้อมูลจำลองในเครื่องจะถูกลบออกด้วย',
      );

      if (!confirmed) return;

      try {
        const success = await deleteSetting(id);
        if (success) {
          Alert.success('ลบสำเร็จ', 'ระบบได้ทำการลบการตั้งค่าแบรนดิ้งเรียบร้อยแล้ว');
        } else {
          Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถลบข้อมูลได้ในขณะนี้');
        }
      } catch (err) {
        console.error(err);
        Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถลบข้อมูลได้');
      }
    },
    [deleteSetting],
  );

  const handleAdd = useCallback(() => {
    navigate('/parameters/setup-web/theme');
  }, [navigate]);

  return {
    companies,
    filtered,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    viewMode,
    setViewMode,
    handleEdit,
    handleDelete,
    handleAdd,
  };
}
