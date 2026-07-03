import {
  TbLayoutDashboard,
  TbPalette,
  TbSettings,
  TbCheck,
} from 'react-icons/tb';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { WebSetupFormData } from '@/regionAPI/wbst/web_setting/uiTypes';

interface DashboardPreviewProps {
  formData: WebSetupFormData;
  logoPreview: string;
  faviconPreview: string;
}

const DashboardPreview = ({ formData, logoPreview, faviconPreview }: DashboardPreviewProps) => {
  return (
    <div className="flex flex-col h-[460px] animate-in fade-in duration-300">
      {/* Browser Bar */}
      <div className="bg-slate-100 border-b border-slate-200/60 px-4 py-2.5 flex items-center justify-between shrink-0 select-none">
        <div className="text-[9px] text-slate-400 font-bold tracking-wide flex items-center gap-1.5 min-w-0">
          {faviconPreview ? (
            <img src={faviconPreview} alt="Favicon" className="h-3.5 w-auto max-w-[28px] object-contain shrink-0" />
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

              {/* Active branding tab using brand accent (hover) color */}
              <div
                style={{ 
                  backgroundColor: `${formData.web_setting_hover_color || formData.web_setting_color}1a`, 
                  color: formData.web_setting_hover_color || formData.web_setting_color 
                }}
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
                style={{ 
                  backgroundColor: `${formData.web_setting_hover_color || formData.web_setting_color}1a`, 
                  color: formData.web_setting_hover_color || formData.web_setting_color 
                }}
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
  );
};

export default DashboardPreview;
