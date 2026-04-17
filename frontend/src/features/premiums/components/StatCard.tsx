import type { ComponentType } from 'react';

const StatCard = ({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value: string;
    icon: ComponentType<{ size?: number; className?: string }>;
}) => (
    <div className="rounded-2xl border border-zinc-800 bg-black text-white p-4 shadow-md">
        <div className="flex items-center justify-between">
            <span className="text-xs tracking-wide uppercase text-orange-300">{label}</span>
            <Icon size={18} className="text-orange-300" />
        </div>
        <p className="text-2xl font-semibold mt-3">{value}</p>
    </div>
);

export default StatCard;
