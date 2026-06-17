import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  TbPalette,
  TbPhoto,
  TbTypography,
  TbWorld,
  TbUpload,
  TbRefresh,
  TbDeviceFloppy,
  TbLock,
  TbLayoutDashboard,
  TbSettings,
  TbEye,
  TbChevronDown,
  TbBuildingSkyscraper,
  TbArrowLeft,
  TbCheck,
  TbInfoCircle,
} from 'react-icons/tb';
import { PageTitle, BodyText, SectionTitle, FormField } from '@/components';
import SetupPageHeader from '@/features/parameters/shared/components/SetupPageHeader';
import { Alert } from '@/utils/sweetalert';
import { useWebSetting } from '@/regionAPI/wbst/web_setting/hook';
import { applyTheme, applyFonts, applyFavicon, applyBrowserTitle } from '@/utils/theme';

// Fallback images (Static paths from public folder)
const defaultCover = '/branding/backgrounds/default-login-bg.jpg';
const defaultLogo = '/branding/logos/default-logo.png';

interface WebSetupFormData {
  company_name: string;
  browser_title: string;
  web_setting_color: string;
  web_setting_text_color: string;
  logo_url: string;
  favicon_url: string;
  login_image_url: string;
  font_family: string;
  font_size: string;
  font_weight: string;
  copyright_text: string;
}

const DEFAULT_SETTINGS: WebSetupFormData = {
  company_name: '',
  browser_title: 'Sunshine ERP',
  web_setting_color: '#f97316',
  web_setting_text_color: '#ffffff',
  logo_url: '',
  favicon_url: '',
  login_image_url: '',
  font_family: 'Kanit',
  font_size: '14px',
  font_weight: 'font-normal',
  copyright_text: 'Copyright © 2026 Sunshine ERP. All rights reserved.',
};

const GOOGLE_FONTS = [
  { value: 'Kanit', label: 'Kanit (โค้งมน สวยงาม)' },
];

const FONT_SIZES = [
  { value: '13px', label: 'เล็ก (13px)' },
  { value: '14px', label: 'ปกติ (14px)' },
  { value: '15px', label: 'ปานกลาง (15px)' },
  { value: '16px', label: 'ใหญ่ (16px)' },
];

const FONT_WEIGHTS = [
  { value: 'font-light', label: 'บางเบา (Light)' },
  { value: 'font-normal', label: 'ปกติ (Normal)' },
  { value: 'font-medium', label: 'หนาปานกลาง (Medium)' },
  { value: 'font-semibold', label: 'หนา (Semibold)' },
];

const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-normal text-slate-800 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all bg-white';

const WebSetupPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const idParam = searchParams.get('id');
  const editId = idParam ? parseInt(idParam, 10) : null;

  const { data: webSettings, loading, createSetting, updateSetting } = useWebSetting();

  const [formData, setFormData] = useState<WebSetupFormData>({ ...DEFAULT_SETTINGS });
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [faviconPreview, setFaviconPreview] = useState<string>('');
  const [loginImagePreview, setLoginImagePreview] = useState<string>('');
  const [textColorMode, setTextColorMode] = useState<'white' | 'black' | 'custom'>('white');
  
  // Tab states
  const [activeTab, setActiveTab] = useState<'general' | 'color' | 'font' | 'media'>('general');
  const [previewMode, setPreviewMode] = useState<'dashboard' | 'login'>('dashboard');
  const [isSaving, setIsSaving] = useState(false);

  // Load existing data if editId is provided
  useEffect(() => {
    if (webSettings && webSettings.length > 0 && editId !== null) {
      const record = webSettings.find((s) => s.id === editId);
      if (record) {
        /*
         * =========================================================================
         * NOTE สำหรับขึ้น Production:
         * เมื่อฝั่ง Backend เพิ่มคอลัมน์ใหม่ในตาราง `web_setting` แล้ว:
         * 1. ให้นำการอ่านค่าจาก localStorage (cacheKey) ด้านล่างนี้ออกทั้งหมด
         * 2. เปลี่ยนมาอ่านค่าโดยตรงจากตัวแปร `record` ที่ส่งมาจาก Backend API เช่น:
         *    - const font_family = record.web_setting_font_family || 'Prompt';
         *    - const font_size = record.web_setting_font_size || '14px';
         *    - const font_weight = record.web_setting_font_weight || 'font-normal';
         *    - const copyright_text = record.web_setting_copyright || '...';
         *    - const text_color = record.web_setting_text_color || '#ffffff';
         *    - const login_image = record.web_setting_login_image || '';
         * =========================================================================
         */
        const cacheKey = `web_setting_local_cache_${record.id}`;
        let cached: any = {};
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
        const login_image = cached.login_image_url || '';

        setFormData({
          company_name: record.web_setting_name,
          browser_title,
          web_setting_color: record.web_setting_color || '#f97316',
          web_setting_text_color: text_color,
          logo_url: record.web_setting_logo || '',
          favicon_url: record.web_setting_favicon || '',
          login_image_url: login_image,
          font_family,
          font_size,
          font_weight,
          copyright_text,
        });

        setLogoPreview(record.web_setting_logo || '');
        setFaviconPreview(record.web_setting_favicon || '');
        setLoginImagePreview(login_image);

        if (text_color === '#ffffff') setTextColorMode('white');
        else if (text_color === '#000000') setTextColorMode('black');
        else setTextColorMode('custom');
      }
    }
  }, [webSettings, editId]);

  const handleInputChange = (key: keyof WebSetupFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleTextColorModeChange = (mode: 'white' | 'black' | 'custom') => {
    setTextColorMode(mode);
    if (mode === 'white') handleInputChange('web_setting_text_color', '#ffffff');
    else if (mode === 'black') handleInputChange('web_setting_text_color', '#000000');
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'logo' | 'favicon' | 'loginImage'
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        if (type === 'logo') {
          setLogoPreview(result);
          handleInputChange('logo_url', result);
        } else if (type === 'favicon') {
          setFaviconPreview(result);
          handleInputChange('favicon_url', result);
        } else if (type === 'loginImage') {
          setLoginImagePreview(result);
          handleInputChange('login_image_url', result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!formData.company_name.trim()) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกชื่อบริษัท / องค์กร');
      return;
    }

    setIsSaving(true);
    try {
      // API Payload: Only uses the 5 supported backend database columns
      const payload = {
        web_setting_name: formData.company_name,
        web_setting_code: formData.browser_title, // Save browser title in the code field for now
        web_setting_color: formData.web_setting_color,
        web_setting_logo: formData.logo_url,
        web_setting_favicon: formData.favicon_url,
      };

      let savedId: number | null = editId;

      if (editId !== null) {
        await updateSetting(editId, payload);
      } else {
        const newId = await createSetting(payload);
        savedId = newId;
      }

      /*
       * =========================================================================
       * NOTE สำหรับขึ้น Production:
       * เมื่อฝั่ง Backend รองรับคอลัมน์ใหม่ในตาราง `web_setting` แล้ว:
       * 1. ให้นำการเซฟลง localStorage ด้านล่างนี้ออกทั้งหมด
       * 2. ส่งค่าฟิลด์ใหม่เหล่านี้ไปที่ API ตรง ๆ ในก้อน `payload` ด้านบน (บรรทัด ~190):
       *    const payload = {
       *      web_setting_name: formData.company_name,
       *      web_setting_code: formData.browser_title,
       *      web_setting_color: formData.web_setting_color,
       *      web_setting_logo: formData.logo_url,
       *      web_setting_favicon: formData.favicon_url,
       *      web_setting_font_family: formData.font_family,
       *      web_setting_font_size: formData.font_size,
       *      web_setting_font_weight: formData.font_weight,
       *      web_setting_copyright: formData.copyright_text,
       *      web_setting_text_color: formData.web_setting_text_color,
       *      web_setting_login_image: formData.login_image_url, // (แนะนำว่าควรเป็น File Upload URL แทน Base64 เพื่อประสิทธิภาพที่ดี)
       *    };
       * =========================================================================
       */
      // Save additional styling preferences to localStorage local cache for prototyping
      if (savedId) {
        const cacheData = {
          browser_title: formData.browser_title,
          font_family: formData.font_family,
          font_size: formData.font_size,
          font_weight: formData.font_weight,
          copyright_text: formData.copyright_text,
          web_setting_text_color: formData.web_setting_text_color,
          login_image_url: formData.login_image_url,
        };
        localStorage.setItem(`web_setting_local_cache_${savedId}`, JSON.stringify(cacheData));
      }

      // If this is the currently active company, apply changes immediately
      const activeColor = localStorage.getItem('primaryColor');
      if (!activeColor || activeColor === formData.web_setting_color || editId !== null) {
        localStorage.setItem('primaryColor', formData.web_setting_color);
        localStorage.setItem('fontFamily', formData.font_family);
        localStorage.setItem('fontSize', formData.font_size);
        localStorage.setItem('fontWeight', formData.font_weight);
        localStorage.setItem('logoUrl', formData.logo_url);
        localStorage.setItem('faviconUrl', formData.favicon_url);
        localStorage.setItem('browserTitle', formData.browser_title);
        localStorage.setItem('copyrightText', formData.copyright_text);

        // Apply dynamically
        applyTheme(formData.web_setting_color);
        applyFonts({ family: formData.font_family, size: formData.font_size, weight: formData.font_weight });
        applyFavicon(formData.favicon_url);
        applyBrowserTitle(formData.browser_title);
      }

      Alert.success('บันทึกสำเร็จ', 'ระบบได้ทำการอัปเดตการตั้งค่าเว็บไซต์และธีมสีเรียบร้อยแล้ว');
      navigate('/parameters/setup-web');
    } catch (err) {
      console.error(err);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    Alert.confirm(
      'ยืนยันการคืนค่า',
      'คุณต้องการรีเซ็ตสไตล์และการตั้งค่าทั้งหมดกลับเป็นค่าเริ่มต้นหรือไม่?',
      () => {
        setFormData({
          ...DEFAULT_SETTINGS,
          company_name: formData.company_name, // keep company name
        });
        setLogoPreview('');
        setFaviconPreview('');
        setLoginImagePreview('');
        setTextColorMode('white');
        Alert.success('รีเซ็ตสำเร็จ', 'คืนค่าสไตล์เริ่มต้นเรียบร้อยแล้ว (อย่าลืมกดบันทึกเพื่อบันทึกการรีเซ็ต)');
      }
    );
  };

  const UploadButton = ({
    label,
    accept,
    preview,
    onFile,
    onRemove,
  }: {
    label: string;
    accept: string;
    preview: string;
    onFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onRemove: () => void;
  }) => (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <label className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100 transition-all text-xs font-semibold text-slate-600 select-none whitespace-nowrap">
          <TbUpload size={14} className="text-slate-400" />
          {label}
          <input type="file" accept={accept} onChange={onFile} className="hidden" />
        </label>
        {preview && (
          <button
            type="button"
            onClick={onRemove}
            className="text-[10px] text-rose-500 hover:text-rose-600 hover:underline font-semibold whitespace-nowrap"
          >
            ลบรูปภาพ
          </button>
        )}
      </div>
      {preview && (
        <div className="p-2 border border-slate-100 bg-slate-50/50 rounded-xl max-w-xs flex items-center justify-center overflow-hidden">
          <img src={preview} alt="preview" className="max-h-16 object-contain rounded" />
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="max-w-[calc(1600px-3rem)] mx-auto w-[calc(100%-3rem)] px-5 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/parameters/setup-web')}
              className="flex items-center justify-center p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-all shrink-0"
              title="ย้อนกลับ"
            >
              <TbArrowLeft size={16} />
            </button>
            <SetupPageHeader
              title={editId ? 'แก้ไขตั้งค่าแบรนดิ้ง' : 'สร้างตั้งค่าแบรนดิ้ง'}
              subtitle="กำหนดสีหลัก โลโก้ ฟอนต์ และรูปแบรนด์ของระบบ Sunshine ERP สำหรับองค์กร"
              icon={TbPalette}
            />
          </div>

          {/* Action buttons (Header) */}
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              <TbRefresh size={14} /> รีเซ็ต
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              style={{ backgroundColor: formData.web_setting_color }}
              className="flex items-center gap-1.5 px-5 py-2 text-white hover:opacity-90 rounded-xl text-xs font-semibold shadow-md transition-all active:scale-95 disabled:opacity-50"
            >
              {isSaving ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <TbDeviceFloppy size={15} />
              )}
              บันทึกการตั้งค่า
            </button>
          </div>
        </div>
      </div>

      {/* Main content: 2-column layout */}
      <div className="max-w-[calc(1600px-3rem)] mx-auto w-[calc(100%-3rem)] px-5 pb-10">
        <div className="grid grid-cols-1 xl:grid-cols-[420px_1fr] 2xl:grid-cols-[480px_1fr] gap-6 items-start">
          
          {/* ── ซ้าย: Compact Tabbed Settings Panel ───────────────────────── */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
            
            {/* Header info */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5 bg-slate-50/60">
              <TbSettings className="text-slate-400 text-lg" />
              <div>
                <SectionTitle as="h3" className="text-xs font-bold text-slate-800">
                  เครื่องมือปรับแต่งสไตล์
                </SectionTitle>
                <BodyText className="text-[10px] text-slate-400">เลือกแท็บเพื่อปรับเปลี่ยนการตั้งค่า</BodyText>
              </div>
            </div>

            {/* Tab Switched Selector */}
            <div className="flex border-b border-slate-100 text-[11px] font-bold text-slate-500 bg-white">
              <button
                type="button"
                onClick={() => setActiveTab('general')}
                className={`flex-1 py-3 border-b-2 transition-all flex flex-col items-center gap-1 ${
                  activeTab === 'general'
                    ? 'border-primary-500 text-primary-500 bg-slate-50/20'
                    : 'border-transparent hover:text-slate-800'
                }`}
              >
                <TbWorld size={16} />
                <BodyText as="span" className="text-[11px] font-bold">ทั่วไป</BodyText>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('color')}
                className={`flex-1 py-3 border-b-2 transition-all flex flex-col items-center gap-1 ${
                  activeTab === 'color'
                    ? 'border-primary-500 text-primary-500 bg-slate-50/20'
                    : 'border-transparent hover:text-slate-800'
                }`}
              >
                <TbPalette size={16} />
                <BodyText as="span" className="text-[11px] font-bold">สีแอป</BodyText>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('font')}
                className={`flex-1 py-3 border-b-2 transition-all flex flex-col items-center gap-1 ${
                  activeTab === 'font'
                    ? 'border-primary-500 text-primary-500 bg-slate-50/20'
                    : 'border-transparent hover:text-slate-800'
                }`}
              >
                <TbTypography size={16} />
                <BodyText as="span" className="text-[11px] font-bold">ตัวอักษร</BodyText>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('media')}
                className={`flex-1 py-3 border-b-2 transition-all flex flex-col items-center gap-1 ${
                  activeTab === 'media'
                    ? 'border-primary-500 text-primary-500 bg-slate-50/20'
                    : 'border-transparent hover:text-slate-800'
                }`}
              >
                <TbPhoto size={16} />
                <BodyText as="span" className="text-[11px] font-bold">อัปโหลด</BodyText>
              </button>
            </div>

            {/* Tab Contents */}
            <div className="p-5 space-y-4 min-h-[320px]">
              
              {/* Tab 1: General Info */}
              {activeTab === 'general' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <FormField label="ชื่อองค์กร / บริษัท (Company Name)">
                    <input
                      type="text"
                      value={formData.company_name}
                      onChange={(e) => handleInputChange('company_name', e.target.value)}
                      placeholder="ระบุชื่อบริษัทเต็มของคุณ..."
                      className={inputCls}
                      required
                    />
                  </FormField>
                  
                  <FormField label="ชื่อแท็บเบราว์เซอร์ (Browser Title)">
                    <input
                      type="text"
                      value={formData.browser_title}
                      onChange={(e) => handleInputChange('browser_title', e.target.value)}
                      placeholder="เช่น Sunshine ERP"
                      className={inputCls}
                    />
                  </FormField>

                  <FormField label="ข้อความลิขสิทธิ์ท้ายหน้า (Copyright text)">
                    <input
                      type="text"
                      value={formData.copyright_text}
                      onChange={(e) => handleInputChange('copyright_text', e.target.value)}
                      placeholder="Copyright © 2026 ..."
                      className={inputCls}
                    />
                  </FormField>
                </div>
              )}

              {/* Tab 2: Theme Colors */}
              {activeTab === 'color' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <FormField label="สีหลักของแบรนด์ (Primary Color)">
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={formData.web_setting_color}
                        onChange={(e) => handleInputChange('web_setting_color', e.target.value)}
                        className="w-12 h-10 rounded-xl border border-slate-200 cursor-pointer p-0 bg-transparent shrink-0"
                      />
                      <input
                        type="text"
                        value={formData.web_setting_color}
                        onChange={(e) => handleInputChange('web_setting_color', e.target.value)}
                        placeholder="#F97316"
                        maxLength={7}
                        className={inputCls + ' uppercase font-mono'}
                      />
                    </div>
                  </FormField>

                  <FormField label="สีตัวอักษรบนพื้นสีหลัก (Button Text Color)">
                    <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200/50 gap-0.5">
                      {(['white', 'black', 'custom'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => handleTextColorModeChange(mode)}
                          className={`flex-1 text-[10px] py-2 rounded-lg font-semibold transition-all ${
                            textColorMode === mode
                              ? 'bg-white text-slate-800 shadow-sm border border-slate-200/40'
                              : 'text-slate-500 hover:text-slate-700'
                          }`}
                        >
                          {mode === 'white' ? 'สีขาว (#FFF)' : mode === 'black' ? 'สีดำ (#000)' : 'กำหนดเอง'}
                        </button>
                      ))}
                    </div>
                  </FormField>

                  {textColorMode === 'custom' && (
                    <FormField label="สีตัวอักษรกำหนดเอง">
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={formData.web_setting_text_color}
                          onChange={(e) => handleInputChange('web_setting_text_color', e.target.value)}
                          className="w-12 h-10 rounded-xl border border-slate-200 cursor-pointer p-0 bg-transparent shrink-0"
                        />
                        <input
                          type="text"
                          value={formData.web_setting_text_color}
                          onChange={(e) => handleInputChange('web_setting_text_color', e.target.value)}
                          placeholder="#000000"
                          maxLength={7}
                          className={inputCls + ' uppercase font-mono'}
                        />
                      </div>
                    </FormField>
                  )}

                  <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl flex items-start gap-2">
                    <TbInfoCircle className="text-blue-500 mt-0.5 shrink-0" size={14} />
                    <BodyText as="p" className="text-[10px] text-blue-600 leading-snug">
                      ควรเลือกคู่สีที่มีคอนทราสต์ชัดเจน เช่น สีปุ่มหลักเข้ม คู่กับตัวอักษรสีขาว เพื่อความง่ายและสะดวกต่อผู้ใช้งานระบบ
                    </BodyText>
                  </div>
                </div>
              )}

              {/* Tab 3: Typography */}
              {activeTab === 'font' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <FormField label="ฟอนต์หลักของระบบ (Google Font)">
                    <select
                      value={formData.font_family}
                      onChange={(e) => handleInputChange('font_family', e.target.value)}
                      className={inputCls + ' cursor-pointer'}
                    >
                      {GOOGLE_FONTS.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <div className="grid grid-cols-2 gap-3">
                    <FormField label="ขนาดตัวอักษรหลัก">
                      <select
                        value={formData.font_size}
                        onChange={(e) => handleInputChange('font_size', e.target.value)}
                        className={inputCls + ' cursor-pointer'}
                      >
                        {FONT_SIZES.map((sz) => (
                          <option key={sz.value} value={sz.value}>
                            {sz.label}
                          </option>
                        ))}
                      </select>
                    </FormField>
                    <FormField label="น้ำหนักตัวอักษร">
                      <select
                        value={formData.font_weight}
                        onChange={(e) => handleInputChange('font_weight', e.target.value)}
                        className={inputCls + ' cursor-pointer'}
                      >
                        {FONT_WEIGHTS.map((w) => (
                          <option key={w.value} value={w.value}>
                            {w.label}
                          </option>
                        ))}
                      </select>
                    </FormField>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase">กล่องพรีวิวตัวอักษร</label>
                    <div
                      className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-slate-700 select-none overflow-hidden"
                      style={{ fontFamily: formData.font_family, fontSize: formData.font_size }}
                    >
                      <span className={formData.font_weight}>
                        ภาษาไทย: สวัสดีปีใหม่ ยินดีต้อนรับเข้าสู่ระบบ Sunshine ERP<br />
                        English: The quick brown fox jumps over the lazy dog.
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 4: Media Uploads */}
              {activeTab === 'media' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <FormField label="โลโก้บริษัท (ไฟล์ .png, .jpg หรือ .svg)">
                    <UploadButton
                      label="อัปโหลดโลโก้"
                      accept="image/png, image/jpeg, image/svg+xml"
                      preview={logoPreview}
                      onFile={(e) => handleFileChange(e, 'logo')}
                      onRemove={() => {
                        setLogoPreview('');
                        handleInputChange('logo_url', '');
                      }}
                    />
                  </FormField>

                  <FormField label="ไอคอนเว็บ / Favicon (ไฟล์ .ico หรือ .svg)">
                    <UploadButton
                      label="อัปโหลด Favicon"
                      accept="image/x-icon, image/svg+xml"
                      preview={faviconPreview}
                      onFile={(e) => handleFileChange(e, 'favicon')}
                      onRemove={() => {
                        setFaviconPreview('');
                        handleInputChange('favicon_url', '');
                      }}
                    />
                  </FormField>

                  <FormField label="รูปพื้นหลังหน้าล็อกอิน (ไฟล์ .jpg หรือ .webp)">
                    <UploadButton
                      label="อัปโหลดรูปพื้นหลัง"
                      accept="image/jpeg, image/webp"
                      preview={loginImagePreview}
                      onFile={(e) => handleFileChange(e, 'loginImage')}
                      onRemove={() => {
                        setLoginImagePreview('');
                        handleInputChange('login_image_url', '');
                      }}
                    />
                  </FormField>
                </div>
              )}

            </div>
          </div>

          {/* ── ขวา: Live Preview Panel ─────────────────────────────────── */}
          <div className="space-y-4">
            
            {/* Live Preview Switch Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/85 shadow-sm">
              <div className="flex items-center gap-2">
                <span
                  style={{ backgroundColor: `${formData.web_setting_color}15`, color: formData.web_setting_color }}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-lg shrink-0"
                >
                  <TbEye size={16} />
                </span>
                <div>
                  <SectionTitle as="h3" className="text-xs font-bold text-slate-800">
                    จอแสดงผลพรีวิว
                  </SectionTitle>
                  <BodyText className="text-[10px] text-slate-400">ตัวอย่างจำลองความแม่นยำสูง</BodyText>
                </div>
              </div>

              {/* Toggle controls */}
              <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200/50">
                <button
                  type="button"
                  onClick={() => setPreviewMode('dashboard')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-semibold transition-all ${
                    previewMode === 'dashboard'
                      ? 'bg-white text-slate-800 shadow-sm border border-slate-200/30'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <TbLayoutDashboard size={14} />
                  แผงควบคุมระบบ (Dashboard)
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('login')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-semibold transition-all ${
                    previewMode === 'login'
                      ? 'bg-white text-slate-800 shadow-sm border border-slate-200/30'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <TbLock size={14} />
                  หน้าเข้าสู่ระบบ (Login)
                </button>
              </div>
            </div>

            {/* PREVIEW CONTAINER */}
            <div 
              style={{ fontFamily: formData.font_family }}
              className="bg-white border border-slate-200/80 rounded-2xl shadow-md overflow-hidden min-h-[460px] flex flex-col justify-between transition-all duration-300"
            >
              
              {/* Desktop Dashboard Mockup */}
              {previewMode === 'dashboard' ? (
                <div className="flex flex-col h-[460px] animate-in fade-in duration-300">
                  {/* Browser Bar */}
                  <div className="bg-slate-100 border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between shrink-0 select-none">
                    <div className="text-[9px] text-slate-400 font-bold tracking-wide flex items-center gap-1.5 min-w-0">
                      {faviconPreview ? (
                        <img src={faviconPreview} alt="Favicon" className="w-3.5 h-3.5 object-contain" />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full bg-slate-300" />
                      )}
                      <span className="truncate max-w-[200px]">{formData.browser_title}</span>
                    </div>
                    {/* Fake window buttons */}
                    <div className="flex gap-1">
                      <span className="w-2 h-2 rounded-full bg-slate-300" />
                      <span className="w-2 h-2 rounded-full bg-slate-300" />
                      <span className="w-2 h-2 rounded-full bg-slate-300" />
                    </div>
                  </div>

                  {/* App Layout body */}
                  <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar */}
                    <div className="w-[180px] bg-slate-900 text-slate-400 flex flex-col justify-between p-3 border-r border-slate-800 shrink-0 select-none">
                      <div className="space-y-4">
                        {/* Sidebar logo */}
                        <div className="px-2 py-1 flex items-center gap-2 border-b border-slate-800 pb-3">
                          {logoPreview ? (
                            <img src={logoPreview} alt="Logo" className="h-6 object-contain max-w-[120px]" />
                          ) : (
                            <div className="flex items-center gap-1.5 truncate">
                              <div
                                className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-black shrink-0"
                                style={{ backgroundColor: formData.web_setting_color, color: formData.web_setting_text_color }}
                              >
                                {formData.company_name ? formData.company_name.charAt(0) : 'S'}
                              </div>
                              <span className="text-[10px] font-black text-white truncate max-w-[90px]">
                                {formData.company_name || 'Sunshine ERP'}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Sidebar Nav menu */}
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[10px] font-medium text-slate-500 cursor-default">
                            <TbLayoutDashboard size={12} />
                            <span>แผงควบคุม</span>
                          </div>
                          
                          {/* Active branding tab using brand color */}
                          <div
                            style={{ backgroundColor: formData.web_setting_color, color: formData.web_setting_text_color }}
                            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[10px] font-bold shadow-sm cursor-default"
                          >
                            <TbPalette size={12} />
                            <span className="truncate">จัดการเว็บ</span>
                          </div>

                          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[10px] font-medium text-slate-500 cursor-default">
                            <TbSettings size={12} />
                            <span>ตั้งค่าระบบ</span>
                          </div>
                        </div>
                      </div>
                      <div className="px-2.5 border-t border-slate-800 pt-2 text-[8px] text-slate-600 font-mono">v1.5.0-production</div>
                    </div>

                    {/* Right content area */}
                    <div className="flex-1 flex flex-col justify-between bg-slate-50/50 overflow-hidden">
                      {/* Header navbar */}
                      <div className="bg-white border-b border-slate-200/50 px-4 py-2.5 flex items-center justify-between shadow-sm h-11 shrink-0 select-none">
                        <div className="text-[9px] font-medium text-slate-400 flex items-center gap-1">
                          <span>ตั้งค่าระบบ</span>
                          <span>/</span>
                          <span className="text-slate-600 font-semibold">จัดการเว็บ</span>
                        </div>
                        {/* Profile mock */}
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <div className="text-[9px] font-bold text-slate-700 leading-tight">IT Admin</div>
                            <div className="text-[7px] text-slate-400">HQ Center</div>
                          </div>
                          <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[9px] font-black text-slate-600">
                            AD
                          </div>
                        </div>
                      </div>

                      {/* Content panel mock */}
                      <div className="p-4 space-y-3 flex-1 overflow-y-auto">
                        <div className="flex items-center justify-between">
                          <div>
                            <SectionTitle as="h4" className="text-xs font-bold text-slate-800 leading-tight">ตัวอย่างตารางระบบ</SectionTitle>
                            <BodyText className="text-[9px] text-slate-400">
                              ขนาดตัวอักษร {formData.font_size} / สไตล์ {formData.font_weight}
                            </BodyText>
                          </div>
                          <span
                            className="px-2 py-0.5 rounded-full text-[8px] uppercase font-bold tracking-widest"
                            style={{ backgroundColor: `${formData.web_setting_color}1a`, color: formData.web_setting_color }}
                          >
                            Active
                          </span>
                        </div>

                        {/* Mock input states */}
                        <div className="bg-white border border-slate-200/50 rounded-xl p-3 shadow-sm space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <BodyText as="label" className="text-[9px] font-bold text-slate-400 uppercase block mb-1">ช่องป้อนข้อมูล (ปกติ)</BodyText>
                              <input
                                readOnly
                                value="ข้อความทั่วไป..."
                                style={{ fontSize: formData.font_size }}
                                className={`w-full px-2.5 py-1.5 border border-slate-200 rounded-lg outline-none bg-slate-50/50 text-slate-700 ${formData.font_weight}`}
                              />
                            </div>
                            <div>
                              <BodyText as="label" className="text-[9px] font-bold text-slate-400 uppercase block mb-1">ช่องป้อนข้อมูล (โฟกัส)</BodyText>
                              <input
                                readOnly
                                value="กำลังพิมพ์ข้อมูล..."
                                style={{ borderColor: formData.web_setting_color, fontSize: formData.font_size }}
                                className={`w-full px-2.5 py-1.5 border rounded-lg outline-none bg-white text-slate-800 ${formData.font_weight}`}
                              />
                            </div>
                          </div>

                          {/* Mock buttons */}
                          <div className="flex gap-2 justify-end">
                            <button
                              type="button"
                              className="px-3 py-1.5 border border-slate-200 text-slate-500 rounded-lg text-[9px] font-semibold bg-white"
                            >
                              ยกเลิก
                            </button>
                            <button
                              type="button"
                              style={{ backgroundColor: formData.web_setting_color, color: formData.web_setting_text_color }}
                              className="px-3.5 py-1.5 rounded-lg text-[9px] font-semibold shadow-sm flex items-center gap-1 active:scale-95 transition-transform"
                            >
                              <TbCheck size={11} />
                              ตกลง
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Footer bar */}
                      <div className="border-t border-slate-200/50 bg-white px-4 py-2 flex items-center justify-between text-[8px] text-slate-400 shrink-0 h-8">
                        <BodyText as="span" className="truncate max-w-[240px] text-[8px] text-slate-400">{formData.copyright_text}</BodyText>
                        <BodyText as="span" className="font-semibold text-[8px] text-slate-400">Sunshine ERP</BodyText>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* HIGH FIDELITY LOGIN PAGE MOCKUP */
                <div className="flex flex-col h-[460px] animate-in fade-in duration-300">
                  {/* Browser Bar */}
                  <div className="bg-slate-100 border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between shrink-0 select-none">
                    <div className="text-[9px] text-slate-400 font-bold tracking-wide flex items-center gap-1.5 min-w-0">
                      {faviconPreview ? (
                        <img src={faviconPreview} alt="Favicon" className="w-3.5 h-3.5 object-contain" />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full bg-slate-300" />
                      )}
                      <span>เข้าสู่ระบบ Sunshine ERP</span>
                    </div>
                    <div className="flex gap-1">
                      <span className="w-2 h-2 rounded-full bg-slate-300" />
                      <span className="w-2 h-2 rounded-full bg-slate-300" />
                      <span className="w-2 h-2 rounded-full bg-slate-300" />
                    </div>
                  </div>

                  {/* Login page split layout */}
                  <div className="flex-1 grid grid-cols-2 overflow-hidden bg-slate-100/50">
                    {/* Left: cover showroom image */}
                    <div
                      className="relative overflow-hidden bg-slate-950 select-none bg-cover bg-center"
                      style={{ backgroundImage: `url(${loginImagePreview || defaultCover})` }}
                    >
                      {/* Dark overlay */}
                      <div
                        className="absolute inset-0"
                        style={{ background: 'linear-gradient(to top, rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.1) 48%, rgba(0, 0, 0, 0.22))' }}
                      />
                      
                      {/* Brand marketing text */}
                      <div className="absolute bottom-5 left-4 right-4 text-white z-10 space-y-1">
                        <BodyText as="p" className="text-[11px] font-bold leading-tight text-white">ระบบจัดการโชว์รูมและงานขาย</BodyText>
                        <BodyText as="p" className="text-[8px] text-white/80 leading-normal">ใช้งานได้ครบ จบในแพลตฟอร์มเดียว</BodyText>
                      </div>
                    </div>

                    {/* Right: login form */}
                    <div className="bg-white p-5 flex flex-col justify-center overflow-y-auto">
                      {/* Logo container */}
                      <div className="flex justify-center mb-3">
                        {logoPreview ? (
                          <img src={logoPreview} alt="Logo" className="h-6 object-contain max-w-[100px]" />
                        ) : (
                          <img src={defaultLogo} alt="Logo" className="h-6 object-contain max-w-[100px]" />
                        )}
                      </div>

                      {/* Welcome text */}
                      <div className="space-y-0.5 mb-3">
                        <PageTitle
                          as="p"
                          style={{ color: formData.web_setting_color }}
                          className="text-[18px] font-black leading-none tracking-tight"
                        >
                          Welcome back
                        </PageTitle>
                        <BodyText className="text-[8px] text-slate-400">เข้าสู่ระบบเพื่อเริ่มงานของคุณ</BodyText>
                      </div>

                      {/* Fake inputs */}
                      <div className="space-y-2 text-left">
                        <div>
                          <BodyText as="label" className="block text-[8px] font-semibold text-slate-700 mb-0.5">UKHID</BodyText>
                          <input
                            readOnly
                            placeholder="Enter your UKHID"
                            className="h-7 w-full rounded-md border border-slate-200 bg-slate-50/50 px-2 text-[9px] outline-none"
                          />
                        </div>
                        <div>
                          <BodyText as="label" className="block text-[8px] font-semibold text-slate-700 mb-0.5">Password</BodyText>
                          <div className="relative">
                            <input
                              readOnly
                              type="password"
                              value="password"
                              className="h-7 w-full rounded-md border border-slate-200 bg-slate-50/50 px-2 pr-6 text-[9px] outline-none"
                            />
                            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400">
                              <TbEye size={10} />
                            </span>
                          </div>
                        </div>
                        <div>
                          <BodyText as="label" className="block text-[8px] font-semibold text-slate-700 mb-0.5">บริษัท / สาขา</BodyText>
                          <div className="h-7 w-full rounded-md border border-slate-200 bg-slate-50/50 px-2 text-[9px] text-slate-400 flex items-center justify-between">
                            <BodyText as="span" className="truncate max-w-[110px] text-[9px] text-slate-400">
                              {formData.company_name || '-- เลือกบริษัท --'}
                            </BodyText>
                            <TbChevronDown size={10} className="shrink-0" />
                          </div>
                        </div>

                        {/* Remember checkbox */}
                        <div className="flex items-center gap-1.5 pt-0.5">
                          <input
                            type="checkbox"
                            checked
                            readOnly
                            className="h-3 w-3 rounded border border-slate-300"
                            style={{ accentColor: formData.web_setting_color }}
                          />
                          <BodyText as="label" className="text-[8px] text-slate-500 font-semibold">Remember me</BodyText>
                        </div>

                        {/* Submit button */}
                        <button
                          type="button"
                          className="h-7.5 w-full rounded-md flex items-center justify-center text-[9px] font-bold text-white shadow-sm transition-transform active:scale-98"
                          style={{ backgroundColor: '#000000' }}
                        >
                          <BodyText as="span" className="text-[9px] font-bold text-white">Sign in to your account</BodyText>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default WebSetupPage;
