import React from 'react';

// ─── Design Tokens ────────────────────────────────────────────────────────────
export const labelCls = 'block mb-1.5 text-sm font-semibold text-gray-700';
export const inputCls =
  'h-10 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 outline-none transition-all focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 placeholder:text-gray-300 shadow-sm';
export const readonlyCls =
  'h-10 w-full rounded-xl border border-gray-100 bg-gray-50 px-4 text-sm text-gray-500 outline-none cursor-not-allowed font-medium';
export const searchBtn =
  'inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-200/50 hover:bg-orange-600 transition-all active:scale-[0.98]';
export const primaryBtn =
  'inline-flex items-center gap-2 rounded-xl bg-green-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-green-200/50 hover:bg-green-600 transition-all active:scale-[0.98]';
export const dangerBtn =
  'inline-flex items-center gap-2 rounded-xl bg-red-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-200/50 hover:bg-red-600 transition-all active:scale-[0.98]';
export const ghostBtn =
  'inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-[0.98]';
export const secondaryBtn =
  'inline-flex items-center gap-2 rounded-xl border-2 border-orange-200 bg-orange-50 px-5 py-2.5 text-sm font-bold text-orange-600 hover:bg-orange-100 transition-all active:scale-[0.98]';
export const tableActionBtn =
  'h-9 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-[0.98] whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed';

// ─── Components ───────────────────────────────────────────────────────────────

export const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden ${className}`}>
    {children}
  </div>
);

export const CardHeader = ({ title, count }: { title: string; count?: number }) => (
  <div className="flex items-center justify-between bg-gray-950 px-6 py-4">
    <div className="flex items-center gap-3">
      <div className="h-5 w-1 rounded-full bg-orange-500" />
      <h3 className="text-sm font-bold uppercase tracking-widest text-white">{title}</h3>
    </div>
    {count !== undefined && (
      <span className="text-xs font-bold text-gray-400">{count} รายการ</span>
    )}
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
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { unit: string; readOnly?: boolean }) => (
  <div className="relative flex items-center group">
    <input
      {...props}
      readOnly={readOnly}
      className={readOnly ? readonlyCls : inputCls}
      style={{ paddingRight: 46 }}
    />
    <span className="pointer-events-none absolute right-3 text-[11px] font-bold uppercase text-gray-400 group-focus-within:text-orange-500 transition-colors">
      {unit}
    </span>
  </div>
);

export const Divider = () => <div className="my-4 h-px bg-gray-100" />;

export const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-4 text-sm font-bold uppercase tracking-widest text-orange-500">{children}</p>
);

export const StatusBadge = ({ label, color, status }: { label: string; color: string; status?: string }) => (
  <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${color}`}>
    {status && <span>{status}</span>}
    <span className="opacity-70">{label}</span>
  </span>
);
