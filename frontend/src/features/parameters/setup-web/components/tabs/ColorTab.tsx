import { TbInfoCircle } from 'react-icons/tb';
import { FormField } from '@/components';
import { generateThemeShades } from '@/utils/ui/theme';
import { BodyText } from '@/components/data-display/Typography';
import { WebSetupFormData } from '@/regionAPI/wbst/web_setting/uiTypes';

const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-normal text-slate-800 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all bg-white';

interface ColorTabProps {
  formData: WebSetupFormData;
  onChange: (key: keyof WebSetupFormData, value: any) => void;
  textColorMode: 'white' | 'black' | 'custom';
  onTextColorModeChange: (mode: 'white' | 'black' | 'custom') => void;
}

const ColorTab = ({ formData, onChange, textColorMode, onTextColorModeChange }: ColorTabProps) => {
  const autoHover = generateThemeShades(formData.web_setting_color)[600];
  const isAutoHover = !formData.web_setting_hover_color;

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Primary Color */}
      <FormField label="สีหลักของแบรนด์ (Primary Color)">
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={formData.web_setting_color}
            onChange={(e) => onChange('web_setting_color', e.target.value)}
            className="w-12 h-10 rounded-xl border border-slate-200 cursor-pointer p-0 bg-transparent shrink-0"
          />
          <input
            type="text"
            value={formData.web_setting_color}
            onChange={(e) => onChange('web_setting_color', e.target.value)}
            placeholder="#F97316"
            maxLength={7}
            className={inputCls + ' uppercase font-mono'}
          />
        </div>
      </FormField>

      {/* Hover Color */}
      <FormField label="สีปุ่ม Hover (Hover Color)">
        <div className="space-y-2">
          {/* Mode toggle */}
          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200/50 gap-0.5">
            <button
              type="button"
              onClick={() => onChange('web_setting_hover_color', '')}
              className={`flex-1 text-[10px] py-2 rounded-lg font-semibold transition-all ${
                isAutoHover
                  ? 'bg-white text-slate-800 shadow-sm border border-slate-200/40'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              ใช้สีอัตโนมัติ
            </button>
            <button
              type="button"
              onClick={() => onChange('web_setting_hover_color', autoHover)}
              className={`flex-1 text-[10px] py-2 rounded-lg font-semibold transition-all ${
                !isAutoHover
                  ? 'bg-white text-slate-800 shadow-sm border border-slate-200/40'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              กำหนดเอง
            </button>
          </div>

          {/* Auto preview chip */}
          {isAutoHover && (
            <div className="flex items-center gap-2 text-[10px] text-slate-500">
              <span
                className="inline-block w-5 h-5 rounded-md border border-slate-200 shrink-0"
                style={{ backgroundColor: autoHover }}
              />
              <span>Auto: <span className="font-mono uppercase text-slate-700">{autoHover}</span></span>
            </div>
          )}

          {/* Custom color picker */}
          {!isAutoHover && (
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={formData.web_setting_hover_color}
                onChange={(e) => onChange('web_setting_hover_color', e.target.value)}
                className="w-12 h-10 rounded-xl border border-slate-200 cursor-pointer p-0 bg-transparent shrink-0"
              />
              <input
                type="text"
                value={formData.web_setting_hover_color}
                onChange={(e) => onChange('web_setting_hover_color', e.target.value)}
                placeholder="#000000"
                maxLength={7}
                className={inputCls + ' uppercase font-mono'}
              />
            </div>
          )}
        </div>
      </FormField>

      {/* Button Text Color toggle */}
      <FormField label="สีตัวอักษรบนพื้นสีหลัก (Button Text Color)">
        <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200/50 gap-0.5">
          {(['white', 'black', 'custom'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onTextColorModeChange(mode)}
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

      {/* Custom text color picker */}
      {textColorMode === 'custom' && (
        <FormField label="สีตัวอักษรกำหนดเอง">
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={formData.web_setting_text_color}
              onChange={(e) => onChange('web_setting_text_color', e.target.value)}
              className="w-12 h-10 rounded-xl border border-slate-200 cursor-pointer p-0 bg-transparent shrink-0"
            />
            <input
              type="text"
              value={formData.web_setting_text_color}
              onChange={(e) => onChange('web_setting_text_color', e.target.value)}
              placeholder="#000000"
              maxLength={7}
              className={inputCls + ' uppercase font-mono'}
            />
          </div>
        </FormField>
      )}

      {/* Info box */}
      <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl flex items-start gap-2">
        <TbInfoCircle className="text-blue-500 mt-0.5 shrink-0" size={14} />
        <BodyText as="p" className="text-[10px] text-blue-600 leading-snug">
          ควรเลือกคู่สีที่มีคอนทราสต์ชัดเจน เช่น สีปุ่มหลักเข้ม คู่กับตัวอักษรสีขาว เพื่อความง่ายและสะดวกต่อผู้ใช้งานระบบ
        </BodyText>
      </div>
    </div>
  );
};

export default ColorTab;
