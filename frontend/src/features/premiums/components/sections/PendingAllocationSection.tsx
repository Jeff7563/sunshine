import { useState } from 'react';
import { TbAlertTriangle, TbCircleCheck } from 'react-icons/tb';
import type { GiftProduct, PendingGiftRecord } from '../types';

interface PendingAllocationSectionProps {
    pendingRecords: PendingGiftRecord[];
    products: GiftProduct[];
    onCheckStock: (pendingId: string) => { ok: boolean; message: string };
    onMarkAvailable: (pendingId: string) => { ok: boolean; message: string };
    onMarkWaiting: (pendingId: string, payload?: { reason?: string; expectedStockDate?: string }) => { ok: boolean; message: string };
    onGoStockCheck: () => void;
}

const PendingAllocationSection = ({
    pendingRecords,
    products,
    onCheckStock,
    onMarkAvailable,
    onMarkWaiting,
    onGoStockCheck,
}: PendingAllocationSectionProps) => {
    const [message, setMessage] = useState<{ type: 'success' | 'warning'; text: string } | null>(null);
    const openRecords = pendingRecords.filter((item) => item.status !== 'ส่งมอบแล้ว');
    const closedRecords = pendingRecords.filter((item) => item.status === 'ส่งมอบแล้ว');

    return (
        <div className="rounded-2xl border border-orange-200 bg-white p-5">
            <h4 className="text-base font-semibold text-zinc-900">หน้าจัดการของค้าง</h4>
            <p className="text-sm text-zinc-600 mt-1">
                เช็กว่า "มีสต๊อกรึยัง" ถ้ามีให้ตัดสต๊อกและปิดรายการค้าง ถ้าไม่มีก็ค้างในระบบเพื่อรอของเข้า
            </p>

            {message && (
                <div
                    className={`mt-4 rounded-xl px-3 py-2 text-sm flex items-center gap-2 ${message.type === 'success'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                >
                    {message.type === 'success' ? <TbCircleCheck size={16} /> : <TbAlertTriangle size={16} />}
                    {message.text}
                </div>
            )}

            <div className="mt-4 grid gap-3">
                {openRecords.length === 0 && (
                    <div className="rounded-xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-500">
                        ยังไม่มีรายการรอดำเนินการ
                    </div>
                )}
                {openRecords.map((job) => {
                    const target = products.find((item) => item.id === job.productId);
                    const totalStock = (target?.premiumStock ?? 0) + (target?.normalStock ?? 0);
                    const hasEnoughStock = totalStock >= job.qty;

                    return (
                        <div key={job.id} className="rounded-xl border border-zinc-200 p-4 space-y-3">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-zinc-900">
                                        {job.ref} • {job.customer || 'ไม่ระบุลูกค้า'}
                                    </p>
                                    <p className="text-xs text-zinc-500 mt-1">
                                        {job.code} • {job.item} • {job.qty} ชิ้น • กำหนดจัดของ: {job.due}
                                    </p>
                                    <p className="text-[11px] text-zinc-500 mt-1">
                                        ใบกำกับ: {job.invoiceNo || '-'} • เลขถัง: {job.chassisNo || '-'} • สี/ยี่ห้อ: {job.vehicleColor || '-'} / {job.vehicleBrand || '-'} • ของแถม: {job.giftLabel || '-'}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`text-xs px-2.5 py-1 rounded-full ${job.priority === 'สูง'
                                            ? 'bg-orange-100 text-orange-700'
                                            : job.priority === 'กลาง'
                                                ? 'bg-orange-100 text-orange-700'
                                                : 'bg-zinc-100 text-zinc-700'
                                            }`}
                                    >
                                        {job.priority}
                                    </span>
                                    <span
                                        className={`text-xs px-2.5 py-1 rounded-full ${job.status === 'พร้อมตัดสต๊อก'
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-zinc-100 text-zinc-700'
                                            }`}
                                    >
                                        {job.status}
                                    </span>
                                </div>
                            </div>

                            <div className="rounded-lg bg-zinc-50 border border-zinc-200 px-3 py-2 text-xs text-zinc-600 flex flex-wrap items-center gap-3">
                                <span>
                                    สต๊อกของแถม: <strong>{target?.premiumStock ?? 0}</strong>
                                </span>
                                <span>
                                    สต๊อกปกติ: <strong>{target?.normalStock ?? 0}</strong>
                                </span>
                                <span>
                                    รวม: <strong>{totalStock}</strong>
                                </span>
                                <span className={hasEnoughStock ? 'text-emerald-700' : 'text-red-600'}>
                                    {hasEnoughStock ? 'มีสต๊อกพร้อมส่งมอบ' : 'ยังไม่มีสต๊อกพอ'}
                                </span>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const result = onCheckStock(job.id);
                                        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
                                    }}
                                    className="rounded-xl border border-zinc-300 text-zinc-700 px-3 py-2 text-xs"
                                >
                                    เช็กมีสต๊อกรึยัง
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const result = onMarkAvailable(job.id);
                                        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
                                    }}
                                    disabled={!hasEnoughStock}
                                    className="rounded-xl bg-orange-500 text-white px-3 py-2 text-xs hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    มีสต๊อก: ตัดสต๊อก + ปิดค้าง + ส่งมอบ
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const result = onMarkWaiting(job.id);
                                        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
                                    }}
                                    className="rounded-xl border border-orange-300 text-orange-700 px-3 py-2 text-xs"
                                >
                                    ไม่มีสต๊อก: ค้างในระบบ + รอของเข้า
                                </button>
                                <button
                                    type="button"
                                    onClick={onGoStockCheck}
                                    className="rounded-xl border border-zinc-300 text-zinc-700 px-3 py-2 text-xs"
                                >
                                    ไปหน้ามีสต๊อกรึยัง
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {closedRecords.length > 0 && (
                <div className="mt-6">
                    <h5 className="text-sm font-semibold text-zinc-800">รายการค้างที่ปิดแล้ว</h5>
                    <div className="mt-2 space-y-2">
                        {closedRecords.map((item) => (
                            <div
                                key={item.id}
                                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800"
                            >
                                {item.ref} • {item.item} {item.qty} ชิ้น • ใบกำกับ {item.invoiceNo || '-'} • เลขถัง {item.chassisNo || '-'} • ส่งมอบแล้ว
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PendingAllocationSection;
