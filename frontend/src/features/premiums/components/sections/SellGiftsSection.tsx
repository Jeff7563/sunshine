import { useState } from 'react';
import {
    TbAlertTriangle,
    TbCircleCheck,
    TbPackageExport,
    TbTruckDelivery,
    TbUserCheck,
} from 'react-icons/tb';
import StatCard from '../StatCard';
import type { GiftProduct, SaleRecord } from '../types';

interface SellGiftsSectionProps {
    products: GiftProduct[];
    recentSales: SaleRecord[];
    pendingCount: number;
    onSubmitSale: (payload: { productId: number; qty: number; customer: string }) => { ok: boolean; message: string };
    onCreatePending: (payload: { productId: number; qty: number; customer: string }) => { ok: boolean; message: string };
}

const SellGiftsSection = ({
    products,
    recentSales,
    pendingCount,
    onSubmitSale,
    onCreatePending,
}: SellGiftsSectionProps) => {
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
                <StatCard
                    label="ปิดงานแล้ว"
                    value={`${recentSales.filter((item) => item.status === 'จ่ายแล้ว').length} รายการ`}
                    icon={TbUserCheck}
                />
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
                        <p className="text-sm text-zinc-700">
                            สต๊อกของแถม: <strong>{selectedProduct.premiumStock}</strong> | สต๊อกปกติ: <strong>{selectedProduct.normalStock}</strong> | รวม: <strong>{totalStock}</strong>
                        </p>
                        {!hasEnoughStock && (
                            <p className="text-sm text-red-600 mt-2 flex items-center gap-1">
                                <TbAlertTriangle size={16} /> สต๊อกไม่พอ ระบบจะห้ามขาย และให้บันทึกเป็นของแถมค้างแทน
                            </p>
                        )}
                    </div>
                )}

                {message && (
                    <div
                        className={`rounded-xl px-3 py-2 text-sm flex items-center gap-2 ${message.type === 'success'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                    >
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
                    {recentSales.length === 0 && <p className="py-3 text-sm text-zinc-500">ยังไม่มีรายการขาย</p>}
                    {recentSales.map((row) => (
                        <div key={row.id} className="py-3 flex items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium text-zinc-900">{row.item}</p>
                                <p className="text-xs text-zinc-500">
                                    {row.code} • {row.qty} ชิ้น • {row.source}
                                </p>
                            </div>
                            <span
                                className={`text-xs px-2.5 py-1 rounded-full ${row.status === 'จ่ายแล้ว'
                                        ? 'bg-orange-100 text-orange-700'
                                        : 'bg-zinc-100 text-zinc-700'
                                    }`}
                            >
                                {row.status}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SellGiftsSection;
