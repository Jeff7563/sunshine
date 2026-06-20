/**
 * คอมโพเนนต์ "แดชบอร์ดจัดการของแถม" (Gift & Spare Dashboard)
 * ทำหน้าที่แสดงภาพรวมของสต็อกสินค้าพรีเมียมและอะไหล่ โดยประกอบด้วย:
 * 1. ส่วน Quick Actions สำหรับเข้าถึงเมนูต่างๆ ได้รวดเร็ว
 * 2. ส่วนการแจ้งเตือนสต็อกต่ำ (Stock Alerts)
 * 3. ตารางรายการสินค้าทั้งหมดพร้อมระบบค้นหาและกรองข้อมูล
 */
import React from 'react';
import { TbBox, TbRefresh } from 'react-icons/tb';
import GiftSpareSummaryCards from './GiftSpareSummaryCards';
import StockAlerts from '../../stock/StockAlerts';
import StockTable from '../../stock/StockTable';
import { GiftStockItem } from '../../stock/constants';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface GiftSpareDashboardProps {
    items: GiftStockItem[];
    filteredItems: GiftStockItem[];
    search: string;
    onSearchChange: (value: string) => void;
    showDiscontinued: boolean;
    onToggleDiscontinued: (value: boolean) => void;
    pageSize: number;
    onPageSizeChange: (size: number) => void;
    alertPageSize: number;
    onAlertPageSizeChange: (size: number) => void;
    onExport: () => void;
    onStatusChange: (id: number, newStatus: string) => void;
    getDaysSince: (dateString: string) => number;
    onOrderNow: (alert: GiftStockItem) => void;
    onManageItem: (alert: GiftStockItem) => void;
}

const GiftSpareDashboard: React.FC<GiftSpareDashboardProps> = ({
    items,
    filteredItems,
    search,
    onSearchChange,
    showDiscontinued,
    onToggleDiscontinued,
    pageSize,
    onPageSizeChange,
    alertPageSize,
    onAlertPageSizeChange,
    onExport,
    onStatusChange,
    getDaysSince,
    onOrderNow,
    onManageItem
}) => {
    return (
        <div className="flex flex-col gap-4 px-4 sm:px-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* 1. Header & Summary Cards */}
            <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                    <div>
                        <SectionTitle as="h1" className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                            <BodyText as="span" className="p-1.5 bg-primary-100 text-primary-600 rounded-lg">
                                <TbBox size={22} />
                            </BodyText>
                            แดชบอร์ดจัดการสต็อกพรีเมียม / อะไหล่
                        </SectionTitle>
                        <BodyText as="p" className="text-sm font-medium text-slate-500 mt-1">
                            ตรวจสอบสถานะสต็อกและรายการแจ้งเตือนของสินค้าพรีเมียมและอะไหล่ได้ในหน้าเดียว
                        </BodyText>
                    </div>
                    <div className="flex items-center">
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
                        >
                            <TbRefresh className="h-4 w-4" />
                            รีเฟรชข้อมูล
                        </button>
                    </div>
                </div>

                <div className="mt-2">
                    <GiftSpareSummaryCards items={items} />
                </div>
            </div>

            {/* 2. Main Table & Alerts */}
            <div className="flex flex-col gap-3">
                <StockAlerts
                    items={items}
                    pageSize={alertPageSize}
                    setPageSize={onAlertPageSizeChange}
                    onOrderNow={onOrderNow}
                    onManageItem={onManageItem}
                    getDaysSince={getDaysSince}
                />

                <StockTable
                    data={filteredItems}
                    pageSize={pageSize}
                    onPageSizeChange={onPageSizeChange}
                    search={search}
                    onSearchChange={onSearchChange}
                    showDiscontinued={showDiscontinued}
                    onToggleDiscontinued={onToggleDiscontinued}
                    onExport={onExport}
                    onStatusChange={onStatusChange}
                    getDaysSince={getDaysSince}
                />
            </div>

            <div className="pb-10" />
        </div>
    );
};

export default GiftSpareDashboard;
