import { SectionTitle } from '@/components';
/**
 * Component "การแจ้งเตือน & วิเคราะห์สต๊อก" (Stock Alerts)
 * ทำหน้าที่แสดงรายการแจ้งเตือนเกี่ยวกับคลังสินค้า ได้แก่:
 * 1. สินค้าที่สต๊อกต่ำหรือถึงจุดสั่งซื้อ (Critical / Low Stock Alerts)
 * 2. สินค้าที่ไม่เคลื่อนไหวเกิน 90 วัน (Inactive Items Alerts)
 * 3. สรุปมูลค่าสินค้าที่เสื่อมสภาพหรือค้างสต๊อก
 */
import React from 'react';
import { TbBox, TbTrendingDown } from 'react-icons/tb';
import { GiftStockItem } from './constants';

interface StockAlertsProps {
    items: GiftStockItem[];
    pageSize: number;
    setPageSize: (size: number) => void;
    onOrderNow: (alert: GiftStockItem) => void;
    onManageItem: (alert: GiftStockItem) => void;
    getDaysSince: (dateString: string) => number;
}

const StockAlerts: React.FC<StockAlertsProps> = ({
    items, pageSize, setPageSize, onOrderNow, onManageItem, getDaysSince
}) => {
    const criticalAlerts = items.filter(item => item.stock <= 5 || item.recommendation === 'should_order')
        .sort((a, b) => a.stock - b.stock);

    const inactiveAlerts = items.filter(item => getDaysSince(item.lastMovementDate) > 90)
        .sort((a, b) => getDaysSince(b.lastMovementDate) - getDaysSince(a.lastMovementDate));

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <SectionTitle as="h3" className="text-lg font-bold text-gray-800 flex items-center gap-2">
                        <TbBox size={22} className="text-primary-600" /> การแจ้งเตือน & วิเคราะห์สต๊อก
                    </SectionTitle>
                    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm ml-4">
                        <span className="text-xs font-semibold text-gray-500">แสดง</span>
                        <select
                            className="bg-transparent text-xs font-normal text-primary-600 outline-none cursor-pointer"
                            value={pageSize}
                            onChange={(e) => setPageSize(Number(e.target.value))}
                        >
                            {[5, 10, 20, 25, 50].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <span className="text-xs font-semibold text-gray-500">รายการ</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <span className="px-2 py-0.5 bg-primary-50 text-primary-600 text-xs font-semibold rounded-full border border-primary-100">แจ้งเตือนสต๊อก ({criticalAlerts.length})</span>
                    <span className="px-2 py-0.5 bg-primary-50 text-primary-600 text-xs font-semibold rounded-full border border-primary-100">ไม่เคลื่อนไหว ({inactiveAlerts.length})</span>
                </div>
            </div>
            <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Critical Alerts */}
                    <div className="space-y-3">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-primary-500/70 mb-3">วิกฤต / สต๊อกต่ำ</p>
                        {criticalAlerts.length > 0 ? (
                            criticalAlerts.slice(0, pageSize).map((alert, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-rose-50/40 rounded-2xl border border-rose-100 group hover:bg-rose-50 transition-all shadow-sm">
                                    <div className="flex items-center gap-4">
                                        <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
                                        <div>
                                            <p className="text-sm font-semibold text-gray-800">{alert.name}</p>
                                            <p className="text-xs font-semibold text-primary-600 mt-1">
                                                {alert.stock === 0 ? 'สต๊อกหมด (0)' : `สต๊อกเหลือ ${alert.stock} (ต่ำกว่าจุดสั่งซื้อ)`}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => onOrderNow(alert)}
                                        className="px-4 py-2 bg-primary-500 text-sm font-semibold text-primary-text rounded-xl hover:bg-black transition-all shadow-md shadow-primary-200"
                                    >
                                        {alert.stock === 0 ? 'ติดตามใบสั่งซื้อ' : 'สั่งซื้อด่วน'}
                                    </button>
                                </div>
                            ))
                        ) : (
                            <div className="p-8 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                <p className="text-xs font-semibold text-gray-400">ไม่มีรายการแจ้งเตือนวิกฤต</p>
                            </div>
                        )}
                    </div>

                    {/* Inactive Items Alerts */}
                    <div className="space-y-3">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-primary-500/70 mb-3">สินค้าไม่เคลื่อนไหว (&gt; 90 วัน)</p>
                        {inactiveAlerts.length > 0 ? (
                            inactiveAlerts.slice(0, pageSize).map((alert, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-amber-50/40 rounded-2xl border border-amber-100 group hover:bg-amber-50 transition-all shadow-sm">
                                    <div className="flex items-center gap-4">
                                        <div className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
                                        <div>
                                            <p className="text-sm font-semibold text-gray-800">{alert.name}</p>
                                            <p className="text-xs font-semibold text-primary-600 mt-1">
                                                นิ่งมาแล้ว {getDaysSince(alert.lastMovementDate)} วัน <span className="mx-1 opacity-20">|</span> ล่าสุด: {alert.lastMovementDate}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => onManageItem(alert)}
                                        className="px-4 py-2 bg-primary-500 text-sm font-semibold text-primary-text rounded-xl hover:bg-black transition-all shadow-md shadow-primary-200"
                                    >
                                        จัดการสินค้า
                                    </button>
                                </div>
                            ))
                        ) : (
                            <div className="p-8 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                <p className="text-xs font-semibold text-gray-400">ไม่มีรายการสินค้าไม่เคลื่อนไหว</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-8 p-6 bg-white rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md border border-gray-200 group overflow-hidden relative transition-all">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary-100 transition-all" />
                    <div className="flex items-center gap-6 relative z-10">
                        <div className="p-4 bg-primary-50 rounded-2xl text-primary-600 shadow-sm border border-primary-100">
                            <TbTrendingDown size={32} />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-500 mb-1.5">วิเคราะห์ความคุ้มค่า</p>
                            <p className="text-lg font-semibold text-gray-800">สต๊อกนิ่ง/เสื่อมสภาพ <span className="text-primary-600 ml-3 text-xl font-bold">฿{inactiveAlerts.reduce((sum, item) => sum + (item.stock * item.sellPrice), 0).toLocaleString()}</span></p>
                        </div>
                    </div>
                    <button
                        onClick={() => {
                            const firstItem = inactiveAlerts[0];
                            if (firstItem) onManageItem(firstItem);
                        }}
                        disabled={inactiveAlerts.length === 0}
                        className={`px-8 py-3.5 rounded-xl text-sm font-semibold transition-all active:scale-95 relative z-10 shadow-sm ${inactiveAlerts.length > 0 ? 'bg-primary-500 text-white hover:bg-primary-600 shadow-primary-200' : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'}`}
                    >
                        จัดการสินค้า
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StockAlerts;
