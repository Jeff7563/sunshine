/**
 * ช่องกรอกตัวเลขพร้อมหน่วย (บาท / งวด / % ฯลฯ) และ suffix ปุ่มเสริมได้
 * ใช้ซ้ำใน LeasePricingSection และ StaffRatesSection
 */
import { FormField as Field } from '@/components';
import {
  INST_INPUT as inputCls,
  INST_INPUT_RO as readOnlyCls,
} from '../../installmentFormStyles';
import { numDisplay, parseNum } from './helpers';

export const UnitField = ({
  label,
  value,
  onChange,
  unit,
  readOnly = false,
  suffix,
}: {
  label: string;
  value: number | string;
  onChange?: (v: number) => void;
  unit?: string;
  readOnly?: boolean;
  suffix?: React.ReactNode;
}) => (
  <Field label={label}>
    <div className="flex items-center gap-2">
      <input
        type="text"
        value={numDisplay(value)}
        readOnly={readOnly}
        onChange={(e) => onChange?.(parseNum(e.target.value))}
        placeholder={onChange && !readOnly ? '0.00' : undefined}
        className={readOnly ? `${readOnlyCls} flex-1` : `${inputCls} flex-1`}
      />
      {suffix}
      {unit && <span className="text-sm text-gray-500 whitespace-nowrap shrink-0">{unit}</span>}
    </div>
  </Field>
);
