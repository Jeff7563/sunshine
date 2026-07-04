import { TbEye, TbChevronDown } from 'react-icons/tb';
import { BodyText, PageTitle } from '@/components/data-display/Typography';
import { WebSetupFormData } from '@/regionAPI/wbst/web_setting/uiTypes';

const defaultCover = '/branding/backgrounds/default-login-bg.jpg';
const defaultLogo = '/branding/logos/default-logo.png';

interface LoginPreviewProps {
  formData: WebSetupFormData;
  logoPreview: string;
  faviconPreview: string;
  loginImagePreview: string;
}

const LoginPreview = ({ formData, logoPreview, faviconPreview, loginImagePreview }: LoginPreviewProps) => {
  return (
    /* HIGH FIDELITY LOGIN PAGE MOCKUP */
    <div className="flex flex-col h-[460px] animate-in fade-in duration-300">
      {/* Browser Bar */}
      <div className="bg-slate-100 border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between shrink-0 select-none">
        <div className="text-[9px] text-slate-400 font-bold tracking-wide flex items-center gap-1.5 min-w-0">
          {faviconPreview ? (
            <img src={faviconPreview} alt="Favicon" className="h-3.5 w-auto max-w-[28px] object-contain shrink-0" />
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

            {/* Submit button — mirrors the real login button using brand colors */}
            <button
              type="button"
              className="h-7.5 w-full rounded-md flex items-center justify-center text-[9px] font-bold shadow-sm transition-transform active:scale-98"
              style={{ backgroundColor: formData.web_setting_color, color: formData.web_setting_text_color }}
            >
              <BodyText as="span" className="text-[9px] font-bold" style={{ color: formData.web_setting_text_color }}>Sign in to your account</BodyText>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPreview;
