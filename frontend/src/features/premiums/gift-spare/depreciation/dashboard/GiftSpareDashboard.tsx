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

import { PremiumsPageHeader } from '../../../components';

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
        <div className="p-8 bg-white min-h-screen font-sans space-y-8 -m-6">
            <div className="max-w-[1600px] mx-auto space-y-8">
                <div className="px-4">
                    <PremiumsPageHeader
                        icon={TbBox}
                        title="จัดการสต็อกของแถม + อะไหล่"
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'แดชบอร์ดจัดการสต็อก', active: true }
                        ]}
                    />
                </div>

                <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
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
                        <h2 className="text-xl font-semibold text-gray-800">รายการสถานะสินค้าทั้งหมด</h2>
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
        </div>
    );
};

export default GiftSpareDashboard;
