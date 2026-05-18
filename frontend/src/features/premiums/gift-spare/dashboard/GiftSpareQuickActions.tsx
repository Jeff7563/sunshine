import React from 'react';
import { GIFT_SPARE_DASHBOARD_ACTIONS, GiftSpareDashboardAction } from './quickActions';

interface GiftSpareQuickActionsProps {
    onNavigate: (action: GiftSpareDashboardAction) => void;
}

const GiftSpareQuickActions: React.FC<GiftSpareQuickActionsProps> = ({ onNavigate }) => {
    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3 px-2">
                <div className="w-1.5 h-5 bg-orange-600 rounded-full" />
                <h2 className="text-xl font-semibold text-gray-800">บันทึกด่วน</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {GIFT_SPARE_DASHBOARD_ACTIONS.map((action, index) => (
                    <button
                        key={`${action.label}-${index}`}
                        onClick={() => onNavigate(action)}
                        className="text-left rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50/50 to-white px-6 py-8 hover:border-orange-300 hover:shadow-xl hover:-translate-y-1 transition-all group shadow-sm flex flex-col gap-5 h-full relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 w-24 h-24 bg-orange-100/20 rounded-full blur-2xl -mr-12 -mt-12 group-hover:bg-orange-200/30 transition-all" />
                        
                        <div className="flex items-center gap-4 relative z-10">
                            <div className="p-3.5 bg-orange-100 text-orange-600 rounded-2xl group-hover:bg-orange-600 group-hover:text-white transition-all shadow-inner border border-orange-200 group-hover:border-orange-500">
                                <action.icon size={24} />
                            </div>
                            <div className="flex flex-col">
                                <h4 className="text-lg font-black text-gray-800 group-hover:text-orange-700 transition-colors leading-tight">{action.label}</h4>
                                <p className="text-[10px] font-black mt-1 text-orange-600/60 uppercase tracking-[0.2em] group-hover:text-orange-600 transition-colors">Quick Entry</p>
                            </div>
                        </div>
                        <p className="text-[13px] font-bold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors relative z-10">{action.desc}</p>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default GiftSpareQuickActions;
