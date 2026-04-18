import { useEffect, useMemo, useState } from 'react';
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
import type { PendingGiftRecord, SaleRecord } from '../types';
import type { PremiumReportsOverview } from '../../services/premiumsApi';

type ReportCategoryKey = 'pending-gifts' | 'non-moving-stock' | 'movement-history';

interface ReportsSectionProps {
    pendingRecords: PendingGiftRecord[];
    recentSales: SaleRecord[];
    reportsOverview?: PremiumReportsOverview | null;
}

const PAGE_SIZE = 5;

const fallbackNonMovingRows = [
    { code: 'SP-00143', name: 'ไฟท้าย LED', qty: 18, days: 74, status: 'ควรเร่งระบาย' },
    { code: 'SP-00301', name: 'ชิลด์หน้ารถ', qty: 9, days: 93, status: 'เสี่ยงค้างนาน' },
    { code: 'GF-00047', name: 'ชุดทำความสะอาดรถ', qty: 26, days: 68, status: 'ควรเร่งระบาย' },
    { code: 'SP-00911', name: 'มือเบรกอลูมิเนียม', qty: 6, days: 84, status: 'เสี่ยงค้างนาน' },
    { code: 'GF-00199', name: 'ผ้าคลุมรถ', qty: 12, days: 62, status: 'ควรเร่งระบาย' },
    { code: 'SP-00522', name: 'กรองอากาศ', qty: 14, days: 70, status: 'ควรเร่งระบาย' },
    { code: 'SP-00777', name: 'ไฟเลี้ยวหน้า', qty: 11, days: 76, status: 'เสี่ยงค้างนาน' },
];

const categoryLabels: Record<ReportCategoryKey, string> = {
    'pending-gifts': '1. ของแถมค้าง',
    'non-moving-stock': '2. สินค้าคงค้างไม่เคลื่อนไหว',
    'movement-history': '3. ประวัติการเคลื่อนไหว',
};

const ReportsSection = ({ pendingRecords, recentSales, reportsOverview }: ReportsSectionProps) => {
    const [activeCategory, setActiveCategory] = useState<ReportCategoryKey>('pending-gifts');
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [movementDateFrom, setMovementDateFrom] = useState<string>('');
    const [movementDateTo, setMovementDateTo] = useState<string>('');

    const pendingGiftRows = useMemo(
        () => {
            const localRows = pendingRecords
                .filter((item) => item.status !== 'ส่งมอบแล้ว')
                .map((item) => ({
                    id: item.id,
                    ref: item.ref,
                    code: item.code,
                    customer: item.customer || 'ไม่ระบุลูกค้า',
                    qty: item.qty,
                    due: item.due,
                    status: item.status,
                    alertReason: item.alertReason,
                    expectedStockDate: item.expectedStockDate,
                }));

            const apiRows = (reportsOverview?.pending_out_of_stock ?? []).map((item) => ({
                id: `api-pending-${item.stock_id}`,
                ref: `STK-${String(item.stock_id).padStart(5, '0')}`,
                code: item.item_code || '-',
                customer: `${item.branch_name || '-'} / ${item.warehouse_name || '-'}`,
                qty: item.stock_gap > 0 ? item.stock_gap : item.sold_last_30d,
                due: 'ติดตามสต็อก',
                status: item.status,
                alertReason: item.current_stock <= 0
                    ? 'มีค้างของแถม แต่ไม่มีในสต็อก'
                    : 'ยอดขายล่าสุดสูงกว่าสต็อกคงเหลือ',
                expectedStockDate: undefined,
            }));

            return [...apiRows, ...localRows];
        },
        [pendingRecords, reportsOverview?.pending_out_of_stock]
    );

    const movementHistoryRows = useMemo(
        () => {
            const apiRows = (reportsOverview?.movement_history ?? []).map((item, index) => ({
                id: `api-move-${item.sale_id}`,
                code: item.item_code || `STK-${item.stock_id}`,
                item: item.item_name,
                qty: item.sell_amount,
                status: 'จ่ายแล้ว',
                source: `${item.branch_name || '-'} / ${item.warehouse_name || '-'}`,
                createdAt: item.sell_date_time,
                order: index + 1,
            }));

            if (apiRows.length > 0) {
                return apiRows;
            }

            return recentSales.map((item, index) => ({
                id: item.id,
                code: item.code,
                item: item.item,
                qty: item.qty,
                status: item.status,
                source: item.source,
                createdAt: item.createdAt,
                order: index + 1,
            }));
        },
        [recentSales, reportsOverview?.movement_history]
    );

    const nonMovingRows = useMemo(
        () => {
            const apiRows = (reportsOverview?.non_moving ?? []).map((item) => ({
                code: item.item_code || `STK-${item.stock_id}`,
                name: item.item_name,
                qty: item.quantity,
                days: item.days_without_motion,
                status: item.status,
            }));
            return apiRows.length > 0 ? apiRows : fallbackNonMovingRows;
        },
        [reportsOverview?.non_moving]
    );

    const activeRows = useMemo(() => {
        if (activeCategory === 'pending-gifts') return pendingGiftRows;
        if (activeCategory === 'non-moving-stock') return nonMovingRows;
        return movementHistoryRows;
    }, [activeCategory, movementHistoryRows, pendingGiftRows]);

    const filteredRows = useMemo(() => {
        const keyword = searchTerm.trim().toLowerCase();

        return activeRows.filter((row) => {
            if (activeCategory === 'pending-gifts') {
                const pending = row as (typeof pendingGiftRows)[number];
                const matchesKeyword =
                    keyword.length === 0
                    || pending.ref.toLowerCase().includes(keyword)
                    || pending.code.toLowerCase().includes(keyword)
                    || pending.customer.toLowerCase().includes(keyword)
                    || pending.status.toLowerCase().includes(keyword);
                return matchesKeyword;
            }

            if (activeCategory === 'non-moving-stock') {
                const stock = row as (typeof nonMovingRows)[number];
                const matchesKeyword =
                    keyword.length === 0
                    || stock.code.toLowerCase().includes(keyword)
                    || stock.name.toLowerCase().includes(keyword)
                    || stock.status.toLowerCase().includes(keyword);
                return matchesKeyword;
            }

            const movement = row as (typeof movementHistoryRows)[number];
            const matchesKeyword =
                keyword.length === 0
                || movement.code.toLowerCase().includes(keyword)
                || movement.item.toLowerCase().includes(keyword)
                || movement.source.toLowerCase().includes(keyword)
                || movement.status.toLowerCase().includes(keyword);

            if (!matchesKeyword) return false;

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
    }, [activeCategory, activeRows, movementDateFrom, movementDateTo, movementHistoryRows, pendingGiftRows, searchTerm]);

    const pageCount = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
    const safePage = Math.min(currentPage, pageCount);
    const start = (safePage - 1) * PAGE_SIZE;
    const pagedRows = filteredRows.slice(start, start + PAGE_SIZE);

    useEffect(() => {
        setCurrentPage(1);
    }, [activeCategory, searchTerm, movementDateFrom, movementDateTo]);

    const changeCategory = (category: ReportCategoryKey) => {
        setActiveCategory(category);
    };

    const goPrev = () => setCurrentPage((prev) => Math.max(1, prev - 1));
    const goNext = () => setCurrentPage((prev) => Math.min(pageCount, prev + 1));
    const pageNumbers = Array.from({ length: pageCount }, (_, idx) => idx + 1);
    const searchPlaceholder =
        activeCategory === 'pending-gifts'
            ? 'ค้นหา ref / รหัส / ลูกค้า / สถานะ'
            : activeCategory === 'non-moving-stock'
                ? 'ค้นหา รหัสสินค้า / ชื่อสินค้า / สถานะ'
                : 'ค้นหา รหัส / รายการ / แหล่งที่มา / สถานะ';

    const summary = reportsOverview?.summary;

    const exportCurrentReport = () => {
        if (filteredRows.length === 0) return;

        let header: string[] = [];
        let body: string[][] = [];
        let reportName = '';

        if (activeCategory === 'pending-gifts') {
            reportName = 'pending-gifts';
            header = ['Ref', 'Code', 'Customer', 'Qty', 'Due', 'Status', 'AlertReason', 'ExpectedStockDate'];
            body = filteredRows.map((row) => {
                const item = row as (typeof pendingGiftRows)[number];
                return [
                    item.ref,
                    item.code,
                    item.customer,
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
            body = filteredRows.map((row) => {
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
            header = ['Order', 'Code', 'ItemName', 'Qty', 'Status', 'Source', 'CreatedAt'];
            body = filteredRows.map((row) => {
                const item = row as (typeof movementHistoryRows)[number];
                return [
                    String(item.order),
                    item.code,
                    item.item,
                    String(item.qty),
                    item.status,
                    item.source,
                    item.createdAt,
                ];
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
                <div className="rounded-2xl border border-orange-300 bg-gradient-to-br from-orange-50 to-white p-5">
                    <p className="text-xs uppercase tracking-wide text-orange-700">รายการเคลื่อนไหวล่าสุด</p>
                    <p className="text-3xl font-bold text-zinc-900 mt-2">{summary?.movement_count ?? movementHistoryRows.length}</p>
                    <p className="text-xs text-zinc-600 mt-2 flex items-center gap-1">
                        <TbTrendingUp size={14} /> รวมข้อมูลการจ่าย/ขายของแถมที่บันทึกในระบบ
                    </p>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-black p-5 text-white">
                    <p className="text-xs uppercase tracking-wide text-orange-300">รายการค้างที่เสี่ยงสต็อกไม่พอ</p>
                    <p className="text-3xl font-bold mt-2">{summary?.pending_out_of_stock_count ?? pendingGiftRows.length}</p>
                    <p className="text-xs text-zinc-300 mt-2 flex items-center gap-1">
                        <TbPackages size={14} /> ใช้ติดตามกรณีค้างของแถมและของไม่พอจ่าย
                    </p>
                </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                <h4 className="text-base font-semibold text-zinc-900">หมวดรายงาน</h4>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                    {(Object.keys(categoryLabels) as ReportCategoryKey[]).map((category) => {
                        const isActive = activeCategory === category;
                        return (
                            <button
                                key={category}
                                type="button"
                                onClick={() => changeCategory(category)}
                                className={`rounded-xl border text-sm px-4 py-3 flex items-center justify-between ${isActive
                                    ? 'border-orange-400 bg-orange-50 text-zinc-900'
                                    : 'border-zinc-200 text-zinc-700 hover:border-orange-300 hover:text-zinc-900'
                                    }`}
                            >
                                {categoryLabels[category]}
                                <TbArrowRight size={16} className="text-orange-500" />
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

                <div className="mt-4 grid grid-cols-1 lg:grid-cols-5 gap-3">
                    <div className="lg:col-span-3 relative">
                        <TbSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder={searchPlaceholder}
                            className="w-full rounded-xl border border-zinc-300 pl-9 pr-3 py-2 text-sm"
                        />
                    </div>
                    <div className="lg:col-span-2 flex flex-wrap items-center gap-2">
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
                    </div>
                </div>

                {filteredRows.length === 0 && (
                    <div className="mt-4 rounded-xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-500">
                        ยังไม่มีข้อมูลในหมวดนี้
                    </div>
                )}

                {filteredRows.length > 0 && activeCategory === 'pending-gifts' && (
                    <div className="mt-4 grid gap-2">
                        {pagedRows.map((row) => {
                            const pending = row as (typeof pendingGiftRows)[number];
                            return (
                                <div key={pending.id} className="rounded-xl border border-zinc-200 px-3 py-2 text-sm">
                                    <p className="font-medium text-zinc-900">
                                        {pending.ref} • {pending.customer}
                                    </p>
                                    <p className="text-xs text-zinc-600 mt-1">
                                        {pending.code} • {pending.qty} ชิ้น • กำหนดส่ง: {pending.due}
                                    </p>
                                    {(pending.alertReason || pending.expectedStockDate) && (
                                        <p className="text-xs text-red-600 mt-1">
                                            แจ้งเตือน: {pending.alertReason || 'ไม่ระบุเหตุผล'}
                                            {pending.expectedStockDate ? ` • คาดว่าของเข้า ${pending.expectedStockDate}` : ''}
                                        </p>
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
                                                <span className="inline-flex items-center rounded-full bg-orange-100 text-orange-700 px-2.5 py-1 text-xs">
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
                        {pagedRows.map((row) => {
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
                                        <p className="text-sm font-medium text-zinc-900">
                                            {movement.order}. {movement.item}
                                        </p>
                                        <p className="text-xs text-zinc-600 mt-1">
                                            {movement.code} • {movement.qty} ชิ้น • {movement.source}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs ${movement.status === 'จ่ายแล้ว'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : 'bg-zinc-100 text-zinc-700'
                                                }`}
                                        >
                                            {movement.status}
                                        </span>
                                        <p className="text-[11px] text-zinc-500 mt-1 flex items-center justify-end gap-1">
                                            <TbClock size={12} /> {formattedDate}
                                        </p>
                                    </div>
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
                            className="inline-flex items-center gap-1 rounded-lg border border-orange-300 px-3 py-1.5 text-xs text-orange-700"
                        >
                            <TbRotate size={14} /> กลับหน้าแรก
                        </button>
                        {pageNumbers.map((page) => (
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
