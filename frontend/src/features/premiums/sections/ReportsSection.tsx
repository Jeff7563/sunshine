/**
 * ส่วนประกอบ "ส่วนรายงานวิเคราะห์สต็อก" (Reports Section)
 * ทำหน้าที่:
 * 1. แสดงผลรายงานวิเคราะห์ข้อมูลสต็อกในรูปแบบ Tabbed Interface
 * 2. ประกอบด้วย 4 หมวดหมู่หลัก: ของแถมค้างส่ง, สินค้าไม่เคลื่อนไหว (Non-moving), ประวัติการเคลื่อนไหว (Stock Card), และพอร์ตสัญญา
 * 3. รองรับการกรองข้อมูลขั้นสูง (Advanced Filtering) ตามสาขา, คลัง, วันที่ และสถานะ
 * 4. มีระบบแบ่งหน้า (Pagination) และฟังก์ชันการค้นหาภายในแต่ละหมวดหมู่รายงาน
 */
import { useMemo, useState } from 'react';
import {
    TbArrowLeft,
    TbArrowRight,
    TbClock,
    TbFilter,
    TbPackage,
    TbPackages,
    TbSearch,
    TbRotate,
    TbTrendingUp,
    TbDownload,
} from 'react-icons/tb';
import { usePagination } from '@/shared';
import type { PendingGiftRecord, SaleRecord } from '@/features/premiums/transfer/types';
import type { PremiumReportsOverview } from '@/features/premiums/services/premiumsApi';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

type ReportCategoryKey = 'pending-gifts' | 'non-moving-stock' | 'movement-history' | 'contract-port';

interface ReportsSectionProps {
    pendingRecords: PendingGiftRecord[];
    recentSales: SaleRecord[];
    reportsOverview?: PremiumReportsOverview | null;
}

const PAGE_SIZE = 5;

const fallbackNonMovingRows = [
    { code: 'SP-00143', name: 'ไฟท้าย LED', qty: 18, days: 74, status: 'ควรเร่งระบาย', branchName: '-', warehouseName: '-' },
    { code: 'SP-00301', name: 'ชิลด์หน้ารถ', qty: 9, days: 93, status: 'เสี่ยงค้างนาน', branchName: '-', warehouseName: '-' },
    { code: 'GF-00047', name: 'ชุดทำความสะอาดรถ', qty: 26, days: 68, status: 'ควรเร่งระบาย', branchName: '-', warehouseName: '-' },
    { code: 'SP-00911', name: 'มือเบรกอลูมิเนียม', qty: 6, days: 84, status: 'เสี่ยงค้างนาน', branchName: '-', warehouseName: '-' },
    { code: 'GF-00199', name: 'ผ้าคลุมรถ', qty: 12, days: 62, status: 'ควรเร่งระบาย', branchName: '-', warehouseName: '-' },
    { code: 'SP-00522', name: 'กรองอากาศ', qty: 14, days: 70, status: 'ควรเร่งระบาย', branchName: '-', warehouseName: '-' },
    { code: 'SP-00777', name: 'ไฟเลี้ยวหน้า', qty: 11, days: 76, status: 'เสี่ยงค้างนาน', branchName: '-', warehouseName: '-' },
];

const categoryLabels: Record<ReportCategoryKey, string> = {
    'pending-gifts': '1. ของแถมค้าง',
    'non-moving-stock': '2. สินค้าคงค้างไม่เคลื่อนไหว',
    'movement-history': '3. ประวัติการเคลื่อนไหว',
    'contract-port': '4. สัญญาและพอร์ตระบบ',
};

const ReportsSection = ({ pendingRecords, recentSales, reportsOverview }: ReportsSectionProps) => {
    const [activeCategory, setActiveCategory] = useState<ReportCategoryKey>('pending-gifts');
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [movementDateFrom, setMovementDateFrom] = useState<string>('');
    const [movementDateTo, setMovementDateTo] = useState<string>('');
    const [selectedBranch, setSelectedBranch] = useState<string>('');
    const [selectedWarehouse, setSelectedWarehouse] = useState<string>('');
    const [selectedCustomer, setSelectedCustomer] = useState<string>('');
    const [selectedStatus, setSelectedStatus] = useState<string>('');

    const pendingGiftRows = useMemo(
        () => {
            const localRows = pendingRecords
                .filter((item: PendingGiftRecord) => item.status !== 'ส่งมอบแล้ว')
                .map((item: PendingGiftRecord) => ({
                    id: item.id,
                    ref: item.ref,
                    code: item.code,
                    customer: item.customer || 'ไม่ระบุลูกค้า',
                    customerName: item.customer || 'ไม่ระบุลูกค้า',
                    branchName: '-',
                    warehouseName: '-',
                    qty: item.qty,
                    due: item.due,
                    status: item.status,
                    alertReason: item.alertReason,
                    expectedStockDate: item.expectedStockDate,
                    contractNo: '-',
                }));

            const apiRows = (reportsOverview?.pending_out_of_stock ?? []).map((item: any) => ({
                id: `pending-${item.stock_id}`,
                ref: `STK-${String(item.stock_id).padStart(5, '0')}`,
                code: item.item_code || '-',
                customer: item.customer_name || 'ไม่ระบุลูกค้า',
                customerName: item.customer_name || 'ไม่ระบุลูกค้า',
                branchName: item.branch_name || '-',
                warehouseName: item.warehouse_name || '-',
                qty: Math.max(item.stock_gap, 1),
                due: 'ติดตามภายในวันนี้',
                status: item.status,
                alertReason: item.current_stock <= 0
                    ? 'มีค้างของแถมแต่ไม่มีในสต็อก'
                    : 'ยอดขายล่าสุดสูงกว่าสต็อกคงเหลือ',
                expectedStockDate: '',
                contractNo: item.contract_no || `CT-${String(item.stock_id).padStart(6, '0')}`,
            }));

            return [...apiRows, ...localRows];
        },
        [pendingRecords, reportsOverview?.pending_out_of_stock]
    );

    const movementHistoryRows = useMemo(
        () => {
            const apiRows = (reportsOverview?.movement_history ?? []).map((item: any, index: number) => ({
                id: `sale-${item.sale_id}`,
                code: item.item_code || `STK-${item.stock_id}`,
                item: item.item_name,
                qty: item.sell_amount,
                status: 'จ่ายแล้ว' as const,
                source: `${item.branch_name || '-'} / ${item.warehouse_name || '-'}`,
                branchName: item.branch_name || '-',
                warehouseName: item.warehouse_name || '-',
                customerName: item.customer_name || 'ไม่ระบุลูกค้า',
                contractNo: item.contract_no || '-',
                createdAt: item.sell_date_time,
                order: index + 1,
            }));

            if (apiRows.length > 0) {
                return apiRows;
            }

            return recentSales.map((item: SaleRecord, index: number) => ({
                id: item.id,
                code: item.code,
                item: item.item,
                qty: item.qty,
                status: item.status,
                source: item.source,
                branchName: item.source || '-',
                warehouseName: '-',
                customerName: 'ไม่ระบุลูกค้า',
                contractNo: '-',
                createdAt: item.createdAt,
                order: index + 1,
            }));
        },
        [recentSales, reportsOverview?.movement_history]
    );

    const nonMovingRows = useMemo(
        () => {
            const apiRows = (reportsOverview?.non_moving ?? []).map((item: any) => ({
                code: item.item_code || `STK-${item.stock_id}`,
                name: item.item_name,
                qty: item.quantity,
                days: item.days_without_motion,
                status: item.status,
                branchName: item.branch_name || '-',
                warehouseName: item.warehouse_name || '-',
            }));
            return apiRows.length > 0 ? apiRows : fallbackNonMovingRows;
        },
        [reportsOverview?.non_moving]
    );

    const branchOptions = useMemo(() => {
        if (activeCategory === 'contract-port') return [] as string[];
        if (activeCategory === 'pending-gifts') {
            return Array.from(new Set(pendingGiftRows.map((row: any) => row.branchName).filter((row: string) => row && row !== '-'))).sort();
        }
        if (activeCategory === 'movement-history') {
            return Array.from(new Set(movementHistoryRows.map((row: any) => row.branchName).filter((row: string) => row && row !== '-'))).sort();
        }
        return Array.from(new Set(nonMovingRows.map((row: any) => row.branchName).filter((row: string) => row && row !== '-'))).sort();
    }, [activeCategory, movementHistoryRows, nonMovingRows, pendingGiftRows]);

    const customerOptions = useMemo(() => {
        if (activeCategory === 'pending-gifts') {
            return Array.from(new Set(pendingGiftRows.map((row: any) => row.customerName).filter((row: string) => row && row !== 'ไม่ระบุลูกค้า'))).sort();
        }
        if (activeCategory === 'movement-history') {
            return Array.from(new Set(movementHistoryRows.map((row: any) => row.customerName).filter((row: string) => row && row !== 'ไม่ระบุลูกค้า'))).sort();
        }
        return [] as string[];
    }, [activeCategory, movementHistoryRows, pendingGiftRows]);

    const warehouseOptions = useMemo(() => {
        if (activeCategory === 'contract-port') return [] as string[];
        if (activeCategory === 'pending-gifts') {
            return Array.from(new Set(pendingGiftRows.map((row: any) => row.warehouseName).filter((row: string) => row && row !== '-'))).sort();
        }
        if (activeCategory === 'movement-history') {
            return Array.from(new Set(movementHistoryRows.map((row: any) => row.warehouseName).filter((row: string) => row && row !== '-'))).sort();
        }
        return Array.from(new Set(nonMovingRows.map((row: any) => row.warehouseName).filter((row: string) => row && row !== '-'))).sort();
    }, [activeCategory, movementHistoryRows, nonMovingRows, pendingGiftRows]);

    const statusOptions = useMemo(() => {
        if (activeCategory === 'contract-port') return [] as string[];
        if (activeCategory === 'pending-gifts') {
            return Array.from(new Set(pendingGiftRows.map((row: any) => row.status).filter(Boolean))).sort();
        }
        if (activeCategory === 'movement-history') {
            return Array.from(new Set(movementHistoryRows.map((row: any) => row.status).filter(Boolean))).sort();
        }
        return Array.from(new Set(nonMovingRows.map((row: any) => row.status).filter(Boolean))).sort();
    }, [activeCategory, movementHistoryRows, nonMovingRows, pendingGiftRows]);

    const contractPortRows = useMemo(
        () => [
            { key: 'REST API หลัก', value: 'http://10.10.10.68:3008', note: 'พอร์ต backend หลัก' },
            { key: 'Frontend UI', value: 'http://10.10.10.68:3009', note: 'พอร์ตหน้าใช้งานจริง' },
            { key: 'Prometheus', value: 'http://10.10.10.68:9090', note: 'monitoring metrics' },
            { key: 'Grafana', value: 'http://10.10.10.68:3010', note: 'dashboard monitoring' },
            {
                key: 'สัญญาการทำงานขายของแถม',
                value: 'ขายหน้าร้าน -> เช็กสต็อก -> ตัดขาย หรือบันทึกค้าง -> ตัดของค้างเมื่อของเข้า',
                note: 'กรณีขายรถเป็นของแถมแต่ไม่มีสต็อก ต้องเข้ารายงานของแถมค้างทันที',
            },
        ],
        []
    );

    const activeRows = useMemo(() => {
        if (activeCategory === 'pending-gifts') return pendingGiftRows;
        if (activeCategory === 'non-moving-stock') return nonMovingRows;
        if (activeCategory === 'contract-port') return contractPortRows;
        return movementHistoryRows;
    }, [activeCategory, contractPortRows, movementHistoryRows, nonMovingRows, pendingGiftRows]);

    const filteredRows = useMemo(() => {
        const keyword = searchTerm.trim().toLowerCase();

        return activeRows.filter((row: any) => {
            if (activeCategory === 'pending-gifts') {
                const pending = row as (typeof pendingGiftRows)[number];
                const matchesKeyword =
                    keyword.length === 0
                    || pending.ref.toLowerCase().includes(keyword)
                    || pending.code.toLowerCase().includes(keyword)
                    || pending.customer.toLowerCase().includes(keyword)
                    || pending.status.toLowerCase().includes(keyword);
                const matchesBranch = selectedBranch.length === 0 || pending.branchName === selectedBranch;
                const matchesWarehouse = selectedWarehouse.length === 0 || pending.warehouseName === selectedWarehouse;
                const matchesCustomer = selectedCustomer.length === 0 || pending.customerName === selectedCustomer;
                const matchesStatus = selectedStatus.length === 0 || pending.status === selectedStatus;
                return matchesKeyword && matchesBranch && matchesWarehouse && matchesCustomer && matchesStatus;
            }

            if (activeCategory === 'non-moving-stock') {
                const stock = row as (typeof nonMovingRows)[number];
                const matchesKeyword =
                    keyword.length === 0
                    || stock.code.toLowerCase().includes(keyword)
                    || stock.name.toLowerCase().includes(keyword)
                    || stock.status.toLowerCase().includes(keyword);
                const matchesBranch = selectedBranch.length === 0 || stock.branchName === selectedBranch;
                const matchesWarehouse = selectedWarehouse.length === 0 || stock.warehouseName === selectedWarehouse;
                const matchesStatus = selectedStatus.length === 0 || stock.status === selectedStatus;
                return matchesKeyword && matchesBranch && matchesWarehouse && matchesStatus;
            }

            const movement = row as (typeof movementHistoryRows)[number];
            if (activeCategory === 'contract-port') {
                const contractPort = row as (typeof contractPortRows)[number];
                const matchesKeyword =
                    keyword.length === 0
                    || contractPort.key.toLowerCase().includes(keyword)
                    || contractPort.value.toLowerCase().includes(keyword)
                    || contractPort.note.toLowerCase().includes(keyword);
                return matchesKeyword;
            }
            const matchesKeyword =
                keyword.length === 0
                || movement.code.toLowerCase().includes(keyword)
                || movement.item.toLowerCase().includes(keyword)
                || movement.source.toLowerCase().includes(keyword)
                || movement.status.toLowerCase().includes(keyword)
                || movement.customerName.toLowerCase().includes(keyword)
                || movement.contractNo.toLowerCase().includes(keyword);

            if (!matchesKeyword) return false;

            if (selectedBranch && movement.branchName !== selectedBranch) return false;
            if (selectedWarehouse && movement.warehouseName !== selectedWarehouse) return false;
            if (selectedCustomer && movement.customerName !== selectedCustomer) return false;
            if (selectedStatus && movement.status !== selectedStatus) return false;

            if (!movementDateFrom && !movementDateTo) return true;

            const movementDate = new Date(movement.createdAt);
            if (Number.isNaN(movementDate.getTime())) return false;

            if (movementDateFrom) {
                const from = new Date(`${movementDateFrom}T00:00:00`);
                if (movementDate < from) return false;
            }

            if (movementDateTo) {
                const to = new Date(`${movementDateTo}T23:59:59`);
                if (movementDate > to) return false;
            }

            return true;
        });
    }, [
        activeCategory,
        activeRows,
        movementDateFrom,
        movementDateTo,
        searchTerm,
        selectedBranch,
        selectedWarehouse,
        selectedCustomer,
        selectedStatus,
    ]);

    const {
        currentPage,
        totalPages: pageCount,
        pagedItems: pagedRows,
        setCurrentPage,
        goNext,
        goPrev,
        pageNumbers
    } = usePagination({
        items: filteredRows,
        pageSize: PAGE_SIZE,
        resetDeps: [activeCategory, movementDateFrom, movementDateTo, searchTerm, selectedBranch, selectedWarehouse, selectedCustomer, selectedStatus]
    });

    const safePage = currentPage;

    const changeCategory = (category: ReportCategoryKey) => {
        setActiveCategory(category);
    };

    const searchPlaceholder =
        activeCategory === 'pending-gifts'
            ? 'ค้นหา ref / รหัส / ลูกค้า / สถานะ'
            : activeCategory === 'non-moving-stock'
                ? 'ค้นหา รหัสสินค้า / ชื่อสินค้า / สถานะ'
                : activeCategory === 'contract-port'
                    ? 'ค้นหา สัญญา / พอร์ต / endpoint'
                    : 'ค้นหา รหัส / รายการ / แหล่งที่มา / สถานะ';

    const movementCount = reportsOverview?.summary.movement_count ?? movementHistoryRows.length;
    const pendingCount = reportsOverview?.summary.pending_out_of_stock_count ?? pendingGiftRows.length;

    const exportCurrentReport = () => {
        if (filteredRows.length === 0) return;

        let header: string[] = [];
        let body: string[][] = [];
        let reportName = '';

        if (activeCategory === 'pending-gifts') {
            reportName = 'pending-gifts';
            header = ['Ref', 'Code', 'ContractNo', 'Customer', 'Branch', 'Warehouse', 'Qty', 'Due', 'Status', 'AlertReason', 'ExpectedStockDate'];
            body = filteredRows.map((row: any) => {
                const item = row as (typeof pendingGiftRows)[number];
                return [
                    item.ref,
                    item.code,
                    item.contractNo,
                    item.customer,
                    item.branchName,
                    item.warehouseName,
                    String(item.qty),
                    item.due,
                    item.status,
                    item.alertReason ?? '',
                    item.expectedStockDate ?? '',
                ];
            });
        }

        if (activeCategory === 'non-moving-stock') {
            reportName = 'non-moving-stock';
            header = ['Code', 'ItemName', 'Quantity', 'DaysWithoutMotion', 'Status'];
            body = filteredRows.map((row: any) => {
                const item = row as (typeof nonMovingRows)[number];
                return [
                    item.code,
                    item.name,
                    String(item.qty),
                    String(item.days),
                    item.status,
                ];
            });
        }

        if (activeCategory === 'movement-history') {
            reportName = 'movement-history';
            header = ['Order', 'Code', 'ItemName', 'ContractNo', 'Customer', 'Branch', 'Warehouse', 'Qty', 'Status', 'Source', 'CreatedAt'];
            body = filteredRows.map((row: any) => {
                const item = row as (typeof movementHistoryRows)[number];
                return [
                    String(item.order),
                    item.code,
                    item.item,
                    item.contractNo,
                    item.customerName,
                    item.branchName,
                    item.warehouseName,
                    String(item.qty),
                    item.status,
                    item.source,
                    item.createdAt,
                ];
            });
        }

        if (activeCategory === 'contract-port') {
            reportName = 'contract-port';
            header = ['Key', 'Value', 'Note'];
            body = filteredRows.map((row: any) => {
                const item = row as (typeof contractPortRows)[number];
                return [item.key, item.value, item.note];
            });
        }

        const csv = [header, ...body]
            .map((line) => line.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(','))
            .join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${reportName}-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                    <BodyText className="text-xs uppercase tracking-wide text-primary-700">รายการเคลื่อนไหวล่าสุด</BodyText>
                    <BodyText className="text-3xl font-medium text-zinc-900 mt-2">{movementCount}</BodyText>
                    <BodyText className="text-xs text-zinc-600 mt-2 flex items-center gap-1">
                        <TbTrendingUp size={14} /> รวมข้อมูลการจ่าย/ขายของแถมที่บันทึกในระบบ
                    </BodyText>
                </div>
                <div className="rounded-2xl border border-primary-200 bg-primary-50 p-5 text-zinc-900">
                    <BodyText className="text-xs uppercase tracking-wide text-primary-700">รายการค้างที่เสี่ยงสต็อกไม่พอ</BodyText>
                    <BodyText className="text-3xl font-medium mt-2">{pendingCount}</BodyText>
                    <BodyText className="text-xs text-zinc-600 mt-2 flex items-center gap-1">
                        <TbPackages size={14} /> ใช้ติดตามกรณีค้างของแถมและของไม่พอจ่าย
                    </BodyText>
                </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                <SectionTitle as="h4" className="text-base font-semibold text-zinc-900">หมวดรายงาน</SectionTitle>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                    {(Object.keys(categoryLabels) as ReportCategoryKey[]).map((category) => {
                        const isActive = activeCategory === category;
                        return (
                            <button
                                key={category}
                                type="button"
                                onClick={() => changeCategory(category)}
                                className={`rounded-xl border text-sm px-4 py-3 flex items-center justify-between ${isActive
                                    ? 'border-primary-300 bg-primary-50 text-primary-700'
                                    : 'border-zinc-200 text-zinc-700 hover:border-primary-300 hover:text-zinc-900'
                                    }`}
                            >
                                {categoryLabels[category]}
                                <TbArrowRight size={16} className="text-primary-500" />
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h5 className="text-sm font-semibold text-zinc-900">{categoryLabels[activeCategory]}</h5>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-500">
                            ทั้งหมด {filteredRows.length} รายการ • หน้า {safePage}/{pageCount}
                        </span>
                        <button
                            type="button"
                            onClick={exportCurrentReport}
                            disabled={filteredRows.length === 0}
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs text-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <TbDownload size={13} /> Export CSV
                        </button>
                    </div>
                </div>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3">
                    <div className="xl:col-span-2 relative">
                        <TbSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder={searchPlaceholder}
                            className="w-full rounded-xl border border-zinc-300 pl-9 pr-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <select
                            value={selectedBranch}
                            onChange={(e) => setSelectedBranch(e.target.value)}
                            disabled={activeCategory === 'contract-port'}
                            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs disabled:opacity-40"
                        >
                            <option value="">ทุกสาขา</option>
                            {branchOptions.map((branch) => (
                                <option key={branch} value={branch}>{branch}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <select
                            value={selectedWarehouse}
                            onChange={(e) => setSelectedWarehouse(e.target.value)}
                            disabled={activeCategory === 'contract-port'}
                            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs disabled:opacity-40"
                        >
                            <option value="">ทุกคลัง</option>
                            {warehouseOptions.map((warehouse) => (
                                <option key={warehouse} value={warehouse}>{warehouse}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <select
                            value={selectedCustomer}
                            onChange={(e) => setSelectedCustomer(e.target.value)}
                            disabled={activeCategory === 'contract-port' || customerOptions.length === 0}
                            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs disabled:opacity-40"
                        >
                            <option value="">ทุกลูกค้า</option>
                            {customerOptions.map((customer) => (
                                <option key={customer} value={customer}>{customer}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            disabled={activeCategory === 'contract-port'}
                            className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs disabled:opacity-40"
                        >
                            <option value="">ทุกสถานะ</option>
                            {statusOptions.map((status) => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>
                    </div>
                    <div className="xl:col-span-6 flex flex-wrap items-center gap-2">
                        <span className="text-xs text-zinc-500 inline-flex items-center gap-1">
                            <TbFilter size={13} /> ช่วงวันที่
                        </span>
                        <input
                            type="date"
                            value={movementDateFrom}
                            onChange={(e) => setMovementDateFrom(e.target.value)}
                            disabled={activeCategory !== 'movement-history'}
                            className="rounded-xl border border-zinc-300 px-2 py-2 text-xs disabled:opacity-40"
                        />
                        <input
                            type="date"
                            value={movementDateTo}
                            onChange={(e) => setMovementDateTo(e.target.value)}
                            disabled={activeCategory !== 'movement-history'}
                            className="rounded-xl border border-zinc-300 px-2 py-2 text-xs disabled:opacity-40"
                        />
                        <button
                            type="button"
                            onClick={() => {
                                setSearchTerm('');
                                setMovementDateFrom('');
                                setMovementDateTo('');
                                setSelectedBranch('');
                                setSelectedWarehouse('');
                                setSelectedCustomer('');
                                setSelectedStatus('');
                            }}
                            className="rounded-xl border border-zinc-300 px-2.5 py-2 text-xs text-zinc-700"
                        >
                            ล้างตัวกรอง
                        </button>
                    </div>
                </div>

                {filteredRows.length === 0 && (
                    <div className="mt-4 rounded-xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-500">
                        ยังไม่มีข้อมูลในหมวดนี้
                    </div>
                )}

                {filteredRows.length > 0 && activeCategory === 'pending-gifts' && (
                    <div className="mt-4 grid gap-2">
                        {pagedRows.map((row: any) => {
                            const pending = row as (typeof pendingGiftRows)[number];
                            return (
                                <div key={pending.id} className="rounded-xl border border-zinc-200 px-3 py-2 text-sm">
                                    <BodyText className="font-medium text-zinc-900">
                                        {pending.ref} • {pending.customer}
                                    </BodyText>
                                    <BodyText className="text-xs text-zinc-600 mt-1">
                                        {pending.code} • {pending.qty} ชิ้น • {pending.branchName}/{pending.warehouseName} • กำหนดส่ง: {pending.due}
                                    </BodyText>
                                    <BodyText className="text-[11px] text-zinc-500 mt-1">สัญญาอ้างอิง: {pending.contractNo || '-'}</BodyText>
                                    {(pending.alertReason || pending.expectedStockDate) && (
                                        <BodyText className="text-xs text-red-600 mt-1">
                                            แจ้งเตือน: {pending.alertReason || 'ไม่ระบุเหตุผล'}
                                            {pending.expectedStockDate ? ` • คาดว่าของเข้า ${pending.expectedStockDate}` : ''}
                                        </BodyText>
                                    )}
                                    <span className="mt-2 inline-flex rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-700">
                                        {pending.status}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}

                {filteredRows.length > 0 && activeCategory === 'non-moving-stock' && (
                    <div className="mt-4 overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="text-left text-zinc-500 border-b border-zinc-200">
                                    <th className="py-2 pr-4">รหัสสินค้า</th>
                                    <th className="py-2 pr-4">ชื่อสินค้า</th>
                                    <th className="py-2 pr-4">คงเหลือ</th>
                                    <th className="py-2 pr-4">ไม่เคลื่อนไหว</th>
                                    <th className="py-2">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pagedRows.map((row) => {
                                    const stock = row as (typeof nonMovingRows)[number];
                                    return (
                                        <tr key={stock.code} className="border-b border-zinc-100">
                                            <td className="py-3 pr-4 font-mono text-zinc-800">{stock.code}</td>
                                            <td className="py-3 pr-4 text-zinc-900">{stock.name}</td>
                                            <td className="py-3 pr-4 text-zinc-700">{stock.qty}</td>
                                            <td className="py-3 pr-4 text-zinc-700">{stock.days} วัน</td>
                                            <td className="py-3">
                                                <span className="inline-flex items-center rounded-full bg-primary-100 text-primary-700 px-2.5 py-1 text-xs">
                                                    <TbPackage size={13} className="mr-1" /> {stock.status}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {filteredRows.length > 0 && activeCategory === 'movement-history' && (
                    <div className="mt-4 divide-y divide-zinc-200">
                        {pagedRows.map((row: any) => {
                            const movement = row as (typeof movementHistoryRows)[number];
                            const formattedDate = new Date(movement.createdAt).toLocaleString('th-TH', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                            });
                            return (
                                <div key={movement.id} className="py-3 flex items-center justify-between gap-3">
                                    <div>
                                        <BodyText className="text-sm font-medium text-zinc-900">
                                            {movement.order}. {movement.item}
                                        </BodyText>
                                        <BodyText className="text-xs text-zinc-600 mt-1">
                                            {movement.code} • {movement.qty} ชิ้น • {movement.source}
                                        </BodyText>
                                        <BodyText className="text-[11px] text-zinc-500 mt-1">
                                            สัญญา: {movement.contractNo || '-'} • ลูกค้า: {movement.customerName || 'ไม่ระบุลูกค้า'}
                                        </BodyText>
                                    </div>
                                    <div className="text-right">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs ${movement.status === 'จ่ายแล้ว'
                                                ? 'bg-primary-100 text-primary-700'
                                                : 'bg-zinc-100 text-zinc-700'
                                                }`}
                                        >
                                            {movement.status}
                                        </span>
                                        <BodyText className="text-[11px] text-zinc-500 mt-1 flex items-center justify-end gap-1">
                                            <TbClock size={12} /> {formattedDate}
                                        </BodyText>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {filteredRows.length > 0 && activeCategory === 'contract-port' && (
                    <div className="mt-4 grid gap-2">
                        {pagedRows.map((row: any, index: number) => {
                            const item = row as (typeof contractPortRows)[number];
                            return (
                                <div key={`${item.key}-${index}`} className="rounded-xl border border-zinc-200 p-3">
                                    <BodyText className="text-sm font-medium text-zinc-900">{item.key}</BodyText>
                                    <BodyText className="text-xs text-zinc-700 mt-1">{item.value}</BodyText>
                                    <BodyText className="text-[11px] text-zinc-500 mt-1">{item.note}</BodyText>
                                </div>
                            );
                        })}
                    </div>
                )}

                {filteredRows.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                        <button
                            type="button"
                            onClick={goPrev}
                            disabled={safePage === 1}
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs text-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <TbArrowLeft size={14} /> ก่อนหน้า
                        </button>
                        <button
                            type="button"
                            onClick={goNext}
                            disabled={safePage === pageCount}
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs text-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            ถัดไป <TbArrowRight size={14} />
                        </button>
                        <button
                            type="button"
                            onClick={() => setCurrentPage(1)}
                            className="inline-flex items-center gap-1 rounded-lg border border-primary-300 px-3 py-1.5 text-xs text-primary-700"
                        >
                            <TbRotate size={14} /> กลับหน้าแรก
                        </button>
                        {pageNumbers.map((page: number) => (
                            <button
                                key={page}
                                type="button"
                                onClick={() => setCurrentPage(page)}
                                className={`inline-flex items-center justify-center min-w-8 h-8 rounded-lg border text-xs ${page === safePage
                                    ? 'border-zinc-900 bg-zinc-900 text-white'
                                    : 'border-zinc-300 text-zinc-700'
                                    }`}
                            >
                                {page}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReportsSection;