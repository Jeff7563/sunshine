import React from 'react';

export const FormRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div className="flex flex-col gap-2">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
        {children}
    </div>
);

export const InputNew: React.FC<any> = ({ actionIcon: Icon, onAction, ...props }) => (
    <div className="relative group">
        <input 
            {...props}
            className={`w-full h-14 pl-6 ${Icon ? 'pr-14' : 'pr-6'} bg-slate-50/50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 placeholder:text-slate-300 outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all shadow-sm ${props.readOnly ? 'cursor-default' : 'cursor-text'}`}
        />
        {Icon && (
            <button 
                onClick={onAction}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-slate-300 hover:text-orange-500 hover:bg-orange-50 rounded-xl transition-all"
            >
                <Icon size={20} />
            </button>
        )}
    </div>
);
