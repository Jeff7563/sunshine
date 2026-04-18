import { useCallback, useEffect, useMemo, useState } from 'react';
import { TbChecklist, TbLoader2 } from 'react-icons/tb';
import { stockMenus } from './constants';
import PendingAllocationSection from './sections/PendingAllocationSection';
import SellGiftsSection from './sections/SellGiftsSection';
import ReportsSection from './sections/ReportsSection';
import NonMovingSection from './sections/NonMovingSection';
import {
    premiumsAPI,
    type PremiumRecord,
    type PremiumReportsOverview,
} from '../services/premiumsApi';
import type { GiftProduct, PendingGiftRecord, SaleRecord, StockMenuKey } from './types';

/** map backend record → local GiftProduct */
const toGiftProduct = (r: PremiumRecord): GiftProduct => ({
    id: r.premium_id,
    code: `PM-${String(r.premium_id).padStart(5, '0')}`,
    name: r.premium_name,
    premiumStock: 0,
    normalStock: 0,
    price: r.price,
});

const GiftPartsStockPage = () => {
    const [activeMenu, setActiveMenu] = useState<StockMenuKey>('sell-gifts');
    const [products, setProducts] = useState<GiftProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState<string | null>(null);
    const [recentSales, setRecentSales] = useState<SaleRecord[]>([]);
    const [pendingRecords, setPendingRecords] = useState<PendingGiftRecord[]>([]);
    const [reportsOverview, setReportsOverview] = useState<PremiumReportsOverview | null>(null);
    const openPendingCount = pendingRecords.filter((item) => item.status !== 'ส่งมอบแล้ว').length;

    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            setApiError(null);
            const data = await premiumsAPI.getAll();
            setProducts(data.map(toGiftProduct));
        } catch (err: any) {
            setApiError(err.message ?? 'โหลดข้อมูลไม่สำเร็จ');
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchReportsOverview = useCallback(async () => {
        try {
            const overview = await premiumsAPI.getReportsOverview();
            setReportsOverview(overview);
        } catch {
            // Keep local UI flow usable even when reports endpoint is temporarily unavailable.
            setReportsOverview(null);
        }
    }, []);

    useEffect(() => {
        fetchProducts();
        fetchReportsOverview();
    }, [fetchProducts, fetchReportsOverview]);

    const createRef = (prefix: string) => `${prefix}-${Date.now().toString().slice(-6)}`;
    const nowIso = () => new Date().toISOString();

    const handleSubmitSale = ({ productId, qty }: { productId: number; qty: number; customer: string }) => {
        let outcome: { ok: boolean; message: string } = { ok: false, message: 'ไม่พบสินค้า' };
        let createdSale: SaleRecord | null = null;

        setProducts((prev) => {
            const target = prev.find((item) => item.id === productId);
            if (!target) {
                outcome = { ok: false, message: 'ไม่พบสินค้าในระบบ' };
                return prev;
            }

            const total = target.premiumStock + target.normalStock;
            if (total < qty) {
                outcome = { ok: false, message: 'สต๊อกไม่พอ ระบบห้ามขาย กรุณาบันทึกเป็นของแถมค้าง' };
                return prev;
            }

            const usePremium = Math.min(target.premiumStock, qty);
            const useNormal = qty - usePremium;

            createdSale = {
                id: createRef('SL'),
                code: target.code,
                item: target.name,
                qty,
                status: 'จ่ายแล้ว',
                source: useNormal > 0 ? 'ของแถม + สต๊อกปกติ' : 'ของแถม',
                createdAt: nowIso(),
            };
            outcome = { ok: true, message: `บันทึกขายสำเร็จ และตัดสต๊อกแล้ว (ของแถม ${usePremium} / สต๊อกปกติ ${useNormal})` };

            return prev.map((item) => {
                if (item.id !== productId) return item;
                return {
                    ...item,
                    premiumStock: item.premiumStock - usePremium,
                    normalStock: item.normalStock - useNormal,
                };
            });
        });

        if (createdSale) {
            setRecentSales((prev) => [createdSale as SaleRecord, ...prev].slice(0, 8));
            void fetchReportsOverview();
        }

        return outcome;
    };

    const handleCreatePending = ({ productId, qty, customer }: { productId: number; qty: number; customer: string }) => {
        const target = products.find((item) => item.id === productId);
        if (!target) {
            return { ok: false, message: 'ไม่พบสินค้าในระบบ' };
        }

        const pendingSaleId = createRef('SL');

        const pending: PendingGiftRecord = {
            id: createRef('PN'),
            productId,
            pendingSaleId,
            ref: createRef('SO'),
            code: target.code,
            customer,
            item: target.name,
            qty,
            priority: 'สูง',
            status: 'รอของเข้า',
            due: 'วันนี้ 17:00',
        };

        const pendingSaleRecord: SaleRecord = {
            id: pendingSaleId,
            code: target.code,
            item: target.name,
            qty,
            status: 'รอจ่าย',
            source: 'ของแถมค้าง',
            createdAt: nowIso(),
        };

        setPendingRecords((prev) => [pending, ...prev]);
        setRecentSales((prev) => [pendingSaleRecord, ...prev].slice(0, 8));
        setActiveMenu('pending-allocation');
        void fetchReportsOverview();

        return { ok: true, message: 'บันทึกของแถมค้างแล้ว และย้ายไปหน้าสร้างรายการรอดำเนินการ' };
    };

    const handleMarkPendingAvailable = (pendingId: string) => {
        const pending = pendingRecords.find((item) => item.id === pendingId);
        if (!pending) {
            return { ok: false, message: 'ไม่พบรายการค้างในระบบ' };
        }

        const target = products.find((item) => item.id === pending.productId);
        if (!target) {
            return { ok: false, message: 'ไม่พบสินค้าในระบบ' };
        }

        const total = target.premiumStock + target.normalStock;
        if (total < pending.qty) {
            setPendingRecords((prev) =>
                prev.map((item) =>
                    item.id === pendingId ? { ...item, status: 'รอของเข้า' } : item
                )
            );
            return { ok: false, message: 'สต๊อกยังไม่พอ รายการค้างยังรอของเข้าอยู่' };
        }

        const usePremium = Math.min(target.premiumStock, pending.qty);
        const useNormal = pending.qty - usePremium;

        setProducts((prev) =>
            prev.map((item) => {
                if (item.id !== pending.productId) return item;
                return {
                    ...item,
                    premiumStock: item.premiumStock - usePremium,
                    normalStock: item.normalStock - useNormal,
                };
            })
        );

        setPendingRecords((prev) =>
            prev.map((item) =>
                item.id === pendingId
                    ? { ...item, status: 'ส่งมอบแล้ว' }
                    : item
            )
        );

        setRecentSales((prev) =>
            prev.map((row) =>
                row.id === pending.pendingSaleId
                    ? { ...row, status: 'จ่ายแล้ว', source: 'ของแถมค้าง/ส่งมอบ' }
                    : row
            )
        );

        void fetchReportsOverview();

        return {
            ok: true,
            message: `ตัดสต๊อกสำเร็จ (ของแถม ${usePremium} / สต๊อกปกติ ${useNormal}) ปิดรายการค้างและส่งมอบแล้ว`,
        };
    };

    const handleCheckPendingStock = (pendingId: string) => {
        const pending = pendingRecords.find((item) => item.id === pendingId);
        if (!pending) {
            return { ok: false, message: 'ไม่พบรายการค้างในระบบ' };
        }

        if (pending.status === 'ส่งมอบแล้ว') {
            return { ok: false, message: 'รายการนี้ส่งมอบแล้ว' };
        }

        const target = products.find((item) => item.id === pending.productId);
        if (!target) {
            return { ok: false, message: 'ไม่พบสินค้าในระบบ' };
        }

        const total = target.premiumStock + target.normalStock;
        const hasEnoughStock = total >= pending.qty;

        setPendingRecords((prev) =>
            prev.map((item) =>
                item.id === pendingId
                    ? { ...item, status: hasEnoughStock ? 'พร้อมตัดสต๊อก' : 'รอของเข้า' }
                    : item
            )
        );

        if (hasEnoughStock) {
            return { ok: true, message: 'มีสต๊อกแล้ว สามารถตัดสต๊อก ปิดรายการค้าง และส่งมอบได้' };
        }

        return { ok: false, message: 'ยังไม่มีสต๊อกพอ รายการค้างยังอยู่ในสถานะรอของเข้า' };
    };

    const handleMarkPendingWaiting = (
        pendingId: string,
        payload?: { reason?: string; expectedStockDate?: string }
    ) => {
        const pending = pendingRecords.find((item) => item.id === pendingId);
        if (!pending) {
            return { ok: false, message: 'ไม่พบรายการค้างในระบบ' };
        }

        if (pending.status === 'ส่งมอบแล้ว') {
            return { ok: false, message: 'รายการนี้ปิดแล้ว' };
        }

        setPendingRecords((prev) =>
            prev.map((item) =>
                item.id === pendingId
                    ? {
                        ...item,
                        status: 'รอของเข้า',
                        alertReason: payload?.reason ?? item.alertReason,
                        expectedStockDate: payload?.expectedStockDate ?? item.expectedStockDate,
                        alertAt: payload?.reason ? nowIso() : item.alertAt,
                    }
                    : item
            )
        );

        if (payload?.reason) {
            const etaText = payload.expectedStockDate ? ` (คาดว่าของเข้า ${payload.expectedStockDate})` : '';
            return { ok: true, message: `บันทึกแจ้งเตือนแล้ว: ${payload.reason}${etaText}` };
        }

        return { ok: true, message: 'บันทึกแล้ว: ค้างในระบบและรอของเข้า' };
    };

    const currentMenu = useMemo(
        () => stockMenus.find((menu) => menu.key === activeMenu) ?? stockMenus[0]!,
        [activeMenu]
    );

    return (
        <div className="space-y-5 text-zinc-900">
            {/* menu tabs */}
            <nav className="sticky top-0 z-20 bg-gray-100/90 backdrop-blur -mx-2 px-2 py-2">
                <div className="grid grid-cols-2 xl:grid-cols-4 gap-2">
                    {stockMenus.map((menu) => {
                        const Icon = menu.icon;
                        const isActive = menu.key === activeMenu;
                        return (
                            <button
                                type="button"
                                key={menu.key}
                                onClick={() => setActiveMenu(menu.key)}
                                className={`text-left rounded-xl px-3 py-2.5 transition-all ${isActive
                                    ? 'bg-zinc-900 text-white shadow'
                                    : 'bg-white border border-zinc-200 hover:border-zinc-300'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Icon size={16} className={isActive ? 'text-orange-400' : 'text-zinc-400'} />
                                    <span className={`text-sm font-medium ${isActive ? 'text-white' : 'text-zinc-700'}`}>
                                        {menu.title}
                                    </span>
                                </div>
                                <div className="mt-1.5 flex flex-wrap gap-1">
                                    {menu.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className={`text-[10px] px-1.5 py-0.5 rounded-full ${isActive
                                                ? 'bg-zinc-800 text-orange-300'
                                                : 'bg-zinc-100 text-zinc-500'
                                                }`}
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </nav>

            {/* content */}
            <section className="rounded-2xl border border-zinc-200 bg-white p-5">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-zinc-100">
                    <TbChecklist className="text-orange-500" size={18} />
                    <h3 className="text-base font-semibold text-zinc-800">{currentMenu.title}</h3>
                    <span className="text-xs text-zinc-400 ml-1">{currentMenu.description}</span>
                </div>

                {loading && (
                    <div className="flex items-center justify-center py-12 text-zinc-400">
                        <TbLoader2 size={24} className="animate-spin mr-2" /> กำลังโหลดข้อมูล...
                    </div>
                )}

                {apiError && !loading && (
                    <div className="rounded-lg bg-red-50 text-red-600 px-4 py-3 text-sm mb-4">
                        {apiError}
                        <button type="button" onClick={fetchProducts} className="ml-2 underline hover:no-underline">ลองใหม่</button>
                    </div>
                )}

                {!loading && !apiError && (
                    <>
                        {activeMenu === 'sell-gifts' && (
                            <SellGiftsSection
                                products={products}
                                recentSales={recentSales}
                                pendingCount={openPendingCount}
                                onSubmitSale={handleSubmitSale}
                                onCreatePending={handleCreatePending}
                            />
                        )}
                        {activeMenu === 'pending-allocation' && (
                            <PendingAllocationSection
                                pendingRecords={pendingRecords}
                                products={products}
                                onCheckStock={handleCheckPendingStock}
                                onMarkAvailable={handleMarkPendingAvailable}
                                onMarkWaiting={handleMarkPendingWaiting}
                                onGoStockCheck={() => setActiveMenu('sell-gifts')}
                            />
                        )}
                        {activeMenu === 'reports' && (
                            <ReportsSection
                                pendingRecords={pendingRecords}
                                recentSales={recentSales}
                                reportsOverview={reportsOverview}
                            />
                        )}
                        {activeMenu === 'non-moving' && (
                            <NonMovingSection
                                pendingRecords={pendingRecords}
                                products={products}
                                onCheckStock={handleCheckPendingStock}
                                onCloseWithStock={handleMarkPendingAvailable}
                                onMarkWaiting={handleMarkPendingWaiting}
                            />
                        )}
                    </>
                )}
            </section>
        </div>
    );
};

export default GiftPartsStockPage;
