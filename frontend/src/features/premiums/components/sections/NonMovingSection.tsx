import { useMemo, useState } from 'react';
import { TbAlertTriangle, TbCircleCheck, TbSearch, TbTools, TbTrendingDown } from 'react-icons/tb';
import type { GiftProduct, PendingGiftRecord } from '../types';

type QueueType = 'gift' | 'spare';
type UrgencyFilter = 'all' | 'critical' | 'high' | 'medium' | 'normal';

interface NonMovingSectionProps {
    pendingRecords: PendingGiftRecord[];
    products: GiftProduct[];
    onCheckStock: (pendingId: string) => { ok: boolean; message: string };
    onCloseWithStock: (pendingId: string) => { ok: boolean; message: string };
    onMarkWaiting: (pendingId: string, payload?: { reason?: string; expectedStockDate?: string }) => { ok: boolean; message: string };
}

const NonMovingSection = ({
    pendingRecords,
    products,
    onCheckStock,
    onCloseWithStock,
    onMarkWaiting,
}: NonMovingSectionProps) => {
    const [queueType, setQueueType] = useState<QueueType>('gift');
    const [urgencyFilter, setUrgencyFilter] = useState<UrgencyFilter>('all');
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [message, setMessage] = useState<{ type: 'success' | 'warning'; text: string } | null>(null);
    const [alertNotes, setAlertNotes] = useState<Record<string, { reason: string; eta: string }>>({});

    const openRecords = useMemo(
        () => pendingRecords.filter((item) => item.status !== 'ส่งมอบแล้ว'),
        [pendingRecords]
    );

    const filteredRecords = useMemo(() => {
        const keyword = searchTerm.trim().toLowerCase();

        return openRecords.filter((item) => {
            const byType = queueType === 'gift' ? item.code.startsWith('GF-') : item.code.startsWith('SP-');
            if (!byType) return false;

            const urgency = getUrgency(item).key;
            if (urgencyFilter !== 'all' && urgency !== urgencyFilter) return false;

            if (!keyword) return true;

            return (
                item.ref.toLowerCase().includes(keyword)
                || item.code.toLowerCase().includes(keyword)
                || item.item.toLowerCase().includes(keyword)
                || (item.customer || '').toLowerCase().includes(keyword)
                || item.status.toLowerCase().includes(keyword)
            );
        });
    }, [openRecords, queueType, searchTerm, urgencyFilter]);

    const giftCount = openRecords.filter((item) => item.code.startsWith('GF-')).length;
    const spareCount = openRecords.filter((item) => item.code.startsWith('SP-')).length;

    const getUrgency = (job: PendingGiftRecord) => {
        if (job.status === 'พร้อมตัดสต๊อก') {
            return { key: 'critical' as const, label: 'เร่งด่วนมาก', className: 'bg-red-100 text-red-700' };
        }

        if (job.priority === 'สูง' || job.due.includes('วันนี้')) {
            return { key: 'high' as const, label: 'เร่งด่วน', className: 'bg-orange-100 text-orange-700' };
        }

        if (job.priority === 'กลาง') {
            return { key: 'medium' as const, label: 'ปานกลาง', className: 'bg-amber-100 text-amber-700' };
        }

        return { key: 'normal' as const, label: 'ปกติ', className: 'bg-zinc-100 text-zinc-700' };
    };

    const exportCsv = () => {
        const rows = filteredRecords.map((job) => {
            const target = products.find((item) => item.id === job.productId);
            const totalStock = (target?.premiumStock ?? 0) + (target?.normalStock ?? 0);
            const urgency = getUrgency(job);
            const note = alertNotes[job.id] ?? { reason: job.alertReason ?? '', eta: job.expectedStockDate ?? '' };
            return [
                job.ref,
                job.code,
                job.item,
                job.invoiceNo || '',
                job.chassisNo || '',
                job.vehicleColor || '',
                job.vehicleBrand || '',
                job.giftLabel || '',
                job.customer || 'ไม่ระบุลูกค้า',
                String(job.qty),
                job.status,
                urgency.label,
                String(totalStock),
                note.reason,
                note.eta,
            ];
        });

        const header = ['Ref', 'Code', 'Item', 'InvoiceNo', 'ChassisNo', 'VehicleColor', 'VehicleBrand', 'GiftLabel', 'Customer', 'Qty', 'Status', 'Urgency', 'TotalStock', 'AlertReason', 'ExpectedStockDate'];
        const csvContent = [header, ...rows]
            .map((line) => line.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(','))
            .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `non-moving-${queueType}-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const updateAlertReason = (pendingId: string, value: string) => {
        setAlertNotes((prev) => ({
            ...prev,
            [pendingId]: {
                reason: value,
                eta: prev[pendingId]?.eta ?? '',
            },
        }));
    };

    const updateAlertEta = (pendingId: string, value: string) => {
        setAlertNotes((prev) => ({
            ...prev,
            [pendingId]: {
                reason: prev[pendingId]?.reason ?? '',
                eta: value,
            },
        }));
    };

    return (
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
            <h4 className="text-base font-semibold text-zinc-900">สินค้าคงค้างคลังไม่เคลื่อนไหว</h4>
            <p className="text-sm text-zinc-600 mt-1">
                เลือกประเภทงานค้างเพื่อไปตรวจสอบสต๊อก ถ้าพอให้ตัดสต๊อก-ส่งมอบ-ปิดงาน ถ้าไม่พอให้แจ้งเตือนและรอของเข้า
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => setQueueType('gift')}
                    className={`rounded-xl border px-3 py-2 text-sm ${queueType === 'gift'
                        ? 'border-orange-400 bg-orange-50 text-zinc-900'
                        : 'border-zinc-300 text-zinc-700'
                        }`}
                >
                    ของแถมค้าง ({giftCount})
                </button>
                <button
                    type="button"
                    onClick={() => setQueueType('spare')}
                    className={`rounded-xl border px-3 py-2 text-sm ${queueType === 'spare'
                        ? 'border-orange-400 bg-orange-50 text-zinc-900'
                        : 'border-zinc-300 text-zinc-700'
                        }`}
                >
                    อะไหล่ค้าง ({spareCount})
                </button>
                <button
                    type="button"
                    onClick={exportCsv}
                    className="rounded-xl border border-zinc-300 text-zinc-700 px-3 py-2 text-sm"
                >
                    Export CSV
                </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
                {[
                    { key: 'all', label: 'ทุกระดับ' },
                    { key: 'critical', label: 'เร่งด่วนมาก' },
                    { key: 'high', label: 'เร่งด่วน' },
                    { key: 'medium', label: 'ปานกลาง' },
                    { key: 'normal', label: 'ปกติ' },
                ].map((item) => (
                    <button
                        key={item.key}
                        type="button"
                        onClick={() => setUrgencyFilter(item.key as UrgencyFilter)}
                        className={`rounded-full border px-3 py-1 text-xs ${urgencyFilter === item.key
                            ? 'border-zinc-900 bg-zinc-900 text-white'
                            : 'border-zinc-300 text-zinc-700'
                            }`}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            <div className="mt-4 relative">
                <TbSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="ค้นหา ref / รหัส / รายการ / ลูกค้า / สถานะ"
                    className="w-full rounded-xl border border-zinc-300 pl-9 pr-3 py-2 text-sm"
                />
            </div>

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
                {filteredRecords.length === 0 && (
                    <div className="rounded-xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-500">
                        ไม่พบรายการค้างในประเภทนี้
                    </div>
                )}

                {filteredRecords.map((job) => {
                    const target = products.find((item) => item.id === job.productId);
                    const totalStock = (target?.premiumStock ?? 0) + (target?.normalStock ?? 0);
                    const hasEnoughStock = totalStock >= job.qty;
                    const urgency = getUrgency(job);
                    const note = alertNotes[job.id] ?? { reason: job.alertReason ?? '', eta: job.expectedStockDate ?? '' };

                    return (
                        <div key={job.id} className="rounded-xl border border-zinc-200 p-4 space-y-3">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-zinc-900">
                                        {job.ref} • {job.customer || 'ไม่ระบุลูกค้า'}
                                    </p>
                                    <p className="text-xs text-zinc-500 mt-1">
                                        {job.code} • {job.item} • {job.qty} ชิ้น • สถานะ: {job.status}
                                    </p>
                                    <p className="text-[11px] text-zinc-500 mt-1">
                                        ใบกำกับ: {job.invoiceNo || '-'} • เลขถัง: {job.chassisNo || '-'} • สี/ยี่ห้อ: {job.vehicleColor || '-'} / {job.vehicleBrand || '-'} • ของแถม: {job.giftLabel || '-'}
                                    </p>
                                </div>
                                <span className="inline-flex items-center rounded-full bg-zinc-100 text-zinc-700 px-2.5 py-1 text-xs">
                                    <TbTrendingDown size={13} className="mr-1" /> ค้างไม่เคลื่อนไหว
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs ${urgency.className}`}>
                                    {urgency.label}
                                </span>
                                <span className="text-xs text-zinc-500">กำหนดส่ง: {job.due}</span>
                            </div>

                            <div className="rounded-lg bg-zinc-50 border border-zinc-200 px-3 py-2 text-xs text-zinc-600 flex flex-wrap items-center gap-3">
                                <span>สต๊อกของแถม: <strong>{target?.premiumStock ?? 0}</strong></span>
                                <span>สต๊อกปกติ: <strong>{target?.normalStock ?? 0}</strong></span>
                                <span>รวม: <strong>{totalStock}</strong></span>
                                <span className={hasEnoughStock ? 'text-emerald-700' : 'text-red-600'}>
                                    {hasEnoughStock ? 'สต๊อกพอสำหรับส่งมอบ' : 'สต๊อกไม่พอ'}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                <input
                                    type="text"
                                    value={note.reason}
                                    onChange={(e) => updateAlertReason(job.id, e.target.value)}
                                    placeholder="เหตุผลที่สต๊อกไม่พอ"
                                    className="md:col-span-2 rounded-xl border border-zinc-300 px-3 py-2 text-xs"
                                />
                                <input
                                    type="date"
                                    value={note.eta}
                                    onChange={(e) => updateAlertEta(job.id, e.target.value)}
                                    className="rounded-xl border border-zinc-300 px-3 py-2 text-xs"
                                />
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
                                    ไปตรวจสอบ / เช็กสต๊อก
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const result = onCloseWithStock(job.id);
                                        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
                                    }}
                                    disabled={!hasEnoughStock}
                                    className="rounded-xl bg-orange-500 text-white px-3 py-2 text-xs hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    สต๊อกพอ: ตัดสต๊อก + ส่งมอบ + ปิดงาน
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!note.reason.trim()) {
                                            setMessage({ type: 'warning', text: 'กรุณาระบุเหตุผลก่อนแจ้งเตือน' });
                                            return;
                                        }

                                        const result = onMarkWaiting(job.id, {
                                            reason: note.reason,
                                            expectedStockDate: note.eta,
                                        });
                                        const etaText = note.eta ? `, คาดว่าของเข้าวันที่ ${note.eta}` : '';
                                        setMessage({
                                            type: 'warning',
                                            text: result.ok
                                                ? `แจ้งเตือนแล้ว: ${result.message} | เหตุผล: ${note.reason}${etaText}`
                                                : result.message,
                                        });
                                    }}
                                    className="rounded-xl border border-red-300 text-red-700 px-3 py-2 text-xs inline-flex items-center gap-1"
                                >
                                    <TbTools size={13} /> สต๊อกไม่พอ: แจ้งเตือน
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default NonMovingSection;
