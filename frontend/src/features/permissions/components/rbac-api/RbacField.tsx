import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';

type RbacFieldProps = {
  label: string;
  hint?: string;
  children: ReactNode;
};

export const RbacField = ({ label, hint, children }: RbacFieldProps) => (
  <div>
    <label className="mb-1 block text-xs font-semibold text-slate-600">{label}</label>
    {children}
    {hint && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}
  </div>
);

const inputClass = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-primary-500/0 transition focus:border-primary-400 focus:ring-2 focus:ring-primary-500/25';

export const RbacInput = (props: InputHTMLAttributes<HTMLInputElement>) => (
  <input {...props} className={`${inputClass} ${props.className ?? ''}`} />
);

export const RbacSelect = (props: SelectHTMLAttributes<HTMLSelectElement>) => (
  <select {...props} className={`${inputClass} ${props.className ?? ''}`} />
);
