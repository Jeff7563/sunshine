/**
 * แถวสรุปค่า (label สี + ช่องตัวเลข) เช่น ค่างวดงวดแรก / ราคาขายสดสุทธิ / ดอกผลเช่าซื้อ
 * ใช้ใน LeasePricingSection — แก้ได้ถ้าส่ง onChange มา
 */
import { fmt, numDisplay, parseNum } from './helpers';

export const SummaryValue = ({
  label,
  value,
  tone = 'green',
  onChange,
  unit,
}: {
  label: string;
  value: number | string;
  tone?: 'green' | 'teal';
  onChange?: (v: number) => void;
  unit?: string;
}) => {
  const labelCls =
    tone === 'green'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
      : 'bg-cyan-100 text-cyan-800 border-cyan-200';
  const display = typeof value === 'number' ? value : parseNum(String(value));

  return (
    <div className="flex items-stretch gap-0 overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className={`shrink-0 px-3 py-2 text-xs font-bold border-r whitespace-nowrap flex items-center ${labelCls}`}>
        {label}
      </div>
      <input
        type="text"
        value={onChange ? numDisplay(display) : display === 0 ? '' : fmt(display)}
        readOnly={!onChange}
        onChange={(e) => onChange?.(parseNum(e.target.value))}
        placeholder={onChange ? '0.00' : undefined}
        className={`flex-1 min-w-0 px-3 py-2 text-sm font-semibold text-gray-900 text-right tabular-nums outline-none ${
          onChange ? 'bg-white focus:bg-primary-50/30' : 'bg-white cursor-default'
        }`}
        aria-label={label}
      />
      {unit && (
        <span className="shrink-0 px-3 py-2 text-xs text-gray-500 whitespace-nowrap flex items-center border-l border-gray-100">
          {unit}
        </span>
      )}
    </div>
  );
};
