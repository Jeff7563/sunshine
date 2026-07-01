import { SectionTitle } from '@/components';
/**
 * Component "การแจ้งเตือน & วิเคราะห์สต๊อก" (Stock Alerts)
 * แสดงรายการแจ้งเตือนแบบย่อ (ทีละ 2 รายการ) พร้อมแท็บย่อ/ขยายได้ และป็อปอัพดูทั้งหมด
 */
import React, { useMemo, useState } from 'react';
import { TbBox, TbChevronDown, TbChevronUp, TbTrendingDown } from 'react-icons/tb';
import { GiftStockItem } from '@/regionAPI/pr/pageHooks/gift-spare_stock/constants';
import StockAlertsModal from './StockAlertsModal';

const PREVIEW_LIMIT = 2;

interface StockAlertsProps {
    items: GiftStockItem[];
    onOrderNow: (alert: GiftStockItem) => void;
    onManageItem: (alert: GiftStockItem) => void;
    getDaysSince: (dateString: string) => number;
}

type ModalTab = 'critical' | 'inactive';

const StockAlerts: React.FC<StockAlertsProps> = ({
    items, onOrderNow, onManageItem, getDaysSince
}) => {
    const [criticalExpanded, setCriticalExpanded] = useState(true);
    const [inactiveExpanded, setInactiveExpanded] = useState(true);
    const [modalTab, setModalTab] = useState<ModalTab | null>(null);

    const criticalAlerts = useMemo(
        () => items
            .filter(item => item.stock <= 5 || item.recommendation === 'should_order')
            .sort((a, b) => a.stock - b.stock),
        [items]
    );

    const inactiveAlerts = useMemo(
        () => items
            .filter(item => getDaysSince(item.lastMovementDate) > 90)
            .sort((a, b) => getDaysSince(b.lastMovementDate) - getDaysSince(a.lastMovementDate)),
        [items, getDaysSince]
    );

    const openModal = (tab: ModalTab) => setModalTab(tab);
    const closeModal = () => setModalTab(null);

    return (
        <>
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex flex-wrap justify-between items-center gap-3">
                    <SectionTitle as="h3" className="text-lg font-bold text-gray-800 flex items-center gap-2">
                        <TbBox size={22} className="text-primary-600" /> การแจ้งเตือน & วิเคราะห์สต๊อก
                    </SectionTitle>
                    <div className="flex gap-2">
                        <span className="px-2 py-0.5 bg-primary-50 text-primary-600 text-xs font-semibold rounded-full border border-primary-100">
                            แจ้งเตือนสต๊อก ({criticalAlerts.length})
                        </span>
                        <span className="px-2 py-0.5 bg-primary-50 text-primary-600 text-xs font-semibold rounded-full border border-primary-100">
                            ไม่เคลื่อนไหว ({inactiveAlerts.length})
                        </span>
                    </div>
                </div>

                <div className="p-6 space-y-4">
                    {/* Critical / Low Stock — collapsible */}
                    <div className="rounded-2xl border border-rose-100 overflow-hidden">
                        <button
                            type="button"
                            onClick={() => setCriticalExpanded(v => !v)}
                            className="w-full flex items-center justify-between gap-3 px-5 py-4 bg-rose-50/60 hover:bg-rose-50 transition-colors text-left"
                        >
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-primary-500/70">วิกฤต / สต๊อกต่ำ</p>
                                <p className="text-sm font-semibold text-gray-800 mt-0.5">{criticalAlerts.length} รายการ</p>
                            </div>
                            <div className="flex items-center gap-2">
                                {criticalAlerts.length > PREVIEW_LIMIT && (
                                    <span
                                        role="button"
                                        tabIndex={0}
                                        onClick={(e) => { e.stopPropagation(); openModal('critical'); }}
                                        onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); openModal('critical'); } }}
                                        className="text-xs font-bold text-primary-600 hover:text-primary-700 underline underline-offset-4"
                                    >
                                        ดูทั้งหมด
                                    </span>
                                )}
                                {criticalExpanded ? <TbChevronUp size={18} className="text-gray-500" /> : <TbChevronDown size={18} className="text-gray-500" />}
                            </div>
                        </button>

                        {criticalExpanded && (
                            <div className="p-4 space-y-3 bg-white">
                                {criticalAlerts.length > 0 ? (
                                    <>
                                        {criticalAlerts.slice(0, PREVIEW_LIMIT).map((alert) => (
                                            <div key={alert.id} className="flex items-center justify-between p-4 bg-rose-50/40 rounded-2xl border border-rose-100 group hover:bg-rose-50 transition-all shadow-sm">
                                                <div className="flex items-center gap-4 min-w-0">
                                                    <div className="w-2 h-2 shrink-0 rounded-full bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-gray-800 truncate">{alert.name}</p>
                                                        <p className="text-xs font-semibold text-primary-600 mt-1">
                                                            {alert.stock === 0 ? 'สต๊อกหมด (0)' : `สต๊อกเหลือ ${alert.stock} (ต่ำกว่าจุดสั่งซื้อ)`}
                                                        </p>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => onOrderNow(alert)}
                                                    className="shrink-0 px-4 py-2 bg-primary-500 text-sm font-semibold text-white rounded-xl hover:bg-primary-600 transition-all shadow-md shadow-primary-200"
                                                >
                                                    {alert.stock === 0 ? 'ติดตามใบสั่งซื้อ' : 'สั่งซื้อด่วน'}
                                                </button>
                                            </div>
                                        ))}
                                        {criticalAlerts.length > PREVIEW_LIMIT && (
                                            <button
                                                type="button"
                                                onClick={() => openModal('critical')}
                                                className="w-full py-2.5 text-xs font-bold uppercase tracking-widest text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-xl transition-colors"
                                            >
                                                ดูทั้งหมด ({criticalAlerts.length} รายการ)
                                            </button>
                                        )}
                                    </>
                                ) : (
                                    <div className="p-6 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                        <p className="text-xs font-semibold text-gray-400">ไม่มีรายการแจ้งเตือนวิกฤต</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Inactive Items — collapsible */}
                    <div className="rounded-2xl border border-amber-100 overflow-hidden">
                        <button
                            type="button"
                            onClick={() => setInactiveExpanded(v => !v)}
                            className="w-full flex items-center justify-between gap-3 px-5 py-4 bg-amber-50/60 hover:bg-amber-50 transition-colors text-left"
                        >
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-primary-500/70">สินค้าไม่เคลื่อนไหว (&gt; 90 วัน)</p>
                                <p className="text-sm font-semibold text-gray-800 mt-0.5">{inactiveAlerts.length} รายการ</p>
                            </div>
                            <div className="flex items-center gap-2">
                                {inactiveAlerts.length > PREVIEW_LIMIT && (
                                    <span
                                        role="button"
                                        tabIndex={0}
                                        onClick={(e) => { e.stopPropagation(); openModal('inactive'); }}
                                        onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); openModal('inactive'); } }}
                                        className="text-xs font-bold text-primary-600 hover:text-primary-700 underline underline-offset-4"
                                    >
                                        ดูทั้งหมด
                                    </span>
                                )}
                                {inactiveExpanded ? <TbChevronUp size={18} className="text-gray-500" /> : <TbChevronDown size={18} className="text-gray-500" />}
                            </div>
                        </button>

                        {inactiveExpanded && (
                            <div className="p-4 space-y-3 bg-white">
                                {inactiveAlerts.length > 0 ? (
                                    <>
                                        {inactiveAlerts.slice(0, PREVIEW_LIMIT).map((alert) => (
                                            <div key={alert.id} className="flex items-center justify-between p-4 bg-amber-50/40 rounded-2xl border border-amber-100 group hover:bg-amber-50 transition-all shadow-sm">
                                                <div className="flex items-center gap-4 min-w-0">
                                                    <div className="w-2 h-2 shrink-0 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-gray-800 truncate">{alert.name}</p>
                                                        <p className="text-xs font-semibold text-primary-600 mt-1">
                                                            นิ่งมาแล้ว {getDaysSince(alert.lastMovementDate)} วัน <span className="mx-1 opacity-20">|</span> ล่าสุด: {alert.lastMovementDate}
                                                        </p>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => onManageItem(alert)}
                                                    className="shrink-0 px-4 py-2 bg-primary-500 text-sm font-semibold text-white rounded-xl hover:bg-primary-600 transition-all shadow-md shadow-primary-200"
                                                >
                                                    จัดการสินค้า
                                                </button>
                                            </div>
                                        ))}
                                        {inactiveAlerts.length > PREVIEW_LIMIT && (
                                            <button
                                                type="button"
                                                onClick={() => openModal('inactive')}
                                                className="w-full py-2.5 text-xs font-bold uppercase tracking-widest text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-xl transition-colors"
                                            >
                                                ดูทั้งหมด ({inactiveAlerts.length} รายการ)
                                            </button>
                                        )}
                                    </>
                                ) : (
                                    <div className="p-6 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                        <p className="text-xs font-semibold text-gray-400">ไม่มีรายการสินค้าไม่เคลื่อนไหว</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Depreciation summary */}
                    <div className="mt-2 p-6 bg-white rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md border border-gray-200 group overflow-hidden relative transition-all">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary-100 transition-all" />
                        <div className="flex items-center gap-6 relative z-10">
                            <div className="p-4 bg-primary-50 rounded-2xl text-primary-600 shadow-sm border border-primary-100">
                                <TbTrendingDown size={32} />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-gray-500 mb-1.5">วิเคราะห์ความคุ้มค่า</p>
                                <p className="text-lg font-semibold text-gray-800">
                                    สต๊อกนิ่ง/เสื่อมสภาพ{' '}
                                    <span className="text-primary-600 ml-3 text-xl font-bold">
                                        ฿{inactiveAlerts.reduce((sum, item) => sum + (item.stock * item.sellPrice), 0).toLocaleString()}
                                    </span>
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                if (inactiveAlerts.length > 0) {
                                    inactiveAlerts.length > PREVIEW_LIMIT
                                        ? openModal('inactive')
                                        : onManageItem(inactiveAlerts[0]!);
                                }
                            }}
                            disabled={inactiveAlerts.length === 0}
                            className={`px-8 py-3.5 rounded-xl text-sm font-semibold transition-all active:scale-95 relative z-10 shadow-sm ${
                                inactiveAlerts.length > 0
                                    ? 'bg-primary-500 text-white hover:bg-primary-600 shadow-primary-200'
                                    : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                            }`}
                        >
                            {inactiveAlerts.length > PREVIEW_LIMIT ? 'ดูรายการทั้งหมด' : 'จัดการสินค้า'}
                        </button>
                    </div>
                </div>
            </div>

            {modalTab && (
                <StockAlertsModal
                    isOpen
                    initialTab={modalTab}
                    onClose={closeModal}
                    criticalAlerts={criticalAlerts}
                    inactiveAlerts={inactiveAlerts}
                    onOrderNow={onOrderNow}
                    onManageItem={onManageItem}
                    getDaysSince={getDaysSince}
                />
            )}
        </>
    );
};

export default StockAlerts;
