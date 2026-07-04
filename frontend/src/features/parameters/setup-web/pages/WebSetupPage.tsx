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
import SetupPageHeader from '@/components/setup/SetupPageHeader';
import GeneralTab from '../components/tabs/GeneralTab';
import ColorTab from '../components/tabs/ColorTab';
import FontTab from '../components/tabs/FontTab';
import MediaTab from '../components/tabs/MediaTab';
import DashboardPreview from '../components/preview/DashboardPreview';
import LoginPreview from '../components/preview/LoginPreview';
import { useWebSetupPage } from '@/regionAPI/wbst/web_setting/useWebSetupPage';

const WebSetupPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const idParam = searchParams.get('id');
  const editId = idParam ? parseInt(idParam, 10) : null;

  const {
    formData,
    companies,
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
  } = useWebSetupPage(editId);

  return (
    <div className="space-y-6">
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
              subtitle="กำหนดสีหลัก โลโก้ ฟอนต์ และรูปแบบแบรนด์ของระบบ Sunshine ERP สำหรับองค์กร"
              icon={TbPalette}
            />
          </div>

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

      <div className="max-w-[calc(1600px-3rem)] mx-auto w-[calc(100%-3rem)] px-5 pb-10">
        <div className="grid grid-cols-1 xl:grid-cols-[420px_1fr] 2xl:grid-cols-[480px_1fr] gap-6 items-start">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5 bg-slate-50/60">
              <TbSettings className="text-slate-400 text-lg" />
              <div>
                <SectionTitle as="h3" className="text-xs font-bold text-slate-800">
                  เครื่องมือปรับแต่งสไตล์
                </SectionTitle>
                <BodyText className="text-[10px] text-slate-400">เลือกแท็บเพื่อปรับเปลี่ยนการตั้งค่า</BodyText>
              </div>
            </div>

            <div className="flex border-b border-slate-100 text-[11px] font-bold text-slate-500 bg-white">
              {(
                [
                  { key: 'general', label: 'ทั่วไป', icon: TbWorld },
                  { key: 'color', label: 'สีแอป', icon: TbPalette },
                  { key: 'font', label: 'ตัวอักษร', icon: TbTypography },
                  { key: 'media', label: 'อัปโหลด', icon: TbPhoto },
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

            <div className="p-5 space-y-4 min-h-[320px]">
              {activeTab === 'general' && (
                <GeneralTab
                  formData={formData}
                  onChange={handleInputChange}
                  companies={companies}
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
                  onLogoRemove={removeLogo}
                  onFaviconRemove={removeFavicon}
                  onLoginImageRemove={removeLoginImage}
                />
              )}
            </div>
          </div>

          <div className="space-y-4">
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
