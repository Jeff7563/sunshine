import React from 'react';
import { GIFT_SPARE_DASHBOARD_ACTIONS, GiftSpareDashboardAction } from './quickActions';

interface GiftSpareQuickActionsProps {
    onNavigate: (action: GiftSpareDashboardAction) => void;
}

const GiftSpareQuickActions: React.FC<GiftSpareQuickActionsProps> = ({ onNavigate }) => {
    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3 px-2">
                <div className="w-1.5 h-6 bg-orange-600 rounded-full" />
                <h2 className="text-2xl font-bold text-gray-800">บันทึกด่วน</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {GIFT_SPARE_DASHBOARD_ACTIONS.map((action, index) => (
                    <button
                        key={`${action.label}-${index}`}
                        onClick={() => onNavigate(action)}
                        className="flex flex-col text-left p-6 bg-white border border-gray-100 rounded-[2rem] transition-all hover:shadow-xl hover:border-orange-200 hover:-translate-y-1 active:scale-95 group"
                    >
                        <div className="flex items-center gap-5">
                            <div className="w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center bg-orange-50 text-orange-600 border border-orange-100 shadow-sm transition-all group-hover:bg-orange-600 group-hover:text-white group-hover:scale-110">
                                <action.icon size={28} />
                            </div>
                            <div className="flex flex-col">
                                <h4 className="text-lg font-black text-gray-800 group-hover:text-orange-700 transition-colors leading-tight">{action.label}</h4>
                                <p className="text-[11px] font-bold mt-1 text-gray-400 uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity">Quick Action</p>
                            </div>
                        </div>
                        <p className="text-sm font-bold mt-5 text-gray-400 leading-relaxed group-hover:text-gray-500">{action.desc}</p>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default GiftSpareQuickActions;
