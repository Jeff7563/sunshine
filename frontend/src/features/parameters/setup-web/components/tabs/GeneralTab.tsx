import { FormField } from '@/components';
import { WebSetupFormData } from '../../types';

const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-normal text-slate-800 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all bg-white';

interface GeneralTabProps {
  formData: WebSetupFormData;
  onChange: (key: keyof WebSetupFormData, value: any) => void;
  companies: any[];
}

const GeneralTab = ({ formData, onChange, companies }: GeneralTabProps) => {
  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <FormField label="เน€เธฅเธทเธญเธเธเธฃเธดเธฉเธฑเธ—เธชเธณเธซเธฃเธฑเธเธเธตเธกเธเธตเน (Company)">
        <select
          value={formData.company_os_id || ''}
          onChange={(e) => onChange('company_os_id', parseInt(e.target.value, 10))}
          className={inputCls + ' cursor-pointer'}
          required
        >
          <option value="" disabled>-- เธเธฃเธธเธ“เธฒเน€เธฅเธทเธญเธเธเธฃเธดเธฉเธฑเธ— --</option>
          {companies?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.company_name || `เธเธฃเธดเธฉเธฑเธ— ID: ${c.id}`}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="เธเธทเนเธญเนเธเธฃเธเธ”เน/เนเธเธฃเน€เธเธเธ•เน (Theme Name)">
        <input
          type="text"
          value={formData.company_name}
          onChange={(e) => onChange('company_name', e.target.value)}
          placeholder="เธฃเธฐเธเธธเธเธทเนเธญเธเธฃเธดเธฉเธฑเธ—เน€เธ•เนเธกเธเธญเธเธเธธเธ“..."
          className={inputCls}
          required
        />
      </FormField>

      <FormField label="เธเธทเนเธญเนเธ—เนเธเน€เธเธฃเธฒเธงเนเน€เธเธญเธฃเน (Browser Title)">
        <input
          type="text"
          value={formData.browser_title}
          onChange={(e) => onChange('browser_title', e.target.value)}
          placeholder="เน€เธเนเธ Sunshine ERP"
          className={inputCls}
        />
      </FormField>

      <FormField label="เธเนเธญเธเธงเธฒเธกเธฅเธดเธเธชเธดเธ—เธเธดเนเธ—เนเธฒเธขเธซเธเนเธฒ (Copyright text)">
        <input
          type="text"
          value={formData.copyright_text}
          onChange={(e) => onChange('copyright_text', e.target.value)}
          placeholder="Copyright ยฉ 2026 ..."
          className={inputCls}
        />
      </FormField>
    </div>
  );
};

export default GeneralTab;
