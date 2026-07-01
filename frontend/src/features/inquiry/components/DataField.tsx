import type { DataFieldProps } from '@/regionAPI/st/pageHooks/inquiry/types.components';

const DataField = ({ label, value, highlight, badge }: DataFieldProps) => {
    const getBadgeColor = (badgeType: DataFieldProps['badge']) => {
        switch (badgeType) {
            case 'success':
                return 'bg-green-100 text-green-700';
            case 'info':
                return 'bg-blue-100 text-blue-700';
            case 'warning':
                return 'bg-yellow-100 text-yellow-700';
            case 'error':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="space-y-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
            {badge ? (
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getBadgeColor(badge)}`}>
                    {value || '-'}
                </span>
            ) : (
                <p className={`text-sm md:text-base font-medium ${highlight ? 'text-primary-500 font-bold' : 'text-gray-700'}`}>
                    {value || '-'}
                </p>
            )}
        </div>
    );
};

export default DataField;
