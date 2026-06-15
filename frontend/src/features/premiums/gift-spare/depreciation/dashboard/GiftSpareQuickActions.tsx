import { FeatureCard, SectionTitle } from '@/components';
import { GIFT_SPARE_DASHBOARD_ACTIONS, GiftSpareDashboardAction } from './quickActions';

interface GiftSpareQuickActionsProps {
    onNavigate: (action: GiftSpareDashboardAction) => void;
}

const GiftSpareQuickActions: React.FC<GiftSpareQuickActionsProps> = ({ onNavigate }) => {
    return (
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-10">
            <div className="space-y-8">
                <div className="flex items-center gap-3 px-2">
                    <div className="w-1.5 h-5 bg-primary-600 rounded-full" />
                    <SectionTitle className="text-xl font-semibold text-gray-800 tracking-tight">บันทึกด่วน</SectionTitle>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {GIFT_SPARE_DASHBOARD_ACTIONS.map((action, index) => (
                        <FeatureCard
                            key={`${action.label}-${index}`}
                            icon={action.icon}
                            title={action.label}
                            description={action.desc}
                                variant={action.label === 'บันทึกจ่ายค้างของแถม' ? 'cta' : 'accent'}
                            onClick={() => onNavigate(action)}
                            badge="QUICK ENTRY"
                            className="h-full min-h-[128px]"
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default GiftSpareQuickActions;
