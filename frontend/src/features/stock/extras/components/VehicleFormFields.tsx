import React from 'react';
import { TbFolder } from 'react-icons/tb';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const FormInput: React.FC<FormInputProps> = ({ label, className, ...props }) => (
  <div className="space-y-2">
    <label className="text-base font-semibold text-slate-500 ml-1">{label}</label>
    <input 
      className={`w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm focus:border-orange-500 transition-all ${className || ''}`}
      {...props}
    />
  </div>
);

interface LookupInputProps {
  label: string;
  value: string;
  onClick: () => void;
  required?: boolean;
  readOnlyStyle?: boolean;
}

export const LookupInput: React.FC<LookupInputProps> = ({ label, value, onClick, required, readOnlyStyle }) => (
  <div className="space-y-2">
    <label className="text-base font-semibold text-slate-500 ml-1">
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    <div className={`flex group shadow-sm rounded-xl overflow-hidden border ${readOnlyStyle ? 'border-slate-100 bg-slate-50/30' : 'border-slate-200 focus-within:border-orange-500 transition-all'}`}>
      <input 
        readOnly 
        value={value} 
        className={`w-full px-5 py-3 text-base font-semibold ${readOnlyStyle ? 'text-slate-500 bg-transparent' : 'text-slate-800 bg-white cursor-pointer'} outline-none`} 
        onClick={onClick} 
      />
      <button onClick={onClick} type="button" className="w-14 bg-orange-500 text-white flex items-center justify-center shrink-0 transition-colors hover:bg-orange-600">
        <TbFolder size={22} />
      </button>
    </div>
  </div>
);

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: { value: string; label: string }[];
}

export const FormSelect: React.FC<FormSelectProps> = ({ label, options, className, ...props }) => (
  <div className="space-y-2">
    <label className="text-base font-semibold text-slate-500 ml-1">{label}</label>
    <select 
      className={`w-full px-5 py-3.5 rounded-2xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm focus:border-orange-500 transition-all appearance-none cursor-pointer ${className || ''}`}
      style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2394a3b8\' stroke-width=\'2.5\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' d=\'M19.5 8.25l-7.5 7.5-7.5-7.5\' /%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1.25rem center', backgroundSize: '1.2rem' }}
      {...props}
    >
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);

export const SidebarSection = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <div className="space-y-4">
    <div className="flex items-center gap-2.5 px-1">
      <div className="w-1 h-5 bg-orange-500 rounded-full" />
      <h4 className="text-base font-semibold text-slate-800 tracking-tight">{title}</h4>
    </div>
    <div className="space-y-3">
      {children}
    </div>
  </div>
);

export const SidebarButton = ({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-6 py-4 rounded-3xl transition-all duration-300 relative overflow-hidden
      ${active
        ? 'bg-slate-950 text-white shadow-xl shadow-slate-200'
        : 'bg-white text-slate-500 border border-slate-100 hover:border-orange-200 hover:bg-orange-50/30'}`}
  >
    {active && <div className="w-1.5 h-5 bg-orange-500 rounded-full shrink-0" />}
    <span className={`text-base font-semibold tracking-tight ${!active ? 'pl-5.5' : ''}`}>{label}</span>
  </button>
);
