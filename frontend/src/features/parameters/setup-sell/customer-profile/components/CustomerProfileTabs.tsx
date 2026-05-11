import type { CustomerProfileTab } from '../types';

interface CustomerProfileTabsProps {
    activeTab: CustomerProfileTab;
    tabs: Array<{ id: CustomerProfileTab; label: string }>;
    onChange: (tab: CustomerProfileTab) => void;
}

const CustomerProfileTabs = ({ activeTab, tabs, onChange }: CustomerProfileTabsProps) => (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center border-b border-gray-100 px-4">
            {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                    <button
                        key={tab.id}
                        onClick={() => onChange(tab.id)}
                        className={`px-6 py-4 text-sm font-bold border-b-2 relative -mb-[2px] transition-all whitespace-nowrap ${isActive
                            ? 'text-orange-600 border-orange-500'
                            : 'text-gray-400 border-transparent hover:text-gray-600'
                            }`}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    </div>
);

export default CustomerProfileTabs;
