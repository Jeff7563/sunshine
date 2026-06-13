import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
} from 'react-icons/tb';
import { BodyText, SectionTitle, FormField } from '@/components';
import SetupPageHeader from '@/features/parameters/shared/components/SetupPageHeader';
import { Alert } from '@/utils/sweetalert';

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
  company_name: 'บริษัท แกรนด์ซันไชน์ จำกัด',
  browser_title: 'Sunshine ERP',
  web_setting_color: '#f97316',
  web_setting_text_color: '#ffffff',
  logo_url: '/assets/logo/logo-ukh.png',
  favicon_url: '',
  login_image_url: '',
  font_family: 'Prompt',
  font_size: '14px',
  font_weight: 'font-normal',
  copyright_text: 'Copyright © 2026 Sunshine ERP. All rights reserved.',
};

const GOOGLE_FONTS = [
  { value: 'Prompt', label: 'Prompt (แนะนำ - โมเดิร์น อ่านง่าย)' },
  { value: 'Sarabun', label: 'Sarabun (ทางการ เป็นระเบียบ)' },
  { value: 'Kanit', label: 'Kanit (โค้งมน สวยงาม)' },
  { value: 'Inter', label: 'Inter (สากล เรียบหรู)' },
  { value: 'Roboto', label: 'Roboto (มาตรฐาน อ่านง่าย)' },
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
  'w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-normal text-gray-800 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all bg-white';

const SectionCard = ({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
    <div className="flex items-center gap-2.5 px-5 py-3.5 border-b border-slate-100 bg-slate-50/60">
      <span className="text-primary-500 text-lg">{icon}</span>
      <span className="text-sm font-semibold text-slate-800">{title}</span>
    </div>
    <div className="px-5 py-4 space-y-4">{children}</div>
  </div>
);

const WebSetupPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<WebSetupFormData>({ ...DEFAULT_SETTINGS });
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [faviconPreview, setFaviconPreview] = useState<string>('');
  const [loginImagePreview, setLoginImagePreview] = useState<string>('');
  const [textColorMode, setTextColorMode] = useState<'white' | 'black' | 'custom'>('white');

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
        if (type === 'logo') { setLogoPreview(result); handleInputChange('logo_url', result); }
        else if (type === 'favicon') { setFaviconPreview(result); handleInputChange('favicon_url', result); }
        else if (type === 'loginImage') { setLoginImagePreview(result); handleInputChange('login_image_url', result); }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    Alert.success('บันทึกสำเร็จ', 'ระบบได้ทำการอัปเดตการตั้งค่าเว็บไซต์และธีมสีเรียบร้อยแล้ว');
  };

  const handleReset = () => {
    Alert.confirm(
      'ยืนยันการคืนค่า',
      'คุณต้องการรีเซ็ตสไตล์และการตั้งค่าทั้งหมดกลับเป็นค่าเริ่มต้นหรือไม่?',
      () => {
        setFormData({ ...DEFAULT_SETTINGS });
        setLogoPreview('');
        setFaviconPreview('');
        setLoginImagePreview('');
        setTextColorMode('white');
        Alert.success('รีเซ็ตสำเร็จ', 'คืนค่าสไตล์เริ่มต้นเรียบร้อยแล้ว');
      }
    );
  };

  const UploadButton = ({
    label, accept, preview, onFile, onRemove,
  }: {
    label: string; accept: string; preview: string;
    onFile: (e: React.ChangeEvent<HTMLInputElement>) => void; onRemove: () => void;
  }) => (
    <div className="flex items-center gap-3">
      <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100 transition-all text-xs font-medium text-slate-600 whitespace-nowrap">
        <TbUpload size={15} />{label}
        <input type="file" accept={accept} onChange={onFile} className="hidden" />
      </label>
      {preview && <button onClick={onRemove} className="text-xs text-rose-500 hover:underline font-medium whitespace-nowrap">ลบ</button>}
      {preview && <img src={preview} alt="preview" className="h-8 max-w-[80px] object-contain rounded border border-slate-200" />}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="max-w-[calc(1600px-3rem)] mx-auto w-[calc(100%-3rem)] px-5 py-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate('/parameters/setup-web')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-all text-xs font-medium shrink-0"
          >
            <TbArrowLeft size={16} /> ย้อนกลับ
          </button>
          <SetupPageHeader
            title="ตั้งค่าแบรนดิ้ง"
            subtitle="ตั้งค่ารูปแบรนด์บริษัท ธีมสี โลโก้ และรูปแบบตัวอักษรของระบบ Sunshine ERP"
            icon={TbPalette}
          />
        </div>
      </div>

      {/* Main content: 2-column layout */}
      <div className="max-w-[calc(1600px-3rem)] mx-auto w-[calc(100%-3rem)] px-5 pb-10">
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_460px] 2xl:grid-cols-[1fr_540px] gap-8 items-start">

          {/* ── ซ้าย: 4 cards การตั้งค่า ────────────────────────────────────── */}
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <TbSettings className="text-primary-500 text-xl" />
              <SectionTitle as="h3" className="text-base font-bold text-slate-800">
                การตั้งค่าแบรนดิ้งและสไตล์
              </SectionTitle>
            </div>

            {/* Card 1 — ข้อมูลเว็บไซต์หลัก */}
            <SectionCard icon={<TbWorld />} title="ข้อมูลเว็บไซต์หลัก">
              <FormField label="ชื่อองค์กร / บริษัท">
                <input type="text" value={formData.company_name}
                  onChange={(e) => handleInputChange('company_name', e.target.value)}
                  placeholder="ระบุชื่อบริษัทของคุณ..." className={inputCls} />
              </FormField>
              <FormField label="ชื่อแท็บเบราว์เซอร์ (Browser Title)">
                <input type="text" value={formData.browser_title}
                  onChange={(e) => handleInputChange('browser_title', e.target.value)}
                  placeholder="เช่น Sunshine ERP" className={inputCls} />
              </FormField>
              <FormField label="ข้อความลิขสิทธิ์ท้ายหน้า">
                <input type="text" value={formData.copyright_text}
                  onChange={(e) => handleInputChange('copyright_text', e.target.value)}
                  placeholder="Copyright © 2026 ..." className={inputCls} />
              </FormField>
            </SectionCard>

            {/* Card 2 — โทนสีและคอนทราสต์ */}
            <SectionCard icon={<TbPalette />} title="โทนสีและคอนทราสต์">
              <FormField label="สีหลักของแบรนด์ (Primary Color)">
                <div className="flex items-center gap-3">
                  <input type="color" value={formData.web_setting_color}
                    onChange={(e) => handleInputChange('web_setting_color', e.target.value)}
                    className="w-12 h-10 rounded-xl border border-gray-200 cursor-pointer p-0 bg-transparent shrink-0" />
                  <input type="text" value={formData.web_setting_color}
                    onChange={(e) => handleInputChange('web_setting_color', e.target.value)}
                    placeholder="#F97316" maxLength={7}
                    className={inputCls + ' uppercase font-mono'} />
                </div>
              </FormField>

              <FormField label="สีตัวอักษรบนพื้นสีหลัก">
                <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100 gap-1">
                  {(['white', 'black', 'custom'] as const).map((mode) => (
                    <button key={mode} type="button" onClick={() => handleTextColorModeChange(mode)}
                      className={`flex-1 text-xs py-2 rounded-lg font-medium transition-all ${
                        textColorMode === mode
                          ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}>
                      {mode === 'white' ? 'สีขาว' : mode === 'black' ? 'สีดำ' : 'กำหนดเอง'}
                    </button>
                  ))}
                </div>
              </FormField>

              {textColorMode === 'custom' && (
                <FormField label="สีตัวอักษรกำหนดเอง">
                  <div className="flex items-center gap-3">
                    <input type="color" value={formData.web_setting_text_color}
                      onChange={(e) => handleInputChange('web_setting_text_color', e.target.value)}
                      className="w-12 h-10 rounded-xl border border-gray-200 cursor-pointer p-0 bg-transparent shrink-0" />
                    <input type="text" value={formData.web_setting_text_color}
                      onChange={(e) => handleInputChange('web_setting_text_color', e.target.value)}
                      placeholder="#000000" maxLength={7}
                      className={inputCls + ' uppercase font-mono'} />
                  </div>
                </FormField>
              )}

              <BodyText as="p" className="text-[11px] font-normal text-slate-400 leading-normal">
                * สีตัวอักษรนี้จะแสดงทับบนปุ่ม/เมนูที่ใช้สีหลักของแบรนด์ ควรเลือกให้คอนทราสต์ชัดเจน
              </BodyText>
            </SectionCard>

            {/* Card 3 — สื่อและรูปภาพแบรนด์ */}
            <SectionCard icon={<TbPhoto />} title="สื่อและรูปภาพแบรนด์">
              <FormField label="โลโก้บริษัท (แนะนำ 120 × 40 px)">
                <UploadButton label="อัปโหลดโลโก้" accept="image/*" preview={logoPreview}
                  onFile={(e) => handleFileChange(e, 'logo')}
                  onRemove={() => { setLogoPreview(''); handleInputChange('logo_url', DEFAULT_SETTINGS.logo_url); }} />
              </FormField>
              <FormField label="ไอคอนเว็บ / Favicon (แนะนำ 32 × 32 px)">
                <UploadButton label="อัปโหลด Favicon" accept="image/x-icon, image/png, image/jpeg" preview={faviconPreview}
                  onFile={(e) => handleFileChange(e, 'favicon')}
                  onRemove={() => { setFaviconPreview(''); handleInputChange('favicon_url', ''); }} />
              </FormField>
              <FormField label="รูปพื้นหลังหน้า Login (แนะนำ 1920 × 1080 px)">
                <UploadButton label="อัปโหลดรูปพื้นหลัง" accept="image/*" preview={loginImagePreview}
                  onFile={(e) => handleFileChange(e, 'loginImage')}
                  onRemove={() => { setLoginImagePreview(''); handleInputChange('login_image_url', ''); }} />
              </FormField>
            </SectionCard>

            {/* Card 4 — ฟอนต์และตัวอักษร */}
            <SectionCard icon={<TbTypography />} title="ฟอนต์และตัวอักษร">
              <FormField label="ฟอนต์ระบบ (Google Font)">
                <select value={formData.font_family}
                  onChange={(e) => handleInputChange('font_family', e.target.value)}
                  className={inputCls + ' cursor-pointer'}>
                  {GOOGLE_FONTS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                </select>
              </FormField>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="ขนาดตัวอักษรเริ่มต้น">
                  <select value={formData.font_size}
                    onChange={(e) => handleInputChange('font_size', e.target.value)}
                    className={inputCls + ' cursor-pointer'}>
                    {FONT_SIZES.map((sz) => <option key={sz.value} value={sz.value}>{sz.label}</option>)}
                  </select>
                </FormField>
                <FormField label="น้ำหนักตัวอักษร">
                  <select value={formData.font_weight}
                    onChange={(e) => handleInputChange('font_weight', e.target.value)}
                    className={inputCls + ' cursor-pointer'}>
                    {FONT_WEIGHTS.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}
                  </select>
                </FormField>
              </div>
              {/* Font preview strip */}
              <div className="rounded-xl bg-slate-50 border border-slate-100 px-4 py-3 text-slate-700"
                style={{ fontFamily: formData.font_family, fontSize: formData.font_size }}>
                <span className={formData.font_weight}>
                  ตัวอย่างข้อความ — The quick brown fox jumps over the lazy dog.
                </span>
              </div>
            </SectionCard>

            {/* Action buttons */}
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={handleReset}
                className="flex items-center gap-2 px-6 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors">
                <TbRefresh size={15} /> รีเซ็ตธีมเริ่มต้น
              </button>
              <button type="button" onClick={handleSave}
                className="flex items-center gap-2 px-8 py-2.5 bg-slate-950 text-white hover:bg-primary-600 rounded-xl text-xs font-semibold shadow-md transition-all active:scale-95">
                <TbDeviceFloppy size={16} /> บันทึกการตั้งค่า
              </button>
            </div>
          </div>

          {/* ── ขวา: Live preview (sticky) ──────────────────────────────────── */}
          <div className="sticky top-6 space-y-5">
            {/* Heading */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-primary-50 text-primary-500">
                  <TbLayoutDashboard size={16} />
                </span>
                <SectionTitle as="h3" className="text-base font-bold text-slate-800">
                  แสดงตัวอย่างแบบเรียลไทม์
                </SectionTitle>
              </div>
              <BodyText as="span" className="text-[11px] font-normal text-slate-400">Live preview</BodyText>
            </div>

            {/* ─── Mockup 1: Desktop App ─── */}
            <div style={{ fontFamily: formData.font_family }}
              className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden shadow-sm flex flex-col h-[340px] transition-all duration-300">
              {/* Window bar */}
              <div className="bg-slate-100 border-b border-slate-200/60 px-4 py-2 flex items-center justify-between shrink-0 select-none">
                <div className="text-[10px] text-slate-400 font-medium tracking-wide flex items-center gap-1">
                  <TbWorld size={12} /> {formData.browser_title}
                </div>
                <div className="w-12" />
              </div>
              {/* App body */}
              <div className="flex flex-1 overflow-hidden">
                {/* Sidebar */}
                <div className="w-[28%] bg-slate-950 text-slate-400 flex flex-col justify-between p-3 border-r border-slate-900 shrink-0 select-none">
                  <div className="space-y-4">
                    <div className="px-2 py-1.5 flex items-center gap-2 border-b border-slate-900 pb-3">
                      {logoPreview
                        ? <img src={logoPreview} alt="Logo" className="h-5 object-contain max-w-[80px]" />
                        : (
                          <div className="flex items-center gap-1.5 truncate">
                            <div className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0"
                              style={{ backgroundColor: formData.web_setting_color, color: formData.web_setting_text_color }}>S</div>
                            <span className="text-[10px] font-bold text-white truncate max-w-[70px]">{formData.company_name}</span>
                          </div>
                        )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[10px] font-medium text-slate-500 cursor-default">
                        <TbLayoutDashboard size={12} /><span>แผงควบคุม</span>
                      </div>
                      <div style={{ backgroundColor: formData.web_setting_color, color: formData.web_setting_text_color }}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[10px] font-bold shadow-sm cursor-default transition-all duration-200">
                        <TbPalette size={12} /><span className="truncate">จัดการเว็บ</span>
                      </div>
                      <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[10px] font-medium text-slate-500 cursor-default">
                        <TbSettings size={12} /><span>ตั้งค่าระบบ</span>
                      </div>
                    </div>
                  </div>
                  <div className="px-2.5 border-t border-slate-900 pt-2 text-[8px] text-slate-600 truncate">v1.4.0-build</div>
                </div>
                {/* Content pane */}
                <div className="flex-1 flex flex-col justify-between bg-slate-50 overflow-hidden">
                  <div className="bg-white border-b border-slate-200/50 px-4 py-2.5 flex items-center justify-between shadow-sm h-11 shrink-0">
                    <div className="text-[9px] font-medium text-slate-400 flex items-center gap-1 select-none">
                      <span>ตั้งค่าระบบ</span><span>/</span>
                      <span className="text-slate-600 font-semibold">จัดการเว็บ</span>
                    </div>
                    <div className="flex items-center gap-2 select-none">
                      <div className="text-right">
                        <div className="text-[9px] font-semibold text-slate-700 leading-tight">IT Admin</div>
                        <div className="text-[7px] text-slate-400">HQ Center</div>
                      </div>
                      <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-600">AD</div>
                    </div>
                  </div>
                  <div className="p-4 space-y-3 flex-1 overflow-y-auto">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 leading-tight">ทดสอบการเรนเดอร์</h4>
                        <p className="text-[9px] text-slate-400">ฟอนต์ {formData.font_family} / {formData.font_size}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[8px] uppercase font-bold tracking-widest"
                        style={{ backgroundColor: `${formData.web_setting_color}1a`, color: formData.web_setting_color }}>Active</span>
                    </div>
                    <div className="bg-white border border-slate-200/50 rounded-xl p-3 shadow-sm space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[9px] font-medium text-slate-400 uppercase block mb-1">อินพุตปกติ</label>
                          <input readOnly value="ข้อมูลผู้ใช้งาน..." className={`w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-[10px] outline-none bg-slate-50/50 text-slate-700 ${formData.font_weight}`} />
                        </div>
                        <div>
                          <label className="text-[9px] font-medium text-slate-400 uppercase block mb-1">โฟกัส</label>
                          <input readOnly value="กำลังกรอก" style={{ borderColor: formData.web_setting_color }}
                            className={`w-full px-2.5 py-1.5 border rounded-lg text-[10px] outline-none bg-white text-slate-800 ${formData.font_weight}`} />
                        </div>
                      </div>
                      <div className="flex gap-2 justify-end">
                        <button type="button" className="px-3 py-1.5 border border-slate-200 text-slate-500 rounded-lg text-[9px] font-semibold bg-white">ยกเลิก</button>
                        <button type="button" style={{ backgroundColor: formData.web_setting_color, color: formData.web_setting_text_color }}
                          className="px-3.5 py-1.5 rounded-lg text-[9px] font-semibold shadow-sm flex items-center gap-1">
                          <TbDeviceFloppy size={11} /> บันทึก
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-slate-200/50 bg-white px-4 py-2 flex items-center justify-between text-[8px] text-slate-400 shrink-0 h-8">
                    <span className="truncate max-w-[180px]">{formData.copyright_text}</span>
                    <span>Sunshine ERP</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ─── Mockup 2: Login Page ─── */}
            <div style={{ fontFamily: formData.font_family }}
              className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm flex flex-col h-[340px] transition-all duration-300">
              {/* Window bar */}
              <div className="bg-slate-100 border-b border-slate-200/60 px-4 py-2 flex items-center justify-between shrink-0 select-none">
                <div className="text-[10px] text-slate-400 font-medium tracking-wide flex items-center gap-1">
                  <TbLock size={12} /> หน้าเข้าสู่ระบบ
                </div>
                <div className="w-12" />
              </div>
              {/* Login body: 50/50 */}
              <div className="flex-1 grid grid-cols-2 overflow-hidden">
                {/* ซ้าย: รูปโชว์รูม */}
                <div className="relative overflow-hidden bg-[#111111] select-none"
                  style={loginImagePreview ? { backgroundImage: `url(${loginImagePreview})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}>
                  {!loginImagePreview && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <TbBuildingSkyscraper size={48} className="text-slate-600 opacity-25" />
                    </div>
                  )}
                  <div className="absolute inset-0"
                    style={{ background: 'linear-gradient(to top,rgba(0,0,0,0.50),rgba(0,0,0,0.10) 48%,rgba(0,0,0,0.22))' }} />
                  <div className="absolute bottom-4 left-4 right-4 text-white z-10">
                    <p className="text-[11px] font-semibold leading-tight">ระบบจัดการโชว์รูมและงานขาย</p>
                    <p className="mt-1 text-[9px] text-white/80">ใช้งานได้ครบในแพลตฟอร์มเดียว</p>
                  </div>
                </div>
                {/* ขวา: ฟอร์ม */}
                <div className="bg-white px-5 py-4 flex flex-col justify-center overflow-y-auto">
                  <div className="flex justify-center mb-2">
                    {logoPreview
                      ? <img src={logoPreview} alt="Logo" className="h-6 object-contain max-w-[90px]" />
                      : <img src="/assets/logo/logoukhblack2.png" alt="Logo" className="h-6 object-contain max-w-[90px]"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />}
                  </div>
                  <p className="text-[20px] font-semibold leading-none tracking-tight mb-0.5"
                    style={{ color: formData.web_setting_color }}>Welcome back</p>
                  <p className="text-[8px] text-[#6f7582] mb-3 leading-relaxed">เข้าสู่ระบบเพื่อเริ่มงานของคุณ</p>
                  <div className="space-y-2">
                    <div>
                      <label className="block text-[8px] font-medium text-[#1e2530] mb-0.5">UKHID</label>
                      <input readOnly value="" placeholder="Enter your UKHID"
                        className="h-7 w-full rounded border border-[#cfd5df] bg-[#f8f9fb] px-2 text-[9px] outline-none" />
                    </div>
                    <div>
                      <label className="block text-[8px] font-medium text-[#1e2530] mb-0.5">Password</label>
                      <div className="relative">
                        <input readOnly type="password" value="password"
                          className="h-7 w-full rounded border border-[#cfd5df] bg-[#f8f9fb] px-2 pr-6 text-[9px] outline-none" />
                        <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#969696]"><TbEye size={11} /></span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[8px] font-medium text-[#1e2530] mb-0.5">บริษัท / สาขา</label>
                      <div className="h-7 w-full rounded border border-[#cfd5df] bg-[#f8f9fb] px-2 text-[9px] text-gray-400 flex items-center justify-between">
                        <span>-- เลือกบริษัท --</span>
                        <TbChevronDown size={10} className="shrink-0" />
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input type="checkbox" readOnly className="h-3 w-3 rounded border border-[#ccd2dc]"
                        style={{ accentColor: formData.web_setting_color }} />
                      <label className="text-[8px] text-[#4f5664]">Remember me</label>
                    </div>
                    <button type="button"
                      className="h-8 w-full rounded flex items-center justify-center text-[9px] font-semibold text-white"
                      style={{ backgroundColor: '#000000' }}>Sign in to your account</button>
                    <p className="text-[7px] text-[#5f6774]">หากลืมรหัสผ่าน กรุณาติดต่อฝ่ายทรัพยากรบุคคล (HR)</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default WebSetupPage;
