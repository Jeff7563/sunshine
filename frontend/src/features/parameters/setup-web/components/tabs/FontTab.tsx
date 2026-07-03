import { FormField } from '@/components';
import { WebSetupFormData, GOOGLE_FONTS, FONT_SIZES, FONT_WEIGHTS } from '@/regionAPI/wbst/web_setting/uiTypes';

const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-normal text-slate-800 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all bg-white';

interface FontTabProps {
  formData: WebSetupFormData;
  onChange: (key: keyof WebSetupFormData, value: any) => void;
}

const FontTab = ({ formData, onChange }: FontTabProps) => {
  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <FormField label="ฟอนต์หลักของระบบ (Google Font)">
        <select
          value={formData.font_family}
          onChange={(e) => onChange('font_family', e.target.value)}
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
            onChange={(e) => onChange('font_size', e.target.value)}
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
            onChange={(e) => onChange('font_weight', e.target.value)}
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
  );
};

export default FontTab;
