import { useMemo, useState } from 'react';
import {
    TbAlertTriangle,
    TbArrowRight,
    TbArchive,
    TbCircleCheck,
    TbChecklist,
    TbGift,
    TbPackageExport,
    TbPackages,
    TbReportAnalytics,
    TbShoppingCart,
    TbSparkles,
    TbTrendingDown,
    TbTrendingUp,
    TbTruckDelivery,
    TbUserCheck,
} from 'react-icons/tb';

type StockMenuKey =
    | 'sell-gifts'
    | 'pending-allocation'
    | 'reports'
    | 'non-moving';

interface StockMenu {
    key: StockMenuKey;
    title: string;
    description: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
}

interface GiftProduct {
    id: number;
    code: string;
    name: string;
    premiumStock: number;
    normalStock: number;
}

interface SaleRecord {
    id: string;
    code: string;
    item: string;
    qty: number;
    status: 'จ่ายแล้ว' | 'รอจ่าย';
    source: string;
}

interface PendingGiftRecord {
    id: string;
    ref: string;
    customer: string;
    item: string;
    qty: number;
    priority: 'สูง' | 'กลาง' | 'ต่ำ';
    due: string;
}

const StatCard = ({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
}) => (
    <div className="rounded-2xl border border-zinc-800 bg-black text-white p-4 shadow-md">
        <div className="flex items-center justify-between">
            <span className="text-xs tracking-wide uppercase text-orange-300">{label}</span>
            <Icon size={18} className="text-orange-300" />
        </div>
        <p className="text-2xl font-semibold mt-3">{value}</p>
    </div>
);

const SellGiftsSection = ({
    products,
    recentSales,
    pendingCount,
    onSubmitSale,
    onCreatePending,
}: {
    products: GiftProduct[];
    recentSales: SaleRecord[];
    pendingCount: number;
    onSubmitSale: (payload: { productId: number; qty: number; customer: string }) => { ok: boolean; message: string };
    onCreatePending: (payload: { productId: number; qty: number; customer: string }) => { ok: boolean; message: string };
}) => {
    const [productId, setProductId] = useState<number>(products[0]?.id ?? 0);
    const [qty, setQty] = useState<number>(1);
    const [customer, setCustomer] = useState<string>('');
    const [message, setMessage] = useState<{ type: 'success' | 'warning'; text: string } | null>(null);

    const selectedProduct = products.find((item) => item.id === productId);
    const totalStock = (selectedProduct?.premiumStock ?? 0) + (selectedProduct?.normalStock ?? 0);
    const hasEnoughStock = totalStock >= qty;

    const handleSell = () => {
        if (!selectedProduct || qty <= 0) return;
        const result = onSubmitSale({ productId: selectedProduct.id, qty, customer });
        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
        if (result.ok) {
            setQty(1);
            setCustomer('');
        }
    };

    const handleCreatePending = () => {
        if (!selectedProduct || qty <= 0) return;
        const result = onCreatePending({ productId: selectedProduct.id, qty, customer });
        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
        if (result.ok) {
            setQty(1);
            setCustomer('');
        }
    };

    return (
        <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard label="คำสั่งขายวันนี้" value={`${recentSales.length} รายการ`} icon={TbPackageExport} />
                <StatCard label="รอจ่ายของ" value={`${pendingCount} รายการ`} icon={TbTruckDelivery} />
                <StatCard label="ปิดงานแล้ว" value={`${recentSales.filter((item) => item.status === 'จ่ายแล้ว').length} รายการ`} icon={TbUserCheck} />
            </div>

            <div className="rounded-2xl border border-orange-200 bg-white p-5 space-y-4">
                <div>
                    <h4 className="text-base font-semibold text-zinc-900">หน้าเลือกสินค้า</h4>
                    <p className="text-sm text-zinc-600 mt-1">เลือกสินค้า ตรวจสต๊อก และทำรายการขายของแถม</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="md:col-span-2">
                        <label className="text-xs text-zinc-600">สินค้า</label>
                        <select
                            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                            value={productId}
                            onChange={(e) => setProductId(parseInt(e.target.value, 10))}
                        >
                            {products.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.code} - {item.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">จำนวน</label>
                        <input
                            type="number"
                            min={1}
                            value={qty}
                            onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">ลูกค้า</label>
                        <input
                            type="text"
                            value={customer}
                            onChange={(e) => setCustomer(e.target.value)}
                            placeholder="ชื่อลูกค้า"
                            className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                {selectedProduct && (
                    <div className="rounded-xl border border-zinc-200 p-4 bg-zinc-50">
                        <p className="text-sm text-zinc-700">สต๊อกของแถม: <strong>{selectedProduct.premiumStock}</strong> | สต๊อกปกติ: <strong>{selectedProduct.normalStock}</strong> | รวม: <strong>{totalStock}</strong></p>
                        {!hasEnoughStock && (
                            <p className="text-sm text-red-600 mt-2 flex items-center gap-1">
                                <TbAlertTriangle size={16} /> สต๊อกไม่พอ ระบบจะห้ามขาย และให้บันทึกเป็นของแถมค้างแทน
                            </p>
                        )}
                    </div>
                )}

                {message && (
                    <div className={`rounded-xl px-3 py-2 text-sm flex items-center gap-2 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                        {message.type === 'success' ? <TbCircleCheck size={16} /> : <TbAlertTriangle size={16} />}
                        {message.text}
                    </div>
                )}

                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={handleSell}
                        disabled={!selectedProduct || !hasEnoughStock}
                        className="rounded-xl bg-black text-white px-4 py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        มีสต๊อก: ตัดสต๊อก + บันทึกขาย
                    </button>
                    <button
                        type="button"
                        onClick={handleCreatePending}
                        disabled={!selectedProduct || hasEnoughStock}
                        className="rounded-xl border border-orange-300 text-orange-700 px-4 py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        ไม่มีสต๊อก: บันทึกของแถมค้าง
                    </button>
                </div>
            </div>

            <div className="rounded-2xl border border-orange-200 bg-white p-5">
                <h4 className="text-base font-semibold text-zinc-900">รายการขายของแถมล่าสุด</h4>
                <div className="mt-4 divide-y divide-zinc-200">
                    {recentSales.length === 0 && (
                        <p className="py-3 text-sm text-zinc-500">ยังไม่มีรายการขาย</p>
                    )}
                    {recentSales.map((row) => (
                        <div key={row.id} className="py-3 flex items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium text-zinc-900">{row.item}</p>
                                <p className="text-xs text-zinc-500">{row.code} • {row.qty} ชิ้น • {row.source}</p>
                            </div>
                            <span className={`text-xs px-2.5 py-1 rounded-full ${row.status === 'จ่ายแล้ว' ? 'bg-orange-100 text-orange-700' : 'bg-zinc-100 text-zinc-700'}`}>
                                {row.status}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const PendingAllocationSection = ({ pendingRecords }: { pendingRecords: PendingGiftRecord[] }) => (
    <div className="rounded-2xl border border-orange-200 bg-white p-5">
        <h4 className="text-base font-semibold text-zinc-900">หน้าสร้างรายการรอดำเนินการ</h4>
        <p className="text-sm text-zinc-600 mt-1">รายการของแถมค้างจากหน้าขายจะถูกส่งมาที่นี่อัตโนมัติ</p>
        <div className="mt-4 grid gap-3">
            {pendingRecords.length === 0 && (
                <div className="rounded-xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-500">
                    ยังไม่มีรายการรอดำเนินการ
                </div>
            )}
            {pendingRecords.map((job) => (
                <div key={job.id} className="rounded-xl border border-zinc-200 p-4 flex items-center justify-between gap-3">
                    <div>
                        <p className="text-sm font-semibold text-zinc-900">{job.ref} • {job.customer || 'ไม่ระบุลูกค้า'}</p>
                        <p className="text-xs text-zinc-500 mt-1">{job.item} • {job.qty} ชิ้น • กำหนดจัดของ: {job.due}</p>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full ${job.priority === 'สูง' ? 'bg-black text-orange-300' : job.priority === 'กลาง' ? 'bg-orange-100 text-orange-700' : 'bg-zinc-100 text-zinc-700'}`}>
                        {job.priority}
                    </span>
                </div>
            ))}
        </div>
    </div>
);

const ReportsSection = () => (
    <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-orange-300 bg-gradient-to-br from-orange-50 to-white p-5">
                <p className="text-xs uppercase tracking-wide text-orange-700">ยอดจ่ายเดือนนี้</p>
                <p className="text-3xl font-bold text-zinc-900 mt-2">฿84,500</p>
                <p className="text-xs text-zinc-600 mt-2 flex items-center gap-1"><TbTrendingUp size={14} /> เพิ่มขึ้น 12.4% จากเดือนก่อน</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-black p-5 text-white">
                <p className="text-xs uppercase tracking-wide text-orange-300">มูลค่าสต็อกคงเหลือ</p>
                <p className="text-3xl font-bold mt-2">฿312,900</p>
                <p className="text-xs text-zinc-300 mt-2 flex items-center gap-1"><TbPackages size={14} /> ครอบคลุมการขายประมาณ 42 วัน</p>
            </div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
            <h4 className="text-base font-semibold text-zinc-900">ทางลัดรายงาน</h4>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                {['สรุปจ่ายรายวัน', 'รายงานของค้าง', 'รายงานสต็อกไม่เคลื่อนไหว'].map((label) => (
                    <button key={label} className="rounded-xl border border-zinc-200 hover:border-orange-300 text-sm px-4 py-3 text-zinc-700 hover:text-zinc-900 flex items-center justify-between">
                        {label}
                        <TbArrowRight size={16} className="text-orange-500" />
                    </button>
                ))}
            </div>
        </div>
    </div>
);

const NonMovingSection = () => (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5">
        <h4 className="text-base font-semibold text-zinc-900">สินค้าคงค้างคลังไม่เคลื่อนไหว</h4>
        <p className="text-sm text-zinc-600 mt-1">รายการที่ไม่เคลื่อนไหวเกิน 60 วัน พร้อมข้อเสนอการจัดการ</p>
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
                    {[
                        { code: 'SP-00143', name: 'ไฟท้าย LED', qty: 18, days: 74 },
                        { code: 'SP-00301', name: 'ชิลด์หน้ารถ', qty: 9, days: 93 },
                        { code: 'GF-00047', name: 'ชุดทำความสะอาดรถ', qty: 26, days: 68 },
                    ].map((row) => (
                        <tr key={row.code} className="border-b border-zinc-100">
                            <td className="py-3 pr-4 font-mono text-zinc-800">{row.code}</td>
                            <td className="py-3 pr-4 text-zinc-900">{row.name}</td>
                            <td className="py-3 pr-4 text-zinc-700">{row.qty}</td>
                            <td className="py-3 pr-4 text-zinc-700">{row.days} วัน</td>
                            <td className="py-3">
                                <span className="inline-flex items-center rounded-full bg-orange-100 text-orange-700 px-2.5 py-1 text-xs">
                                    <TbTrendingDown size={13} className="mr-1" /> ควรเร่งระบาย
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const stockMenus: StockMenu[] = [
    {
        key: 'sell-gifts',
        title: 'ขายของแถม',
        description: 'บันทึกรายการจ่ายของแถมและอะไหล่ พร้อมตรวจยอดคงเหลือทันที',
        icon: TbShoppingCart,
    },
    {
        key: 'pending-allocation',
        title: 'จัดของค้าง',
        description: 'ติดตามรายการที่ยังไม่จัดของ และจัดคิวงานให้พร้อมส่งมอบ',
        icon: TbArchive,
    },
    {
        key: 'reports',
        title: 'รายงาน',
        description: 'สรุปยอดจ่าย, ยอดคงเหลือ, และข้อมูลการใช้ของแถม+อะไหล่',
        icon: TbReportAnalytics,
    },
    {
        key: 'non-moving',
        title: 'สินค้าคงค้างคลังไม่เคลื่อนไหว',
        description: 'ตรวจจับสินค้าที่ไม่มีการเคลื่อนไหว เพื่อวางแผนระบายสต็อก',
        icon: TbTrendingDown,
    },
];

const fallbackMenu: StockMenu = {
    key: 'sell-gifts',
    title: 'ขายของแถม',
    description: 'บันทึกรายการจ่ายของแถมและอะไหล่ พร้อมตรวจยอดคงเหลือทันที',
    icon: TbShoppingCart,
};

const sectionClassName =
    'rounded-3xl border border-zinc-900 bg-white p-6 shadow-sm';

const GiftPartsStockPage = () => {
    const [activeMenu, setActiveMenu] = useState<StockMenuKey>('sell-gifts');
    const [products, setProducts] = useState<GiftProduct[]>([
        { id: 1, code: 'GF-00125', name: 'หมวกกันน็อกเต็มใบ', premiumStock: 3, normalStock: 4 },
        { id: 2, code: 'SP-00078', name: 'น้ำมันเครื่อง 1L', premiumStock: 0, normalStock: 8 },
        { id: 3, code: 'GF-00130', name: 'เสื้อกันฝน', premiumStock: 1, normalStock: 0 },
    ]);
    const [recentSales, setRecentSales] = useState<SaleRecord[]>([]);
    const [pendingRecords, setPendingRecords] = useState<PendingGiftRecord[]>([]);

    const createRef = (prefix: string) => `${prefix}-${Date.now().toString().slice(-6)}`;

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

        const pending: PendingGiftRecord = {
            id: createRef('PN'),
            ref: createRef('SO'),
            customer,
            item: target.name,
            qty,
            priority: 'สูง',
            due: 'วันนี้ 17:00',
        };

        const pendingSaleRecord: SaleRecord = {
            id: createRef('SL'),
            code: target.code,
            item: target.name,
            qty,
            status: 'รอจ่าย',
            source: 'ของแถมค้าง',
        };

        setPendingRecords((prev) => [pending, ...prev]);
        setRecentSales((prev) => [pendingSaleRecord, ...prev].slice(0, 8));
        setActiveMenu('pending-allocation');

        return { ok: true, message: 'บันทึกของแถมค้างแล้ว และย้ายไปหน้าสร้างรายการรอดำเนินการ' };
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
                    </div>
                </div>

                {activeMenu === 'sell-gifts' && (
                    <SellGiftsSection
                        products={products}
                        recentSales={recentSales}
                        pendingCount={pendingRecords.length}
                        onSubmitSale={handleSubmitSale}
                        onCreatePending={handleCreatePending}
                    />
                )}
                {activeMenu === 'pending-allocation' && <PendingAllocationSection pendingRecords={pendingRecords} />}
                {activeMenu === 'reports' && <ReportsSection />}
                {activeMenu === 'non-moving' && <NonMovingSection />}
            </section>
        </div>
    );
};

export default GiftPartsStockPage;
