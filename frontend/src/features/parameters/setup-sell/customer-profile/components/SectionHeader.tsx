import type { IconType } from 'react-icons';

interface SectionHeaderProps {
    title: string;
    sub?: string;
    icon: IconType;
}

const SectionHeader = ({ title, sub, icon: Icon }: SectionHeaderProps) => (
    <div className="border-b border-orange-100 bg-white px-6 py-5 flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-orange-100 bg-orange-50 text-orange-500 shadow-sm">
            <Icon size={22} />
        </div>
        <div>
            <h2 className="text-xl font-semibold tracking-tight text-gray-900">{title}</h2>
            {sub && <p className="mt-0.5 text-sm text-gray-400">{sub}</p>}
        </div>
    </div>
);

export default SectionHeader;
