import React from 'react';

export const FormRow = ({ label, icon: Icon, children }: any) => (
    <div className="flex items-center gap-6 group">
        <div className="w-40 flex flex-col items-end gap-0.5 shrink-0">
            <span className="text-sm font-semibold text-slate-700 transition-colors group-focus-within:text-orange-500">{label}</span>
        </div>
        <div className="flex-1 relative">
            {children}
            {Icon && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-orange-500 transition-colors pointer-events-none">
                    <Icon size={16} />
                </div>
            )}
        </div>
    </div>
);
