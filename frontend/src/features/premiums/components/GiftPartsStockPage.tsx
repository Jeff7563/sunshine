import { useCallback, useEffect, useMemo, useState } from 'react';
import { TbChecklist, TbGift, TbLoader2, TbSearch, TbX } from 'react-icons/tb';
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

const productCodeById = (id: number) => `PM-${String(id).padStart(5, '0')}`;

const findStockHint = (
    overview: PremiumReportsOverview | null,
    productCode: string,
    productName: string,
) => {
    if (!overview) return 0;

    const pendingMatch = overview.pending_out_of_stock.find(
        (row) => row.item_code === productCode || row.item_name === productName,
    );
    if (pendingMatch) return Math.max(0, pendingMatch.current_stock);

    const nonMovingMatch = overview.non_moving.find(
        (row) => row.item_code === productCode || row.item_name === productName,
    );
    if (nonMovingMatch) return Math.max(0, nonMovingMatch.quantity);

    return 0;
};

const toGiftProduct = (record: PremiumRecord, overview: PremiumReportsOverview | null): GiftProduct => {
    const code = productCodeById(record.premium_id);
    const baseStock = findStockHint(overview, code, record.premium_name);
    return {
        id: record.premium_id,
        code,
        name: record.premium_name,
        premiumStock: baseStock,
        normalStock: 0,
        price: record.price,
    };
};

const GiftPartsStockPage = () => {
    const [activeMenu, setActiveMenu] = useState<StockMenuKey>('sell-gifts');
    const [popupMenu, setPopupMenu] = useState<StockMenuKey | null>(null);
    const [products, setProducts] = useState<GiftProduct[]>([]);
    const [recentSales, setRecentSales] = useState<SaleRecord[]>([]);
    const [pendingRecords, setPendingRecords] = useState<PendingGiftRecord[]>([]);
    const [reportsOverview, setReportsOverview] = useState<PremiumReportsOverview | null>(null);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState<string | null>(null);
    const [productSearchTerm, setProductSearchTerm] = useState('');

    const fetchReportsOverview = useCallback(async (): Promise<PremiumReportsOverview | null> => {
        try {
            const overview = await premiumsAPI.getReportsOverview();
            setReportsOverview(overview);
            return overview;
        } catch {
            setReportsOverview(null);
            return null;
        }
    }, []);

    const fetchProducts = useCallback(async (overview: PremiumReportsOverview | null) => {
        const list = await premiumsAPI.getAll();
        setProducts(list.map((row) => toGiftProduct(row, overview)));
    }, []);

    useEffect(() => {
        const run = async () => {
            try {
                setLoading(true);
                setApiError(null);
                const overview = await fetchReportsOverview();
                await fetchProducts(overview);
            } catch (err: any) {
                setApiError(err?.message ?? 'โหลดข้อมูลหน้า Premiums ไม่สำเร็จ');
            } finally {
                setLoading(false);
            }
        };
        void run();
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

    const popupCurrentMenu = useMemo(
        () => stockMenus.find((menu) => menu.key === popupMenu) ?? null,
        [popupMenu]
    );

    const openMenuPopup = (menuKey: StockMenuKey) => {
        setActiveMenu(menuKey);
        setPopupMenu(menuKey);
    };

    const closeMenuPopup = () => setPopupMenu(null);

    useEffect(() => {
        if (!popupMenu) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setPopupMenu(null);
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [popupMenu]);

    const productStatusSummary = useMemo(() => {
        const total = products.length;
        const outOfStock = products.filter((row) => row.premiumStock + row.normalStock <= 0).length;
        const lowStock = products.filter((row) => {
            const stock = row.premiumStock + row.normalStock;
            return stock > 0 && stock <= 5;
        }).length;
        return { total, outOfStock, lowStock };
    }, [products]);

    const filteredProducts = useMemo(() => {
        const keyword = productSearchTerm.trim().toLowerCase();
        if (!keyword) return products;

        return products.filter((item) =>
            item.code.toLowerCase().includes(keyword)
            || item.name.toLowerCase().includes(keyword)
        );
    }, [productSearchTerm, products]);

    return (
        <div className="space-y-6 text-zinc-900">
            <header className="flex items-center gap-2 px-1">
                <TbGift className="text-orange-500" size={22} />
                <h2 className="text-2xl font-bold text-zinc-800">จัดการของแถม</h2>
            </header>

            {loading && (
                <div className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-600 inline-flex items-center gap-2">
                    <TbLoader2 className="animate-spin text-orange-500" size={16} /> กำลังโหลดข้อมูลสินค้าและรายงาน...
                </div>
            )}

            {apiError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {apiError}
                </div>
            )}

            {/* menu tabs */}
            <nav className="rounded-2xl border border-zinc-200 bg-white p-1.5 overflow-x-auto">
                <div className="flex min-w-max gap-1.5">
                    {stockMenus.map((menu) => {
                        const Icon = menu.icon;
                        const isActive = menu.key === activeMenu;
                        return (
                            <button
                                type="button"
                                key={menu.key}
                                onClick={() => openMenuPopup(menu.key)}
                                className={`text-left rounded-xl px-4 py-3 transition-all border min-w-[220px] ${isActive
                                    ? 'bg-orange-50 border-orange-200 text-orange-700 shadow-sm'
                                    : 'bg-white border-transparent hover:border-zinc-200 text-zinc-700'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Icon size={16} className={isActive ? 'text-orange-500' : 'text-zinc-400'} />
                                    <span className={`text-sm font-semibold ${isActive ? 'text-orange-700' : 'text-zinc-700'}`}>
                                        {menu.title}
                                    </span>
                                </div>
                                <p className={`mt-1 text-xs line-clamp-1 ${isActive ? 'text-orange-600' : 'text-zinc-400'}`}>
                                    {menu.description}
                                </p>
                            </button>
                        );
                    })}
                </div>
            </nav>

            {!loading && (
                <section className="rounded-2xl border border-zinc-200 bg-white p-5 md:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-base font-semibold text-zinc-900">สินค้าแสดงผล (ใช้งานจริงจาก API)</h3>
                        <div className="text-xs text-zinc-500">
                            ทั้งหมด {productStatusSummary.total} • ใกล้หมด {productStatusSummary.lowStock} • ไม่มีสต็อก {productStatusSummary.outOfStock}
                        </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="relative w-full md:w-[360px]">
                            <TbSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                            <input
                                type="text"
                                value={productSearchTerm}
                                onChange={(e) => setProductSearchTerm(e.target.value)}
                                placeholder="ค้นหารหัสสินค้า / ชื่อสินค้า"
                                className="w-full rounded-xl border border-zinc-300 pl-9 pr-3 py-2 text-sm"
                            />
                        </div>
                        <span className="text-xs text-zinc-500">พบ {filteredProducts.length} รายการ</span>
                    </div>
                    <div className="mt-4 overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead>
                                <tr className="border-b border-zinc-200 text-left text-zinc-500">
                                    <th className="py-2 pr-4">รหัสสินค้า</th>
                                    <th className="py-2 pr-4">ชื่อสินค้า</th>
                                    <th className="py-2 pr-4">ราคาต่อหน่วย</th>
                                    <th className="py-2 pr-4">สต็อกของแถม</th>
                                    <th className="py-2 pr-4">สต็อกปกติ</th>
                                    <th className="py-2">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.map((item) => {
                                    const total = item.premiumStock + item.normalStock;
                                    const status = total <= 0
                                        ? 'ไม่มีสต็อก'
                                        : total <= 5
                                            ? 'สต็อกใกล้หมด'
                                            : 'พร้อมขาย';
                                    const statusClass = total <= 0
                                        ? 'bg-red-100 text-red-700'
                                        : total <= 5
                                            ? 'bg-amber-100 text-amber-700'
                                            : 'bg-emerald-100 text-emerald-700';
                                    return (
                                        <tr key={item.id} className="border-b border-zinc-100">
                                            <td className="py-2.5 pr-4 font-mono text-zinc-800">{item.code}</td>
                                            <td className="py-2.5 pr-4 text-zinc-900">{item.name}</td>
                                            <td className="py-2.5 pr-4 text-zinc-700">฿{(item.price ?? 0).toLocaleString('th-TH')}</td>
                                            <td className="py-2.5 pr-4 text-zinc-700">{item.premiumStock}</td>
                                            <td className="py-2.5 pr-4 text-zinc-700">{item.normalStock}</td>
                                            <td className="py-2.5">
                                                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs ${statusClass}`}>
                                                    {status}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {filteredProducts.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="py-5 text-center text-sm text-zinc-500">
                                            ไม่พบข้อมูลสินค้าที่ค้นหา
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {popupMenu && popupCurrentMenu && (
                <div
                    className="fixed inset-0 z-50 bg-zinc-900/55 backdrop-blur-[2px] px-3 py-6 md:px-6"
                    onClick={closeMenuPopup}
                    role="dialog"
                    aria-modal="true"
                >
                    <div
                        className="mx-auto h-full max-w-6xl rounded-2xl border border-zinc-200 bg-white shadow-2xl flex flex-col"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-zinc-100">
                            <div className="flex items-center gap-2 min-w-0">
                                <TbChecklist className="text-orange-500 shrink-0" size={18} />
                                <div className="min-w-0">
                                    <h3 className="text-base font-semibold text-zinc-800 truncate">{popupCurrentMenu.title}</h3>
                                    <p className="text-xs text-zinc-400 truncate">{popupCurrentMenu.description}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={closeMenuPopup}
                                className="inline-flex items-center justify-center rounded-lg border border-zinc-300 p-1.5 text-zinc-600 hover:text-zinc-900 hover:border-zinc-400"
                                aria-label="ปิดหน้าต่าง"
                            >
                                <TbX size={16} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5 md:p-6">
                            {popupMenu === 'sell-gifts' && (
                                <SellGiftsSection
                                    products={products}
                                    recentSales={recentSales}
                                    onSubmitSale={handleSubmitSale}
                                    onCreatePending={handleCreatePending}
                                />
                            )}
                            {popupMenu === 'pending-allocation' && (
                                <PendingAllocationSection
                                    pendingRecords={pendingRecords}
                                    products={products}
                                    onCheckStock={handleCheckPendingStock}
                                    onMarkAvailable={handleMarkPendingAvailable}
                                    onMarkWaiting={handleMarkPendingWaiting}
                                    onGoStockCheck={() => {
                                        setActiveMenu('sell-gifts');
                                        setPopupMenu('sell-gifts');
                                    }}
                                />
                            )}
                            {popupMenu === 'reports' && (
                                <ReportsSection
                                    pendingRecords={pendingRecords}
                                    recentSales={recentSales}
                                    reportsOverview={reportsOverview}
                                />
                            )}
                            {popupMenu === 'non-moving' && (
                                <NonMovingSection
                                    pendingRecords={pendingRecords}
                                    products={products}
                                    onCheckStock={handleCheckPendingStock}
                                    onCloseWithStock={handleMarkPendingAvailable}
                                    onMarkWaiting={handleMarkPendingWaiting}
                                />
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GiftPartsStockPage;
