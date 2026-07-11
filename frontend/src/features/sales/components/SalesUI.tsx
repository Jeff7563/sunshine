import { SectionTitle } from '@/components';
// ไฟล์: SalesUI.tsx
// คำอธิบาย: ชุด UI primitives และ tokens สำหรับส่วน Sales
// - รวม design tokens เช่น `inputCls`, ปุ่ม และคอมโพเนนต์เล็กๆ ที่ใช้ซ้ำ
// - ใช้เป็น library ภายในฟีเจอร์ sales เพื่อให้ส่วนอื่นๆ เรียกใช้ได้ง่าย

import React, { useState } from 'react';
import { FaChevronDown } from 'react-icons/fa6';

// ─── Design Tokens ────────────────────────────────────────────────────────────
export const labelCls = 'text-sm font-bold text-gray-700 block mb-1';
export const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium';
export const readOnlyCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-[15px] font-medium cursor-default select-none';
export const searchBtn =
  'inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-primary-200/50 hover:bg-primary-600 transition-all active:scale-[0.98]';
export const primaryBtn =
  'inline-flex items-center gap-2 rounded-xl bg-green-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-green-200/50 hover:bg-green-600 transition-all active:scale-[0.98]';
export const dangerBtn =
  'inline-flex items-center gap-2 rounded-xl bg-red-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-200/50 hover:bg-red-600 transition-all active:scale-[0.98]';
export const ghostBtn =
  'inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-[0.98]';
export const secondaryBtn =
  'inline-flex items-center gap-2 rounded-xl border-2 border-primary-200 bg-primary-50 px-5 py-2.5 text-sm font-bold text-primary-600 hover:bg-primary-100 transition-all active:scale-[0.98]';
export const tableActionBtn =
  'h-9 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-[0.98] whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed';

// ─── Components ───────────────────────────────────────────────────────────────

export const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden ${className}`}>
    {children}
  </div>
);

export const CardHeader = ({ title, count, children }: { title: string; count?: number; children?: React.ReactNode }) => (
  <div className="flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
    <div className="flex items-center gap-3">
      <SectionTitle as="h3" className="text-[15px] font-bold text-gray-800 tracking-wide">{title}</SectionTitle>
    </div>
    <div className="flex items-center gap-3">
      {children}
      {count !== undefined && (
        <span className="text-xs font-bold text-primary-600 bg-primary-50 border border-primary-100 px-2.5 py-1 rounded-lg shadow-sm">{count} รายการ</span>
      )}
    </div>
  </div>
);

export const Field = ({
  label,
  required,
  children,
  className = '',
}: {
  label?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`flex flex-col ${className}`}>
    {label !== undefined && (
      <label className={labelCls}>
        {required && <span className="mr-0.5 text-red-500">*</span>}
        {label}
      </label>
    )}
    {children}
  </div>
);

export const UnitInput = ({
  unit,
  readOnly,
  type,
  value,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { unit: string; readOnly?: boolean }) => {
  const displayValue =
    type === 'number' && (value === 0 || value === '0') ? '' : value;

  return (
  <div className="relative flex items-center group">
    <input
      {...props}
      type={type}
      value={displayValue}
      readOnly={readOnly}
      className={readOnly ? readOnlyCls : inputCls}
      style={{ paddingRight: 46 }}
    />
    <span className="pointer-events-none absolute right-3 text-[11px] font-bold uppercase text-gray-400 group-focus-within:text-primary-500 transition-colors">
      {unit}
    </span>
  </div>
  );
};

export const Divider = () => <div className="my-4 h-px bg-gray-100" />;

export const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-4 text-sm font-bold uppercase tracking-widest text-primary-500">{children}</p>
);

export const StatusBadge = ({ label, color, status }: { label: string; color: string; status?: string }) => (
  <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${color}`}>
    {status && <span>{status}</span>}
    <span className="opacity-70">{label}</span>
  </span>
);

export const CollapsibleSection = ({
  title,
  subtitle,
  icon,
  badge,
  defaultOpen = true,
  children,
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  badge?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border border-zinc-200/60 rounded-2xl overflow-hidden bg-gradient-to-br from-zinc-50/30 to-white shadow-sm hover:shadow transition-all duration-300">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-zinc-50/50 transition-colors group border-b border-zinc-100/60 bg-zinc-50/30"
      >
        <div className="flex items-center gap-3.5">
          <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary-50 to-primary-100/80 text-primary-600 border border-primary-200/40 shadow-inner text-sm font-semibold transition-transform group-hover:scale-105 duration-200">
            {icon}
          </span>
          <div>
            <p className="text-sm font-extrabold text-zinc-800 tracking-tight">{title}</p>
            {subtitle && <p className="text-[11px] font-medium text-zinc-400 mt-0.5 leading-none">{subtitle}</p>}
          </div>
          {badge && (
            <span className="ml-1.5 px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-600 text-[10px] font-black border border-primary-200/50 shadow-sm">
              {badge}
            </span>
          )}
        </div>
        <FaChevronDown
          className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-300 group-hover:text-zinc-600 ${open ? 'rotate-180' : ''
            }`}
        />
      </button>
      <div
        className={`transition-all duration-300 ease-in-out ${open ? 'opacity-100 max-h-[5000px]' : 'max-h-0 overflow-hidden opacity-0'
          }`}
      >
        <div className="px-6 py-6 bg-white/60 backdrop-blur-sm">{children}</div>
      </div>
    </div>
  );
};
