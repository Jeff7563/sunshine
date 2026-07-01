import type { DocRowProps } from '@/regionAPI/st/pageHooks/inquiry/types.components';

const DocRow = ({ label, value }: DocRowProps) => (
    <div className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
        <span className="text-gray-500">{label}</span>
        <span className="font-semibold text-gray-800">{value || '-'}</span>
    </div>
);

export default DocRow;
