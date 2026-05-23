import { useState, type ReactNode } from 'react';
import { FaChevronDown } from 'react-icons/fa6';

export const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium';
export const readOnlyCls = 'w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-[15px] font-medium cursor-default select-none';
export const labelCls = 'text-sm font-bold text-gray-700 block mb-1';

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
    <div>
        <label className={labelCls}>{label}</label>
        {children}
    </div>
);

interface CollapsibleSectionProps {
    title: string;
    subtitle?: string;
    icon: ReactNode;
    badge?: string;
    defaultOpen?: boolean;
    children: ReactNode;
}

export const CollapsibleSection = ({ title, subtitle, icon, badge, defaultOpen = true, children }: CollapsibleSectionProps) => {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-gray-50/70 transition-colors group"
            >
                <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-gray-100 text-gray-500 group-hover:bg-gray-200 transition-colors text-sm">
                        {icon}
                    </span>
                    <div>
                        <p className="text-sm font-bold text-gray-800">{title}</p>
                        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
                    </div>
                    {badge && (
                        <span className="ml-1 px-2 py-0.5 rounded-full bg-accent-100 text-accent-600 text-xs font-bold border border-accent-200">
                            {badge}
                        </span>
                    )}
                </div>
                <FaChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
            </button>
            <div className={`transition-all duration-200 ease-in-out ${open ? 'opacity-100' : 'max-h-0 overflow-hidden opacity-0'}`}>
                <div className="border-t border-gray-100 px-5 py-5">{children}</div>
            </div>
        </div>
    );
};

export const StatusBadge = ({ status }: { status: string }) => {
    const map: Record<string, { cls: string; label: string }> = {
        pending: { cls: 'bg-accent-100 text-accent-600 border-accent-200', label: 'รอดำเนินการ' },
        completed: { cls: 'bg-green-100 text-green-600 border-green-200', label: 'เสร็จสิ้น' },
        cancelled: { cls: 'bg-red-100 text-red-500 border-red-200', label: 'ยกเลิก' },
    };
    const { cls, label } = map[status] ?? { cls: 'bg-gray-100 text-gray-500 border-gray-200', label: status };
    return (
        <span className={`px-3.5 py-1.5 rounded-full text-sm font-bold shadow-sm border ${cls}`}>
            {label}
        </span>
    );
};

export const generateMockBookingCode = (existingCodes: string[]) => {
    const year = new Date().getFullYear();
    const prefix = `BK-${year}-`;
    const used = new Set(existingCodes.filter(Boolean));

    const currentYearSeq = existingCodes
        .map((code) => {
            const match = code.match(new RegExp(`^BK-${year}-(\\d{4})$`));
            return match ? Number(match[1]) : 0;
        })
        .filter((seq) => Number.isFinite(seq));

    let nextSeq = (currentYearSeq.length ? Math.max(...currentYearSeq) : 0) + 1;
    let candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;

    while (used.has(candidate)) {
        nextSeq += 1;
        candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
    }

    return candidate;
};
