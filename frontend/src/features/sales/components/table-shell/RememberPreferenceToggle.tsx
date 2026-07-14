import { BodyText } from '@/components/data-display/Typography';

interface RememberPreferenceToggleProps {
  enabled: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  description?: string;
  compact?: boolean;
}

export function RememberPreferenceToggle({
  enabled,
  onChange,
  label = 'จำค่าหน้านี้',
  description = 'เมื่อเปิดไว้ ระบบจะจำค่าที่เลือกไว้หลังรีเฟรชหรือเข้าเว็บใหม่',
  compact = false,
}: RememberPreferenceToggleProps) {
  if (compact) {
    return (
      <label className="shrink-0 inline-flex items-center gap-2 px-1 py-1 text-[13px] text-slate-600 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => onChange(event.target.checked)}
          className="rounded border-slate-300 text-primary-500 focus:ring-primary-500"
        />
        <span className="font-medium">{label}</span>
      </label>
    );
  }

  return (
    <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-3 cursor-pointer">
      <input
        type="checkbox"
        checked={enabled}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 rounded border-slate-300 text-primary-500 focus:ring-primary-500"
      />
      <div className="min-w-0">
        <BodyText className="text-sm font-semibold text-slate-700">{label}</BodyText>
        <BodyText className="text-xs text-slate-500 mt-0.5">{description}</BodyText>
      </div>
    </label>
  );
}
