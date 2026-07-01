import React, { useEffect, useState } from 'react';
import { TbAlertTriangle, TbHourglassLow } from 'react-icons/tb';
import { ModalFrame } from '@/components/ui/Modal';
import { GiftStockItem } from '@/regionAPI/pr/pageHooks/gift-spare_stock/constants';

type AlertTab = 'critical' | 'inactive';

interface StockAlertsModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialTab: AlertTab;
    criticalAlerts: GiftStockItem[];
    inactiveAlerts: GiftStockItem[];
    onOrderNow: (alert: GiftStockItem) => void;
    onManageItem: (alert: GiftStockItem) => void;
    getDaysSince: (dateString: string) => number;
}

const TABS: { id: AlertTab; label: string; icon: React.ElementType }[] = [
    { id: 'critical', label: 'วิกฤต / สต๊อกต่ำ', icon: TbAlertTriangle },
    { id: 'inactive', label: 'สินค้าไม่เคลื่อนไหว (> 90 วัน)', icon: TbHourglassLow },
];

const StockAlertsModal: React.FC<StockAlertsModalProps> = ({
    isOpen,
    onClose,
    initialTab,
    criticalAlerts,
    inactiveAlerts,
    onOrderNow,
    onManageItem,
    getDaysSince,
}) => {
    const [activeTab, setActiveTab] = useState<AlertTab>(initialTab);

    useEffect(() => {
        if (isOpen) setActiveTab(initialTab);
    }, [isOpen, initialTab]);

    if (!isOpen) return null;

    const currentList = activeTab === 'critical' ? criticalAlerts : inactiveAlerts;
    const tabCount = (id: AlertTab) => (id === 'critical' ? criticalAlerts.length : inactiveAlerts.length);

    return (
        <ModalFrame
            title="การแจ้งเตือน & วิเคราะห์สต๊อก"
            subtitle="รายการแจ้งเตือนทั้งหมด"
            onClose={onClose}
            maxWidth="3xl"
        >
            <div className="flex flex-wrap gap-2 mb-5">
                {TABS.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        type="button"
                        onClick={() => setActiveTab(id)}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all border ${
                            activeTab === id
                                ? 'bg-primary-500 text-white border-primary-500 shadow-md shadow-primary-200'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-primary-200 hover:text-primary-600'
                        }`}
                    >
                        <Icon size={16} />
                        {label}
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            activeTab === id ? 'bg-white/20 text-white' : 'bg-primary-50 text-primary-600'
                        }`}>
                            {tabCount(id)}
                        </span>
                    </button>
                ))}
            </div>

            <div className="space-y-3">
                {currentList.length > 0 ? (
                    currentList.map((alert) => (
                        activeTab === 'critical' ? (
                            <div
                                key={alert.id}
                                className="flex items-center justify-between gap-4 p-4 bg-rose-50/40 rounded-2xl border border-rose-100 hover:bg-rose-50 transition-all"
                            >
                                <div className="flex items-center gap-4 min-w-0">
                                    <div className="w-2 h-2 shrink-0 rounded-full bg-rose-500 animate-pulse" />
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-gray-800 truncate">{alert.name}</p>
                                        <p className="text-xs font-semibold text-primary-600 mt-1">
                                            {alert.code} · {alert.stock === 0 ? 'สต๊อกหมด (0)' : `สต๊อกเหลือ ${alert.stock} (ต่ำกว่าจุดสั่งซื้อ)`}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => onOrderNow(alert)}
                                    className="shrink-0 px-4 py-2 bg-primary-500 text-sm font-semibold text-white rounded-xl hover:bg-primary-600 transition-all"
                                >
                                    {alert.stock === 0 ? 'ติดตามใบสั่งซื้อ' : 'สั่งซื้อด่วน'}
                                </button>
                            </div>
                        ) : (
                            <div
                                key={alert.id}
                                className="flex items-center justify-between gap-4 p-4 bg-amber-50/40 rounded-2xl border border-amber-100 hover:bg-amber-50 transition-all"
                            >
                                <div className="flex items-center gap-4 min-w-0">
                                    <div className="w-2 h-2 shrink-0 rounded-full bg-amber-500" />
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-gray-800 truncate">{alert.name}</p>
                                        <p className="text-xs font-semibold text-primary-600 mt-1">
                                            {alert.code} · นิ่งมาแล้ว {getDaysSince(alert.lastMovementDate)} วัน · ล่าสุด: {alert.lastMovementDate}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => onManageItem(alert)}
                                    className="shrink-0 px-4 py-2 bg-primary-500 text-sm font-semibold text-white rounded-xl hover:bg-primary-600 transition-all"
                                >
                                    จัดการสินค้า
                                </button>
                            </div>
                        )
                    ))
                ) : (
                    <div className="p-10 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                        <p className="text-sm font-semibold text-gray-400">ไม่มีรายการในแท็บนี้</p>
                    </div>
                )}
            </div>
        </ModalFrame>
    );
};

export default StockAlertsModal;
