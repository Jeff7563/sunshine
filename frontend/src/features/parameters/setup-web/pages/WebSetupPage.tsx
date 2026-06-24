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
import { useCompanySetup } from '@/regionAPI';

// โ”€โ”€ Sub-components (extracted for maintainability) โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€
import GeneralTab from '../components/tabs/GeneralTab';
import ColorTab from '../components/tabs/ColorTab';
import FontTab from '../components/tabs/FontTab';
import MediaTab from '../components/tabs/MediaTab';
import DashboardPreview from '../components/preview/DashboardPreview';
import LoginPreview from '../components/preview/LoginPreview';

// โ”€โ”€ Shared types & constants โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€
import { WebSetupFormData, DEFAULT_SETTINGS } from '../types';

const WebSetupPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const idParam = searchParams.get('id');
  const editId = idParam ? parseInt(idParam, 10) : null;

  const { data: webSettings, createSetting, updateSetting } = useWebSetting();
  const { data: companies } = useCompanySetup();

  const [formData, setFormData] = useState<WebSetupFormData>({ ...DEFAULT_SETTINGS });
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [faviconPreview, setFaviconPreview] = useState<string>('');
  const [loginImagePreview, setLoginImagePreview] = useState<string>('');
  const [textColorMode, setTextColorMode] = useState<'white' | 'black' | 'custom'>('white');

  // Tab / preview states
  const [activeTab, setActiveTab] = useState<'general' | 'color' | 'font' | 'media'>('general');
  const [previewMode, setPreviewMode] = useState<'dashboard' | 'login'>('dashboard');
  const [isSaving, setIsSaving] = useState(false);

  // โ”€โ”€ Load existing data when editId is provided โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€
  useEffect(() => {
    if (webSettings && webSettings.length > 0 && editId !== null) {
      const record = webSettings.find((s) => s.id === editId);
      if (record) {
        /*
         * =========================================================================
         * NOTE เธชเธณเธซเธฃเธฑเธเธเธถเนเธ Production:
         * เน€เธกเธทเนเธญเธเธฑเนเธ Backend เน€เธเธดเนเธกเธเธญเธฅเธฑเธกเธเนเนเธซเธกเนเนเธเธ•เธฒเธฃเธฒเธ `web_setting` เนเธฅเนเธง:
         * 1. เนเธซเนเธเธณเธเธฒเธฃเธญเนเธฒเธเธเนเธฒเธเธฒเธ localStorage (cacheKey) เธ”เนเธฒเธเธฅเนเธฒเธเธเธตเนเธญเธญเธเธ—เธฑเนเธเธซเธกเธ”
         * 2. เน€เธเธฅเธตเนเธขเธเธกเธฒเธญเนเธฒเธเธเนเธฒเนเธ”เธขเธ•เธฃเธเธเธฒเธเธ•เธฑเธงเนเธเธฃ `record` เธ—เธตเนเธชเนเธเธกเธฒเธเธฒเธ Backend API เน€เธเนเธ:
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
        const copyright_text = cached.copyright_text || 'Copyright ยฉ 2026 Sunshine ERP. All rights reserved.';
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
          company_os_id: record.company_os_id || null,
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

  // โ”€โ”€ Real-time CSS variable sync (so hover/text color change live in the UI) โ”€โ”€
  useEffect(() => {
    applyTheme(formData.web_setting_color, formData.web_setting_hover_color || null);
  }, [formData.web_setting_color, formData.web_setting_hover_color]);

  useEffect(() => {
    applyTextColor(formData.web_setting_text_color);
  }, [formData.web_setting_text_color]);

  // โ”€โ”€ Handlers โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€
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
      Alert.warning('เธเนเธญเธกเธนเธฅเนเธกเนเธเธฃเธเธ–เนเธงเธ', 'เธเธฃเธธเธ“เธฒเธเธฃเธญเธเธเธทเนเธญเธเธฃเธดเธฉเธฑเธ— / เธญเธเธเนเธเธฃ');
      return;
    }
    if (!formData.company_os_id) {
      Alert.warning('เธเนเธญเธกเธนเธฅเนเธกเนเธเธฃเธเธ–เนเธงเธ', 'เธเธฃเธธเธ“เธฒเน€เธฅเธทเธญเธเธเธฃเธดเธฉเธฑเธ—เธชเธณเธซเธฃเธฑเธเธเธนเธเธเธตเธก');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        company_os_id: formData.company_os_id,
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

      // โ”€โ”€ Persist all settings to localStorage (global keys for theme restore) โ”€โ”€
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

      // โ”€โ”€ Per-record cache (used when re-opening the edit form) โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€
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

      // โ”€โ”€ Apply changes immediately to the live UI โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€
      applyTheme(formData.web_setting_color, formData.web_setting_hover_color || null);
      applyTextColor(formData.web_setting_text_color);
      applyFonts({ family: formData.font_family, size: formData.font_size, weight: formData.font_weight });
      applyFavicon(formData.favicon_url);
      applyBrowserTitle(formData.browser_title);

      Alert.success('เธเธฑเธเธ—เธถเธเธชเธณเน€เธฃเนเธ', 'เธฃเธฐเธเธเนเธ”เนเธ—เธณเธเธฒเธฃเธญเธฑเธเน€เธ”เธ•เธเธฒเธฃเธ•เธฑเนเธเธเนเธฒเน€เธงเนเธเนเธเธ•เนเนเธฅเธฐเธเธตเธกเธชเธตเน€เธฃเธตเธขเธเธฃเนเธญเธขเนเธฅเนเธง');
      navigate('/parameters/setup-web');
    } catch (err) {
      console.error(err);
      Alert.error('เน€เธเธดเธ”เธเนเธญเธเธดเธ”เธเธฅเธฒเธ”', 'เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธเธฑเธเธ—เธถเธเธเนเธญเธกเธนเธฅเนเธ”เน เธเธฃเธธเธ“เธฒเธฅเธญเธเนเธซเธกเนเธญเธตเธเธเธฃเธฑเนเธ');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    Alert.confirm(
      'เธขเธทเธเธขเธฑเธเธเธฒเธฃเธเธทเธเธเนเธฒ',
      'เธเธธเธ“เธ•เนเธญเธเธเธฒเธฃเธฃเธตเน€เธเนเธ•เธชเนเธ•เธฅเนเนเธฅเธฐเธเธฒเธฃเธ•เธฑเนเธเธเนเธฒเธ—เธฑเนเธเธซเธกเธ”เธเธฅเธฑเธเน€เธเนเธเธเนเธฒเน€เธฃเธดเนเธกเธ•เนเธเธซเธฃเธทเธญเนเธกเน?'
    ).then((result) => {
      if (result.isConfirmed) {
        setFormData({
          ...DEFAULT_SETTINGS,
          company_name: formData.company_name, // keep company name
          company_os_id: formData.company_os_id,     // keep company id
        });
        setLogoPreview('');
        setFaviconPreview('');
        setLoginImagePreview('');
        setTextColorMode('white');
        Alert.success('เธฃเธตเน€เธเนเธ•เธชเธณเน€เธฃเนเธ', 'เธเธทเธเธเนเธฒเธชเนเธ•เธฅเนเน€เธฃเธดเนเธกเธ•เนเธเน€เธฃเธตเธขเธเธฃเนเธญเธขเนเธฅเนเธง (เธญเธขเนเธฒเธฅเธทเธกเธเธ”เธเธฑเธเธ—เธถเธเน€เธเธทเนเธญเธเธฑเธเธ—เธถเธเธเธฒเธฃเธฃเธตเน€เธเนเธ•)');
      }
    });
  };

  // โ”€โ”€ Render โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€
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
              title="เธขเนเธญเธเธเธฅเธฑเธ"
            >
              <TbArrowLeft size={16} />
            </button>
            <SetupPageHeader
              title={editId ? 'เนเธเนเนเธเธ•เธฑเนเธเธเนเธฒเนเธเธฃเธเธ”เธดเนเธ' : 'เธชเธฃเนเธฒเธเธ•เธฑเนเธเธเนเธฒเนเธเธฃเธเธ”เธดเนเธ'}
              subtitle="เธเธณเธซเธเธ”เธชเธตเธซเธฅเธฑเธ เนเธฅเนเธเน เธเธญเธเธ•เน เนเธฅเธฐเธฃเธนเธเนเธเธฃเธเธ”เนเธเธญเธเธฃเธฐเธเธ Sunshine ERP เธชเธณเธซเธฃเธฑเธเธญเธเธเนเธเธฃ"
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
              <TbRefresh size={14} /> เธฃเธตเน€เธเนเธ•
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
              เธเธฑเธเธ—เธถเธเธเธฒเธฃเธ•เธฑเนเธเธเนเธฒ
            </button>
          </div>
        </div>
      </div>

      {/* Main content: 2-column layout */}
      <div className="max-w-[calc(1600px-3rem)] mx-auto w-[calc(100%-3rem)] px-5 pb-10">
        <div className="grid grid-cols-1 xl:grid-cols-[420px_1fr] 2xl:grid-cols-[480px_1fr] gap-6 items-start">

          {/* โ”€โ”€ Left: Tabbed Settings Panel โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€ */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">

            {/* Panel header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5 bg-slate-50/60">
              <TbSettings className="text-slate-400 text-lg" />
              <div>
                <SectionTitle as="h3" className="text-xs font-bold text-slate-800">
                  เน€เธเธฃเธทเนเธญเธเธกเธทเธญเธเธฃเธฑเธเนเธ•เนเธเธชเนเธ•เธฅเน
                </SectionTitle>
                <BodyText className="text-[10px] text-slate-400">เน€เธฅเธทเธญเธเนเธ—เนเธเน€เธเธทเนเธญเธเธฃเธฑเธเน€เธเธฅเธตเนเธขเธเธเธฒเธฃเธ•เธฑเนเธเธเนเธฒ</BodyText>
              </div>
            </div>

            {/* Tab selector */}
            <div className="flex border-b border-slate-100 text-[11px] font-bold text-slate-500 bg-white">
              {(
                [
                  { key: 'general', label: 'เธ—เธฑเนเธงเนเธ', icon: TbWorld },
                  { key: 'color',   label: 'เธชเธตเนเธญเธ',  icon: TbPalette },
                  { key: 'font',    label: 'เธ•เธฑเธงเธญเธฑเธเธฉเธฃ', icon: TbTypography },
                  { key: 'media',   label: 'เธญเธฑเธเนเธซเธฅเธ”', icon: TbPhoto },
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

          {/* โ”€โ”€ Right: Live Preview Panel โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€ */}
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
                    เธเธญเนเธชเธ”เธเธเธฅเธเธฃเธตเธงเธดเธง
                  </SectionTitle>
                  <BodyText className="text-[10px] text-slate-400">เธ•เธฑเธงเธญเธขเนเธฒเธเธเธณเธฅเธญเธเธเธงเธฒเธกเนเธกเนเธเธขเธณเธชเธนเธ</BodyText>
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
                  เนเธเธเธเธงเธเธเธธเธกเธฃเธฐเธเธ (Dashboard)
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
                  เธซเธเนเธฒเน€เธเนเธฒเธชเธนเนเธฃเธฐเธเธ (Login)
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
