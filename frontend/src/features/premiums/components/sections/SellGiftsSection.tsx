import { useState } from 'react';
import {
    TbAlertTriangle,
    TbCircleCheck,
    TbDiscount,
    TbEdit,
    TbListDetails,
    TbX,
} from 'react-icons/tb';
import type { GiftProduct, SaleRecord } from '../types';

/* ---------- mock promotions ---------- */
interface Promotion {
    id: number;
    title: string;
    description: string;
    condition: string;
    discount: string;
}

const MOCK_PROMOTIONS: Promotion[] = [
    { id: 1, title: 'ซื้อ 2 แถม 1', description: 'ของแถมทุกรายการ', condition: 'จำนวน ≥ 2', discount: 'แถม 1 ชิ้น' },
    { id: 2, title: 'โปรเดือนนี้', description: 'หมวกกันน็อกลด 20%', condition: 'เฉพาะ GF-*', discount: '-20%' },
    { id: 3, title: 'โปรลูกค้า VIP', description: 'ฟรีค่าส่ง + ของแถมพิเศษ', condition: 'ลูกค้า VIP', discount: 'ฟรีค่าส่ง' },
];

interface SellGiftsSectionProps {
    products: GiftProduct[];
    recentSales: SaleRecord[];
    onSubmitSale: (payload: { productId: number; qty: number; customer: string }) => { ok: boolean; message: string };
    onCreatePending: (payload: { productId: number; qty: number; customer: string }) => { ok: boolean; message: string };
}

const SellGiftsSection = ({
    products,
    recentSales,
    onSubmitSale,
    onCreatePending,
}: SellGiftsSectionProps) => {
    const [productId, setProductId] = useState<number>(products[0]?.id ?? 0);
    const [qty, setQty] = useState<number>(1);
    const [customer, setCustomer] = useState<string>('');
    const [note, setNote] = useState<string>('');
    const [message, setMessage] = useState<{ type: 'success' | 'warning'; text: string } | null>(null);

    /* promotion popup state */
    const [showPromo, setShowPromo] = useState(false);
    const [selectedPromos, setSelectedPromos] = useState<number[]>([]);

    const selectedProduct = products.find((item) => item.id === productId);
    const totalStock = (selectedProduct?.premiumStock ?? 0) + (selectedProduct?.normalStock ?? 0);
    const hasEnoughStock = totalStock >= qty;

    const togglePromo = (id: number) =>
        setSelectedPromos((prev) =>
            prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
        );

    const handleReset = () => {
        setQty(1);
        setCustomer('');
        setNote('');
        setMessage(null);
    };

    /* open popup before selling */
    const handleOpenPromo = () => {
        if (!selectedProduct || qty <= 0) return;
        setSelectedPromos([]);
        setShowPromo(true);
    };

    /* confirm sale from popup */
    const handleConfirmSale = () => {
        if (!selectedProduct) return;
        const result = onSubmitSale({ productId: selectedProduct.id, qty, customer });
        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
        if (result.ok) {
            setQty(1);
            setCustomer('');
            setNote('');
        }
        setShowPromo(false);
    };

    const handleCreatePending = () => {
        if (!selectedProduct || qty <= 0) return;
        const result = onCreatePending({ productId: selectedProduct.id, qty, customer });
        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
        if (result.ok) {
            setQty(1);
            setCustomer('');
            setNote('');
        }
    };

    return (
        <div className="space-y-4">
            {/* form */}
            <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-100 bg-zinc-50/70">
                    <h4 className="text-base font-semibold text-zinc-800 flex items-center gap-2">
                        <TbEdit className="text-orange-500" size={16} /> กรอกข้อมูลรายละเอียด
                    </h4>
                </div>

                <div className="p-5 md:p-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-semibold text-zinc-700">รายการสินค้า <span className="text-red-500">*</span></label>
                            <select
                                className="mt-2 w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
                                value={productId}
                                onChange={(e) => setProductId(parseInt(e.target.value, 10))}
                            >
                                {products.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.code} — {item.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-semibold text-zinc-700">ลูกค้า</label>
                            <input
                                type="text"
                                value={customer}
                                onChange={(e) => setCustomer(e.target.value)}
                                placeholder="ระบุชื่อลูกค้า"
                                className="mt-2 w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="text-sm font-semibold text-zinc-700">จำนวน <span className="text-red-500">*</span></label>
                            <input
                                type="number"
                                min={1}
                                value={qty}
                                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                                className="mt-2 w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
                            />
                        </div>
                        <div className="md:col-span-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-600 flex flex-wrap items-center gap-3">
                            <span>ของแถม <strong className="text-zinc-800">{selectedProduct?.premiumStock ?? 0}</strong></span>
                            <span className="text-zinc-300">|</span>
                            <span>ปกติ <strong className="text-zinc-800">{selectedProduct?.normalStock ?? 0}</strong></span>
                            <span className="text-zinc-300">|</span>
                            <span>รวม <strong className="text-zinc-800">{totalStock}</strong></span>
                            {!hasEnoughStock && (
                                <span className="ml-auto text-xs text-red-500 flex items-center gap-1">
                                    <TbAlertTriangle size={14} /> สต๊อกไม่พอ
                                </span>
                            )}
                        </div>
                    </div>

                    {/* message */}
                    {message && (
                        <div className={`rounded-xl px-3 py-2.5 text-sm flex items-center gap-2 ${message.type === 'success'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-red-50 text-red-600 border border-red-200'
                            }`}>
                            {message.type === 'success' ? <TbCircleCheck size={14} /> : <TbAlertTriangle size={14} />}
                            {message.text}
                        </div>
                    )}
                </div>

                <div className="px-5 py-4 border-t border-zinc-100 flex items-center justify-end gap-2">
                    <button
                        type="button"
                        onClick={handleReset}
                        className="rounded-xl border border-zinc-200 text-zinc-600 px-4 py-2 text-sm hover:bg-zinc-50 transition-colors"
                    >
                        ยกเลิก
                    </button>
                    <button
                        type="button"
                        onClick={handleCreatePending}
                        disabled={!selectedProduct || hasEnoughStock}
                        className="rounded-xl border border-zinc-200 text-zinc-600 px-4 py-2 text-sm hover:bg-zinc-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                        บันทึกค้าง
                    </button>
                    <button
                        type="button"
                        onClick={handleOpenPromo}
                        disabled={!selectedProduct || !hasEnoughStock}
                        className="rounded-xl bg-orange-500 text-white px-5 py-2 text-sm hover:bg-orange-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                        บันทึกข้อมูล
                    </button>
                </div>
            </div>

            {/* recent sales */}
            <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-100 bg-zinc-50/70 flex items-center justify-between">
                    <h4 className="text-base font-semibold text-zinc-800 flex items-center gap-2">
                        <TbListDetails className="text-orange-500" size={16} /> รายการข้อมูลบันทึกแล้ว
                    </h4>
                </div>

                {recentSales.length === 0 ? (
                    <div className="px-5 py-6 text-sm text-zinc-400">ยังไม่มีรายการ</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-zinc-50 text-zinc-500">
                                <tr>
                                    <th className="text-left px-5 py-3 font-semibold">รหัส</th>
                                    <th className="text-left px-5 py-3 font-semibold">รายการ</th>
                                    <th className="text-left px-5 py-3 font-semibold">จำนวน</th>
                                    <th className="text-left px-5 py-3 font-semibold">แหล่งที่มา</th>
                                    <th className="text-left px-5 py-3 font-semibold">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentSales.map((row) => (
                                    <tr key={row.id} className="border-t border-zinc-100">
                                        <td className="px-5 py-3 text-zinc-700 font-medium">{row.code}</td>
                                        <td className="px-5 py-3 text-zinc-900">{row.item}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.qty}</td>
                                        <td className="px-5 py-3 text-zinc-600">{row.source}</td>
                                        <td className="px-5 py-3">
                                            <span className={`text-[11px] px-2 py-0.5 rounded-full ${row.status === 'จ่ายแล้ว' ? 'bg-emerald-50 text-emerald-600' : 'bg-zinc-100 text-zinc-500'
                                                }`}>
                                                {row.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div>
                            <label className="text-sm font-semibold text-zinc-700">หมายเหตุ / รายละเอียดเพิ่มเติม</label>
                            <textarea
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                rows={3}
                                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับรายการนี้"
                                className="mt-2 w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 resize-none"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* ========== Promotion Popup ========== */}
            {showPromo && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="relative w-full max-w-md mx-4 rounded-2xl bg-white shadow-xl">
                        {/* header */}
                        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100">
                            <div className="flex items-center gap-2">
                                <TbDiscount size={20} className="text-orange-500" />
                                <h3 className="text-base font-semibold text-zinc-800">โปรโมชั่น</h3>
                            </div>
                            <button type="button" onClick={() => setShowPromo(false)} className="text-zinc-400 hover:text-zinc-600">
                                <TbX size={20} />
                            </button>
                        </div>

                        {/* order summary */}
                        <div className="px-5 py-3 bg-zinc-50 text-sm text-zinc-600 border-b border-zinc-100">
                            <span className="font-medium text-zinc-800">{selectedProduct?.name}</span> × {qty} ชิ้น
                            {customer && <span className="ml-2 text-zinc-400">— {customer}</span>}
                        </div>

                        {/* promo list */}
                        <div className="px-5 py-4 space-y-2 max-h-64 overflow-y-auto">
                            {MOCK_PROMOTIONS.map((promo) => {
                                const checked = selectedPromos.includes(promo.id);
                                return (
                                    <button
                                        type="button"
                                        key={promo.id}
                                        onClick={() => togglePromo(promo.id)}
                                        className={`w-full text-left rounded-lg border p-3 transition-colors ${checked
                                            ? 'border-orange-300 bg-orange-50'
                                            : 'border-zinc-200 bg-white hover:bg-zinc-50'
                                            }`}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <p className="text-sm font-medium text-zinc-800">{promo.title}</p>
                                                <p className="text-[11px] text-zinc-500 mt-0.5">{promo.description}</p>
                                                <p className="text-[10px] text-zinc-400 mt-1">{promo.condition}</p>
                                            </div>
                                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${checked ? 'bg-orange-200 text-orange-700' : 'bg-zinc-100 text-zinc-500'
                                                }`}>
                                                {promo.discount}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* footer */}
                        <div className="flex items-center justify-between px-5 py-4 border-t border-zinc-100">
                            <p className="text-xs text-zinc-400">
                                เลือก {selectedPromos.length} โปร
                            </p>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowPromo(false)}
                                    className="rounded-lg border border-zinc-200 px-4 py-2 text-sm text-zinc-600 hover:bg-zinc-50 transition-colors"
                                >
                                    ยกเลิก
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirmSale}
                                    className="rounded-lg bg-orange-500 text-white px-4 py-2 text-sm hover:bg-orange-600 transition-colors"
                                >
                                    ยืนยันขาย
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SellGiftsSection;
