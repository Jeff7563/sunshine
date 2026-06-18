import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  TbPalette,
  TbPhoto,
  TbTypography,
  TbWorld,
  TbRefresh,
  TbDeviceFloppy,
  TbLock,
  TbLayoutDashboard,
  TbSettings,
  TbEye,
  TbArrowLeft,
} from 'react-icons/tb';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import SetupPageHeader from '@/features/parameters/shared/components/SetupPageHeader';
import { Alert } from '@/utils/sweetalert';
import { useWebSetting } from '@/regionAPI/wbst/web_setting/hook';
import { applyTheme, applyFonts, applyFavicon, applyBrowserTitle, applyTextColor } from '@/utils/theme';
import { useOgCompany } from '@/regionAPI/og/og_company/hook';

// ── Sub-components (extracted for maintainability) ───────────────────────────
import GeneralTab from '../components/tabs/GeneralTab';
import ColorTab from '../components/tabs/ColorTab';
import FontTab from '../components/tabs/FontTab';
import MediaTab from '../components/tabs/MediaTab';
import DashboardPreview from '../components/preview/DashboardPreview';
import LoginPreview from '../components/preview/LoginPreview';

// ── Shared types & constants ─────────────────────────────────────────────────
import { WebSetupFormData, DEFAULT_SETTINGS } from '../types';

const WebSetupPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const idParam = searchParams.get('id');
  const editId = idParam ? parseInt(idParam, 10) : null;

  const { data: webSettings, createSetting, updateSetting } = useWebSetting();
  const { data: companies } = useOgCompany();

  const [formData, setFormData] = useState<WebSetupFormData>({ ...DEFAULT_SETTINGS });
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [faviconPreview, setFaviconPreview] = useState<string>('');
  const [loginImagePreview, setLoginImagePreview] = useState<string>('');
  const [textColorMode, setTextColorMode] = useState<'white' | 'black' | 'custom'>('white');

  // Tab / preview states
  const [activeTab, setActiveTab] = useState<'general' | 'color' | 'font' | 'media'>('general');
  const [previewMode, setPreviewMode] = useState<'dashboard' | 'login'>('dashboard');
  const [isSaving, setIsSaving] = useState(false);

  // ── Load existing data when editId is provided ──────────────────────────────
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
         *    - const font_family = record.web_setting_font_family || 'Kanit';
         *    - const font_size = record.web_setting_font_size || '14px';
         *    - const font_weight = record.web_setting_font_weight || 'font-normal';
         *    - const copyright_text = record.web_setting_copyright || '...';
         *    - const text_color = record.web_setting_text_color || '#ffffff';
         *    - const hover_color = record.web_setting_hover_color || '';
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
        const hover_color = record.web_setting_hover_color || cached.web_setting_hover_color || '';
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
          company_id: record.company_id || null,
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

  // ── Real-time CSS variable sync (so hover/text color change live in the UI) ──
  useEffect(() => {
    applyTheme(formData.web_setting_color, formData.web_setting_hover_color || null);
  }, [formData.web_setting_color, formData.web_setting_hover_color]);

  useEffect(() => {
    applyTextColor(formData.web_setting_text_color);
  }, [formData.web_setting_text_color]);

  // ── Handlers ─────────────────────────────────────────────────────────────────
  const handleInputChange = (key: keyof WebSetupFormData, value: any) => {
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
    if (!formData.company_id) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกบริษัทสำหรับผูกธีม');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        company_id: formData.company_id,
        web_setting_name: formData.company_name,
        web_setting_code: formData.browser_title,
        web_setting_color: formData.web_setting_color,
        web_setting_hover_color: formData.web_setting_hover_color || null, // null = auto-generate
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
        // createSetting returns the new record's id (number)
        if (newId) savedId = newId as number;
      }

      // ── Persist all settings to localStorage (global keys for theme restore) ──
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

      // ── Per-record cache (used when re-opening the edit form) ─────────────────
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
          })
        );
      }

      // ── Apply changes immediately to the live UI ──────────────────────────────
      applyTheme(formData.web_setting_color, formData.web_setting_hover_color || null);
      applyTextColor(formData.web_setting_text_color);
      applyFonts({ family: formData.font_family, size: formData.font_size, weight: formData.font_weight });
      applyFavicon(formData.favicon_url);
      applyBrowserTitle(formData.browser_title);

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
      'คุณต้องการรีเซ็ตสไตล์และการตั้งค่าทั้งหมดกลับเป็นค่าเริ่มต้นหรือไม่?'
    ).then((result) => {
      if (result.isConfirmed) {
        setFormData({
          ...DEFAULT_SETTINGS,
          company_name: formData.company_name, // keep company name
          company_id: formData.company_id,     // keep company id
        });
        setLogoPreview('');
        setFaviconPreview('');
        setLoginImagePreview('');
        setTextColorMode('white');
        Alert.success('รีเซ็ตสำเร็จ', 'คืนค่าสไตล์เริ่มต้นเรียบร้อยแล้ว (อย่าลืมกดบันทึกเพื่อบันทึกการรีเซ็ต)');
      }
    });
  };

  // ── Render ────────────────────────────────────────────────────────────────────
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

          {/* Action buttons */}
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
              style={{ backgroundColor: formData.web_setting_color, color: formData.web_setting_text_color }}
              className="flex items-center gap-1.5 px-5 py-2 hover:opacity-90 rounded-xl text-xs font-semibold shadow-md transition-all active:scale-95 disabled:opacity-50"
            >
              {isSaving ? (
                <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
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

          {/* ── Left: Tabbed Settings Panel ──────────────────────────────────── */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">

            {/* Panel header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5 bg-slate-50/60">
              <TbSettings className="text-slate-400 text-lg" />
              <div>
                <SectionTitle as="h3" className="text-xs font-bold text-slate-800">
                  เครื่องมือปรับแต่งสไตล์
                </SectionTitle>
                <BodyText className="text-[10px] text-slate-400">เลือกแท็บเพื่อปรับเปลี่ยนการตั้งค่า</BodyText>
              </div>
            </div>

            {/* Tab selector */}
            <div className="flex border-b border-slate-100 text-[11px] font-bold text-slate-500 bg-white">
              {(
                [
                  { key: 'general', label: 'ทั่วไป', icon: TbWorld },
                  { key: 'color',   label: 'สีแอป',  icon: TbPalette },
                  { key: 'font',    label: 'ตัวอักษร', icon: TbTypography },
                  { key: 'media',   label: 'อัปโหลด', icon: TbPhoto },
                ] as const
              ).map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`flex-1 py-3 border-b-2 transition-all flex flex-col items-center gap-1 ${
                    activeTab === key
                      ? 'border-primary-500 text-primary-500 bg-slate-50/20'
                      : 'border-transparent hover:text-slate-800'
                  }`}
                >
                  <Icon size={16} />
                  <BodyText as="span" className="text-[11px] font-bold">{label}</BodyText>
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="p-5 space-y-4 min-h-[320px]">
              {activeTab === 'general' && (
                <GeneralTab
                  formData={formData}
                  onChange={handleInputChange}
                  companies={companies || []}
                />
              )}
              {activeTab === 'color' && (
                <ColorTab
                  formData={formData}
                  onChange={handleInputChange}
                  textColorMode={textColorMode}
                  onTextColorModeChange={handleTextColorModeChange}
                />
              )}
              {activeTab === 'font' && (
                <FontTab formData={formData} onChange={handleInputChange} />
              )}
              {activeTab === 'media' && (
                <MediaTab
                  logoPreview={logoPreview}
                  faviconPreview={faviconPreview}
                  loginImagePreview={loginImagePreview}
                  onLogoFile={(e) => handleFileChange(e, 'logo')}
                  onFaviconFile={(e) => handleFileChange(e, 'favicon')}
                  onLoginImageFile={(e) => handleFileChange(e, 'loginImage')}
                  onLogoRemove={() => { setLogoPreview(''); handleInputChange('logo_url', ''); }}
                  onFaviconRemove={() => { setFaviconPreview(''); handleInputChange('favicon_url', ''); }}
                  onLoginImageRemove={() => { setLoginImagePreview(''); handleInputChange('login_image_url', ''); }}
                />
              )}
            </div>
          </div>

          {/* ── Right: Live Preview Panel ─────────────────────────────────────── */}
          <div className="space-y-4">

            {/* Preview toolbar */}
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

            {/* Preview container */}
            <div
              style={{ fontFamily: formData.font_family }}
              className="bg-white border border-slate-200/80 rounded-2xl shadow-md overflow-hidden min-h-[460px] flex flex-col justify-between transition-all duration-300"
            >
              {previewMode === 'dashboard' ? (
                <DashboardPreview
                  formData={formData}
                  logoPreview={logoPreview}
                  faviconPreview={faviconPreview}
                />
              ) : (
                <LoginPreview
                  formData={formData}
                  logoPreview={logoPreview}
                  faviconPreview={faviconPreview}
                  loginImagePreview={loginImagePreview}
                />
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default WebSetupPage;
