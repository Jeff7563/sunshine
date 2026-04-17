import { useMemo, useState } from 'react';
import { TbChecklist, TbGift, TbSparkles } from 'react-icons/tb';
import { fallbackMenu, sectionClassName, stockMenus } from './constants';
import PendingAllocationSection from './sections/PendingAllocationSection';
import SellGiftsSection from './sections/SellGiftsSection';
import ReportsSection from './sections/ReportsSection';
import NonMovingSection from './sections/NonMovingSection';
import type { GiftProduct, PendingGiftRecord, SaleRecord, StockMenuKey } from './types';

const GiftPartsStockPage = () => {
    const [activeMenu, setActiveMenu] = useState<StockMenuKey>('sell-gifts');
    const [products, setProducts] = useState<GiftProduct[]>([
        { id: 1, code: 'GF-00125', name: 'หมวกกันน็อกเต็มใบ', premiumStock: 3, normalStock: 4 },
        { id: 2, code: 'SP-00078', name: 'น้ำมันเครื่อง 1L', premiumStock: 0, normalStock: 8 },
        { id: 3, code: 'GF-00130', name: 'เสื้อกันฝน', premiumStock: 1, normalStock: 0 },
    ]);
    const [recentSales, setRecentSales] = useState<SaleRecord[]>([]);
    const [pendingRecords, setPendingRecords] = useState<PendingGiftRecord[]>([]);
    const openPendingCount = pendingRecords.filter((item) => item.status !== 'ส่งมอบแล้ว').length;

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
        () => stockMenus.find((menu) => menu.key === activeMenu) ?? fallbackMenu,
        [activeMenu]
    );

    return (
        <div className="space-y-6 text-zinc-900">
            <section className="sticky top-0 z-20 bg-gray-100/95 backdrop-blur-sm -mx-2 px-2 py-1 rounded-2xl">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    {stockMenus.map((menu) => {
                        const Icon = menu.icon;
                        const isActive = menu.key === activeMenu;

                        return (
                            <button
                                type="button"
                                key={menu.key}
                                onClick={() => setActiveMenu(menu.key)}
                                className={`text-left rounded-2xl border p-4 transition-all duration-200 ${isActive
                                    ? 'border-orange-400 bg-black text-white shadow-md'
                                    : 'border-zinc-200 bg-white hover:border-orange-300 hover:shadow-sm'
                                    }`}
                            >
                                <div className="flex items-start gap-3">
                                    <div
                                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${isActive ? 'bg-orange-500 text-black' : 'bg-zinc-100 text-zinc-600'
                                            }`}
                                    >
                                        <Icon size={20} />
                                    </div>
                                    <div>
                                        <h2 className={`font-semibold text-sm leading-snug ${isActive ? 'text-white' : 'text-zinc-800'}`}>
                                            {menu.title}
                                        </h2>
                                        <p className={`text-xs mt-1 line-clamp-2 ${isActive ? 'text-zinc-300' : 'text-zinc-500'}`}>
                                            {menu.description}
                                        </p>
                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                            {menu.tags.map((tag) => (
                                                <span
                                                    key={tag}
                                                    className={`text-[10px] px-2 py-0.5 rounded-full ${isActive
                                                        ? 'bg-zinc-800 text-orange-200 border border-zinc-700'
                                                        : 'bg-orange-50 text-orange-700 border border-orange-200'
                                                        }`}
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </section>

            <section className="rounded-3xl bg-gradient-to-r from-black via-zinc-900 to-black p-[1px] shadow-lg">
                <div className="rounded-3xl bg-gradient-to-r from-orange-50 via-white to-orange-100 p-6 border border-orange-200">
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-black text-orange-300 flex items-center justify-center shadow-md">
                            <TbGift size={24} />
                        </div>
                        <div>
                            <p className="text-xs uppercase tracking-[0.2em] text-orange-700 flex items-center gap-1"><TbSparkles size={14} /> Premiums Center</p>
                            <h1 className="text-2xl font-bold text-zinc-900 mt-1">สต็อกของแถม + อะไหล่</h1>
                            <p className="text-zinc-700 mt-1">
                                เลือกเมนูการทำงานเพื่อขายของแถม, จัดของค้าง และติดตามรายงานสต็อก
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <section className={sectionClassName}>
                <div className="flex items-start justify-between gap-4 mb-5 pb-4 border-b border-zinc-200">
                    <div>
                        <h3 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
                            <TbChecklist className="text-orange-500" size={20} /> {currentMenu.title}
                        </h3>
                        <p className="text-sm text-zinc-600 mt-1">{currentMenu.description}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {currentMenu.tags.map((tag) => (
                                <span
                                    key={tag}
                                    className="text-[11px] px-2.5 py-1 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-700"
                                >
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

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
            </section>
        </div>
    );
};

export default GiftPartsStockPage;
