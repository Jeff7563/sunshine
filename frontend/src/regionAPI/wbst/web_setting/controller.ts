import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Alert } from '@/utils/alerts/sweetalert';
import {
  applyBrowserTitle,
  applyFavicon,
  applyFonts,
  applyTextColor,
  applyTheme,
  padImageToSquare,
} from '@/utils/ui/theme';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useCompanySetup } from '@/regionAPI';
import { useWebSetting } from './queries';
import type { WebSettingRecord } from './types';
import type { WebSetupFormData } from './uiTypes';
import { DEFAULT_SETTINGS } from './uiTypes';

const webSetupFormSchema = z.object({
  company_name: requiredText('กรุณากรอกชื่อบริษัท / องค์กร'),
  company_os_id: z.number({ message: 'กรุณาเลือกบริษัทสำหรับผูกธีม' }),
});

export function useWebSetupPage(editId: number | null) {
  const navigate = useNavigate();
  const { data: webSettings, createSetting, updateSetting } = useWebSetting();
  const { data: companies } = useCompanySetup();

  const [formData, setFormData] = useState<WebSetupFormData>({ ...DEFAULT_SETTINGS });
  const [logoPreview, setLogoPreview] = useState('');
  const [faviconPreview, setFaviconPreview] = useState('');
  const [loginImagePreview, setLoginImagePreview] = useState('');
  const [textColorMode, setTextColorMode] = useState<'white' | 'black' | 'custom'>('white');
  const [activeTab, setActiveTab] = useState<'general' | 'color' | 'font' | 'media'>('general');
  const [previewMode, setPreviewMode] = useState<'dashboard' | 'login'>('dashboard');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (webSettings && webSettings.length > 0 && editId !== null) {
      const record = webSettings.find((s) => s.web_setting_id === editId);
      if (!record) return;

      const cacheKey = `web_setting_local_cache_${record.web_setting_id}`;
      let cached: Record<string, string> = {};
      try {
        const raw = localStorage.getItem(cacheKey);
        if (raw) cached = JSON.parse(raw);
      } catch (e) {
        console.error('Failed to parse local settings cache:', e);
      }

      const browser_title = record.web_setting_code || cached.browser_title || 'Sunshine ERP';
      const font_family = cached.font_family || 'Kanit';
      const font_size = cached.font_size || '14px';
      const font_weight = cached.font_weight || 'font-normal';
      const copyright_text = cached.copyright_text || 'Copyright © 2026 Sunshine ERP. All rights reserved.';
      const text_color = cached.web_setting_text_color || '#ffffff';
      const hover_color = record.web_setting_color || cached.web_setting_color || '';
      const login_image = cached.login_image_url || '';

      setFormData({
        company_name: record.web_setting_name,
        browser_title,
        web_setting_color: record.web_setting_color || '#f97316',
        web_setting_hover_color: hover_color,
        web_setting_text_color: text_color,
        logo_url: record.web_setting_logo || '',
        favicon_url: record.web_setting_favicon || '',
        login_image_url: login_image,
        font_family,
        font_size,
        font_weight,
        copyright_text,
        company_os_id: record.company_os_id || null,
      });

      setLogoPreview(record.web_setting_logo || '');
      setFaviconPreview(record.web_setting_favicon || '');
      setLoginImagePreview(login_image);

      if (text_color === '#ffffff') setTextColorMode('white');
      else if (text_color === '#000000') setTextColorMode('black');
      else setTextColorMode('custom');
    }
  }, [webSettings, editId]);

  useEffect(() => {
    applyTheme(formData.web_setting_color, formData.web_setting_hover_color || null);
  }, [formData.web_setting_color, formData.web_setting_hover_color]);

  useEffect(() => {
    applyTextColor(formData.web_setting_text_color);
  }, [formData.web_setting_text_color]);

  const handleInputChange = useCallback((key: keyof WebSetupFormData, value: WebSetupFormData[keyof WebSetupFormData]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleTextColorModeChange = useCallback((mode: 'white' | 'black' | 'custom') => {
    setTextColorMode(mode);
    if (mode === 'white') handleInputChange('web_setting_text_color', '#ffffff');
    else if (mode === 'black') handleInputChange('web_setting_text_color', '#000000');
  }, [handleInputChange]);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'favicon' | 'loginImage') => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onloadend = async () => {
        const result = reader.result as string;
        if (type === 'logo') {
          setLogoPreview(result);
          handleInputChange('logo_url', result);
        } else if (type === 'favicon') {
          const squareResult = await padImageToSquare(result);
          setFaviconPreview(squareResult);
          handleInputChange('favicon_url', squareResult);
        } else if (type === 'loginImage') {
          setLoginImagePreview(result);
          handleInputChange('login_image_url', result);
        }
      };
      reader.readAsDataURL(file);
    },
    [handleInputChange],
  );

  const persistTheme = useCallback((savedId: number | null) => {
    localStorage.setItem('primaryColor', formData.web_setting_color);
    localStorage.setItem('hoverColor', formData.web_setting_hover_color);
    localStorage.setItem('primaryTextColor', formData.web_setting_text_color);
    localStorage.setItem('fontFamily', formData.font_family);
    localStorage.setItem('fontSize', formData.font_size);
    localStorage.setItem('fontWeight', formData.font_weight);
    localStorage.setItem('logoUrl', formData.logo_url);
    localStorage.setItem('faviconUrl', formData.favicon_url);
    localStorage.setItem('browserTitle', formData.browser_title);
    localStorage.setItem('copyrightText', formData.copyright_text);

    if (savedId !== null) {
      const cacheKey = `web_setting_local_cache_${savedId}`;
      localStorage.setItem(
        cacheKey,
        JSON.stringify({
          browser_title: formData.browser_title,
          font_family: formData.font_family,
          font_size: formData.font_size,
          font_weight: formData.font_weight,
          copyright_text: formData.copyright_text,
          web_setting_text_color: formData.web_setting_text_color,
          web_setting_hover_color: formData.web_setting_hover_color,
          login_image_url: formData.login_image_url,
        }),
      );
    }

    applyTheme(formData.web_setting_color, formData.web_setting_hover_color || null);
    applyTextColor(formData.web_setting_text_color);
    applyFonts({ family: formData.font_family, size: formData.font_size, weight: formData.font_weight });
    applyFavicon(formData.favicon_url);
    applyBrowserTitle(formData.browser_title);
  }, [formData]);

  const handleSave = useCallback(async () => {
    const validationError = getFirstValidationError(webSetupFormSchema, formData);
    if (validationError) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', validationError);
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        company_os_id: formData.company_os_id!,
        web_setting_name: formData.company_name,
        web_setting_code: formData.browser_title,
        web_setting_color: formData.web_setting_color,
        web_setting_hover_color: formData.web_setting_hover_color || null,
        web_setting_logo: formData.logo_url,
        web_setting_favicon: formData.favicon_url,
        web_setting_font_family: formData.font_family,
        web_setting_font_size: formData.font_size,
        web_setting_font_weight: formData.font_weight,
        web_setting_login_image: formData.login_image_url,
        web_setting_copyright: formData.copyright_text,
        web_setting_text_color: formData.web_setting_text_color,
      };

      let savedId = editId;
      if (editId !== null) {
        await updateSetting(editId, payload);
      } else {
        const newId = await createSetting(payload);
        if (newId) savedId = newId as number;
      }

      persistTheme(savedId);
      Alert.success('บันทึกสำเร็จ', 'ระบบได้ทำการอัปเดตการตั้งค่าเว็บไซต์และธีมสีเรียบร้อยแล้ว');
      navigate('/parameters/setup-web');
    } catch (err) {
      console.error(err);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSaving(false);
    }
  }, [createSetting, editId, formData, navigate, persistTheme, updateSetting]);

  const handleReset = useCallback(() => {
    Alert.confirm(
      'ยืนยันการคืนค่า',
      'คุณต้องการรีเซ็ตสไตล์และการตั้งค่าทั้งหมดกลับเป็นค่าเริ่มต้นหรือไม่?',
    ).then((result) => {
      if (result.isConfirmed) {
        setFormData({
          ...DEFAULT_SETTINGS,
          company_name: formData.company_name,
          company_os_id: formData.company_os_id,
        });
        setLogoPreview('');
        setFaviconPreview('');
        setLoginImagePreview('');
        setTextColorMode('white');
        Alert.success('รีเซ็ตสำเร็จ', 'คืนค่าสไตล์เริ่มต้นเรียบร้อยแล้ว (อย่าลืมกดบันทึกเพื่อบันทึกการรีเซ็ต)');
      }
    });
  }, [formData.company_name, formData.company_os_id]);

  const removeLogo = useCallback(() => {
    setLogoPreview('');
    handleInputChange('logo_url', '');
  }, [handleInputChange]);

  const removeFavicon = useCallback(() => {
    setFaviconPreview('');
    handleInputChange('favicon_url', '');
  }, [handleInputChange]);

  const removeLoginImage = useCallback(() => {
    setLoginImagePreview('');
    handleInputChange('login_image_url', '');
  }, [handleInputChange]);

  return {
    formData,
    companies: companies || [],
    logoPreview,
    faviconPreview,
    loginImagePreview,
    textColorMode,
    activeTab,
    setActiveTab,
    previewMode,
    setPreviewMode,
    isSaving,
    handleInputChange,
    handleTextColorModeChange,
    handleFileChange,
    handleSave,
    handleReset,
    removeLogo,
    removeFavicon,
    removeLoginImage,
  };
}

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
    id: s.web_setting_id,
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
      const result = await Alert.confirm(
        'ยืนยันการลบ',
        'คุณแน่ใจหรือไม่ที่จะลบการตั้งค่าแบรนดิ้งของบริษัทนี้? ข้อมูลจำลองในเครื่องจะถูกลบออกด้วย',
      );

      if (!result.isConfirmed) return;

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
