import { SectionTitle } from '@/components';
import type { IconType } from 'react-icons';
import type { ReactNode } from 'react';

interface SectionHeaderProps {
    title: string;
    sub?: string;
    icon: IconType;
    actions?: ReactNode;
}

const SectionHeader = ({ title, sub, icon: Icon, actions }: SectionHeaderProps) => (
    <div className="border-b border-primary-100 bg-white px-6 py-5 flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary-100 bg-primary-50 text-primary-500 shadow-sm">
            <Icon size={22} />
        </div>
        <div>
            <SectionTitle className="text-xl font-semibold tracking-tight text-gray-900">{title}</SectionTitle>
            {sub && <p className="mt-0.5 text-sm text-gray-400">{sub}</p>}
        </div>
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
);

export default SectionHeader;
