/**
 * คอมโพเนนต์ "แดชบอร์ดจัดการของแถม" (Gift & Spare Dashboard)
 * ทำหน้าที่แสดงภาพรวมของสต็อกสินค้าพรีเมียมและอะไหล่ โดยประกอบด้วย:
 * 1. ส่วน Quick Actions สำหรับเข้าถึงเมนูต่างๆ ได้รวดเร็ว
 * 2. ส่วนการแจ้งเตือนสต็อกต่ำ (Stock Alerts)
 * 3. ตารางรายการสินค้าทั้งหมดพร้อมระบบค้นหาและกรองข้อมูล
 */
import { TbBox } from 'react-icons/tb';
import GiftSpareQuickActions from './GiftSpareQuickActions';
import GiftSpareSummaryCards from './GiftSpareSummaryCards';
import { GiftSpareDashboardAction } from './quickActions';
import StockAlerts from '../../stock/StockAlerts';
import StockTable from '../../stock/StockTable';
import { GiftStockItem } from '../../stock/constants';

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
    onQuickAction: (action: GiftSpareDashboardAction) => void;
    onOrderNow: (alert: GiftStockItem) => void;
    onManageItem: (alert: GiftStockItem) => void;
}

const GiftSpareDashboard = ({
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
    onQuickAction,
    onOrderNow,
    onManageItem,
}: GiftSpareDashboardProps) => {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center gap-4 px-4">
                <div className="p-3.5 bg-orange-50 rounded-2xl border border-orange-100 shadow-inner">
                    <TbBox className="w-6 h-6 text-orange-500" />
                </div>
                <div className="flex flex-col gap-1">
                    <h1 className="text-xl font-semibold text-gray-900 tracking-tight leading-none">จัดการสต็อกของแถม + อะไหล่</h1>
                    <nav className="flex items-center text-sm text-gray-400 font-bold uppercase tracking-[0.15em]">
                        <span>พรีเมียม</span>
                        <span className="mx-2 text-gray-300">/</span>
                        <span>ของแถม</span>
                        <span className="mx-2 text-gray-300">/</span>
                        <span className="text-orange-500 font-bold">แดชบอร์ดจัดการสต็อก</span>
                    </nav>
                </div>
            </div>

            <section className="px-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <GiftSpareSummaryCards items={items} />
            </section>

            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75">
                <GiftSpareQuickActions onNavigate={onQuickAction} />
            </section>

            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
                <StockAlerts
                    items={items}
                    pageSize={alertPageSize}
                    setPageSize={onAlertPageSizeChange}
                    onOrderNow={onOrderNow}
                    onManageItem={onManageItem}
                    getDaysSince={getDaysSince}
                />
            </section>

            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
                <div className="flex items-center gap-3 px-2 mb-4">
                    <div className="w-1.5 h-5 bg-orange-600 rounded-full" />
                    <h2 className="text-xl font-semibold text-gray-800 tracking-tight">รายการสถานะสินค้าทั้งหมด</h2>
                </div>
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
            </section>

            <div className="pb-10" />
        </div>
    );
};

export default GiftSpareDashboard;
