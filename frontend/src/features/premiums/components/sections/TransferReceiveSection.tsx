import { useEffect, useMemo, useState } from 'react';
import { TbAlertTriangle, TbCircleCheck } from 'react-icons/tb';
import type { GiftProduct, TransferRecord } from '../types';

interface TransferReceiveSectionProps {
    products: GiftProduct[];
    transferRecords: TransferRecord[];
    onCreateTransfer: (payload: {
        productId: number;
        qty: number;
        stockType: 'premium' | 'normal';
        fromBranch: string;
        fromWarehouse: string;
        toBranch: string;
        toWarehouse: string;
        requestBy: string;
        approvedBy?: string;
        carrier?: string;
        expectedReceiveDate?: string;
        note?: string;
        invoiceNo?: string;
        chassisNo?: string;
        vehicleColor?: string;
        vehicleBrand?: string;
        giftLabel?: string;
    }) => { ok: boolean; message: string };
    onMarkInTransit: (payload: { transferId: string; carrier?: string }) => { ok: boolean; message: string };
    onReceiveTransfer: (payload: { transferId: string; receiveBy: string; receiveNote?: string }) => { ok: boolean; message: string };
    onCancelTransfer: (payload: { transferId: string; reason?: string }) => { ok: boolean; message: string };
}

const statusClassMap: Record<TransferRecord['status'], string> = {
    รอโอน: 'bg-zinc-100 text-zinc-700',
    ระหว่างทาง: 'bg-amber-100 text-amber-700',
    รับโอนแล้ว: 'bg-emerald-100 text-emerald-700',
    ยกเลิก: 'bg-red-100 text-red-700',
};

const TransferReceiveSection = ({
    products,
    transferRecords,
    onCreateTransfer,
    onMarkInTransit,
    onReceiveTransfer,
    onCancelTransfer,
}: TransferReceiveSectionProps) => {
    const [productId, setProductId] = useState<number>(products[0]?.id ?? 0);
    const [qty, setQty] = useState<number>(1);
    const [stockType, setStockType] = useState<'premium' | 'normal'>('premium');
    const [fromBranch, setFromBranch] = useState<string>('สำนักงานใหญ่');
    const [fromWarehouse, setFromWarehouse] = useState<string>('คลังหลัก A');
    const [toBranch, setToBranch] = useState<string>('สาขาบางนา');
    const [toWarehouse, setToWarehouse] = useState<string>('คลังปลายทาง B');
    const [requestBy, setRequestBy] = useState<string>('');
    const [approvedBy, setApprovedBy] = useState<string>('');
    const [carrier, setCarrier] = useState<string>('');
    const [expectedReceiveDate, setExpectedReceiveDate] = useState<string>('');
    const [note, setNote] = useState<string>('');
    const [invoiceNo, setInvoiceNo] = useState<string>('');
    const [chassisNo, setChassisNo] = useState<string>('');
    const [vehicleColor, setVehicleColor] = useState<string>('');
    const [vehicleBrand, setVehicleBrand] = useState<string>('');
    const [giftLabel, setGiftLabel] = useState<string>('');

    const [keyword, setKeyword] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<'ทั้งหมด' | TransferRecord['status']>('ทั้งหมด');
    const [receiveByMap, setReceiveByMap] = useState<Record<string, string>>({});
    const [receiveNoteMap, setReceiveNoteMap] = useState<Record<string, string>>({});
    const [message, setMessage] = useState<{ type: 'success' | 'warning'; text: string } | null>(null);

    const selectedProduct = products.find((item) => item.id === productId);
    const stockValue = stockType === 'premium' ? selectedProduct?.premiumStock ?? 0 : selectedProduct?.normalStock ?? 0;

    useEffect(() => {
        if (products.length === 0) return;
        if (products.some((item) => item.id === productId)) return;
        setProductId(products[0]!.id);
    }, [productId, products]);

    const filteredRecords = useMemo(() => {
        const q = keyword.trim().toLowerCase();
        return transferRecords.filter((row) => {
            const matchStatus = statusFilter === 'ทั้งหมด' || row.status === statusFilter;
            if (!matchStatus) return false;
            if (!q) return true;
            return row.transferNo.toLowerCase().includes(q)
                || row.documentRef.toLowerCase().includes(q)
                || row.code.toLowerCase().includes(q)
                || row.item.toLowerCase().includes(q)
                || (row.invoiceNo || '').toLowerCase().includes(q)
                || (row.chassisNo || '').toLowerCase().includes(q)
                || (row.vehicleColor || '').toLowerCase().includes(q)
                || (row.vehicleBrand || '').toLowerCase().includes(q)
                || (row.giftLabel || '').toLowerCase().includes(q)
                || row.fromBranch.toLowerCase().includes(q)
                || row.toBranch.toLowerCase().includes(q)
                || row.status.toLowerCase().includes(q);
        });
    }, [keyword, statusFilter, transferRecords]);

    const inTransitRecords = useMemo(
        () => filteredRecords.filter((row) => row.status === 'ระหว่างทาง'),
        [filteredRecords]
    );

    const exportInterWarehouse = () => {
        if (filteredRecords.length === 0) return;

        const header = [
            'TransferNo',
            'DocumentRef',
            'InvoiceNo',
            'ChassisNo',
            'VehicleColor',
            'VehicleBrand',
            'GiftLabel',
            'Code',
            'Item',
            'Qty',
            'StockType',
            'FromBranch',
            'FromWarehouse',
            'ToBranch',
            'ToWarehouse',
            'RequestBy',
            'Carrier',
            'Status',
            'ExpectedReceiveDate',
            'CreatedAt',
            'ShippedAt',
            'ReceivedAt',
        ];

        const body = filteredRecords.map((row) => [
            row.transferNo,
            row.documentRef,
            row.invoiceNo || '',
            row.chassisNo || '',
            row.vehicleColor || '',
            row.vehicleBrand || '',
            row.giftLabel || '',
            row.code,
            row.item,
            String(row.qty),
            row.stockType,
            row.fromBranch,
            row.fromWarehouse,
            row.toBranch,
            row.toWarehouse,
            row.requestBy,
            row.carrier || '',
            row.status,
            row.expectedReceiveDate || '',
            row.createdAt,
            row.shippedAt || '',
            row.receivedAt || '',
        ]);

        const csv = [header, ...body]
            .map((line) => line.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(','))
            .join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `inter-warehouse-transfer-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const summary = useMemo(() => ({
        total: transferRecords.length,
        waiting: transferRecords.filter((row) => row.status === 'รอโอน').length,
        inTransit: transferRecords.filter((row) => row.status === 'ระหว่างทาง').length,
        received: transferRecords.filter((row) => row.status === 'รับโอนแล้ว').length,
    }), [transferRecords]);

    const handleCreate = () => {
        if (!selectedProduct || qty <= 0) return;

        const result = onCreateTransfer({
            productId: selectedProduct.id,
            qty,
            stockType,
            fromBranch,
            fromWarehouse,
            toBranch,
            toWarehouse,
            requestBy,
            approvedBy,
            carrier,
            expectedReceiveDate,
            note,
            invoiceNo,
            chassisNo,
            vehicleColor,
            vehicleBrand,
            giftLabel,
        });

        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
        if (result.ok) {
            setQty(1);
            setRequestBy('');
            setApprovedBy('');
            setCarrier('');
            setExpectedReceiveDate('');
            setNote('');
            setInvoiceNo('');
            setChassisNo('');
            setVehicleColor('');
            setVehicleBrand('');
            setGiftLabel('');
        }
    };

    return (
        <div className="space-y-4">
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

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-4">
                <h4 className="text-base font-semibold text-zinc-900">บันทึกโอนย้ายสินค้า (ละเอียด)</h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2">
                        <label className="text-xs text-zinc-600">สินค้า</label>
                        <select
                            value={productId}
                            onChange={(e) => setProductId(Number(e.target.value))}
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        >
                            {products.map((item) => (
                                <option key={item.id} value={item.id}>{item.code} - {item.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">จำนวนโอน</label>
                        <input
                            type="number"
                            min={1}
                            value={qty}
                            onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600 flex flex-wrap gap-3">
                    <span>สต็อกของแถม: <strong>{selectedProduct?.premiumStock ?? 0}</strong></span>
                    <span>สต็อกปกติ: <strong>{selectedProduct?.normalStock ?? 0}</strong></span>
                    <span>ใช้โอนจาก: <strong>{stockType === 'premium' ? 'ของแถม' : 'สต็อกปกติ'}</strong></span>
                    <span>คงเหลือประเภทที่เลือก: <strong>{stockValue}</strong></span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div>
                        <label className="text-xs text-zinc-600">ประเภทสต็อกที่โอน</label>
                        <select
                            value={stockType}
                            onChange={(e) => setStockType(e.target.value as 'premium' | 'normal')}
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        >
                            <option value="premium">ของแถม</option>
                            <option value="normal">สต็อกปกติ</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">สาขาต้นทาง</label>
                        <input
                            type="text"
                            value={fromBranch}
                            onChange={(e) => setFromBranch(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">คลังต้นทาง</label>
                        <input
                            type="text"
                            value={fromWarehouse}
                            onChange={(e) => setFromWarehouse(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">ผู้ขอโอน</label>
                        <input
                            type="text"
                            value={requestBy}
                            onChange={(e) => setRequestBy(e.target.value)}
                            placeholder="ชื่อผู้ขอโอน"
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div>
                        <label className="text-xs text-zinc-600">สาขาปลายทาง</label>
                        <input
                            type="text"
                            value={toBranch}
                            onChange={(e) => setToBranch(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">คลังปลายทาง</label>
                        <input
                            type="text"
                            value={toWarehouse}
                            onChange={(e) => setToWarehouse(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">ผู้อนุมัติ</label>
                        <input
                            type="text"
                            value={approvedBy}
                            onChange={(e) => setApprovedBy(e.target.value)}
                            placeholder="ชื่อผู้อนุมัติ"
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">ผู้ขนส่ง / รถส่ง</label>
                        <input
                            type="text"
                            value={carrier}
                            onChange={(e) => setCarrier(e.target.value)}
                            placeholder="เช่น รถตู้ 2กข-1234"
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                        <label className="text-xs text-zinc-600">กำหนดรับโอน (ETA)</label>
                        <input
                            type="date"
                            value={expectedReceiveDate}
                            onChange={(e) => setExpectedReceiveDate(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">หมายเหตุใบโอน</label>
                        <input
                            type="text"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="เช่น โอนเติมสต็อกเร่งด่วน"
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    <div>
                        <label className="text-xs text-zinc-600">เลขที่ใบกำกับ</label>
                        <input
                            type="text"
                            value={invoiceNo}
                            onChange={(e) => setInvoiceNo(e.target.value)}
                            placeholder="เช่น INV-2026-0001"
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">เลขถัง</label>
                        <input
                            type="text"
                            value={chassisNo}
                            onChange={(e) => setChassisNo(e.target.value)}
                            placeholder="เช่น MH1JK..."
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">สีรถ</label>
                        <input
                            type="text"
                            value={vehicleColor}
                            onChange={(e) => setVehicleColor(e.target.value)}
                            placeholder="เช่น ดำด้าน"
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">ยี่ห้อ</label>
                        <input
                            type="text"
                            value={vehicleBrand}
                            onChange={(e) => setVehicleBrand(e.target.value)}
                            placeholder="เช่น Yamaha"
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">ของแถม</label>
                        <input
                            type="text"
                            value={giftLabel}
                            onChange={(e) => setGiftLabel(e.target.value)}
                            placeholder="เช่น เสื้อกันฝน"
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleCreate}
                    disabled={!selectedProduct}
                    className="rounded-xl bg-orange-500 text-white px-4 py-2 text-sm hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    สร้างใบโอนย้าย
                </button>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div className="rounded-xl border border-zinc-200 px-3 py-2 bg-zinc-50">ทั้งหมด <strong className="text-zinc-900">{summary.total}</strong></div>
                    <div className="rounded-xl border border-zinc-200 px-3 py-2 bg-zinc-50">รอโอน <strong className="text-zinc-900">{summary.waiting}</strong></div>
                    <div className="rounded-xl border border-zinc-200 px-3 py-2 bg-zinc-50">ระหว่างทาง <strong className="text-zinc-900">{summary.inTransit}</strong></div>
                    <div className="rounded-xl border border-zinc-200 px-3 py-2 bg-zinc-50">รับโอนแล้ว <strong className="text-zinc-900">{summary.received}</strong></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2">
                        <label className="text-xs text-zinc-600">ค้นหารายการ</label>
                        <input
                            type="text"
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                            placeholder="เลขใบโอน / รหัส / รายการ / สาขา"
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-zinc-600">สถานะ</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value as 'ทั้งหมด' | TransferRecord['status'])}
                            className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                        >
                            <option value="ทั้งหมด">ทั้งหมด</option>
                            <option value="รอโอน">รอโอน</option>
                            <option value="ระหว่างทาง">ระหว่างทาง</option>
                            <option value="รับโอนแล้ว">รับโอนแล้ว</option>
                            <option value="ยกเลิก">ยกเลิก</option>
                        </select>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
                    <span>สอบถามสินค้าระหว่างทาง: พบ {inTransitRecords.length} รายการ</span>
                    <button
                        type="button"
                        onClick={exportInterWarehouse}
                        disabled={filteredRecords.length === 0}
                        className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs text-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        Export สินค้าระหว่างคลัง
                    </button>
                </div>

                {inTransitRecords.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                        <p className="text-xs font-semibold text-amber-800">รายการระหว่างทาง</p>
                        <div className="mt-2 space-y-1.5 text-xs text-zinc-700">
                            {inTransitRecords.map((row) => (
                                <div key={`transit-${row.id}`}>
                                    {row.transferNo} • {row.code} {row.item} • {row.qty} ชิ้น • {row.fromBranch} {'->'} {row.toBranch} • เลขถัง {row.chassisNo || '-'} • ใบกำกับ {row.invoiceNo || '-'}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="space-y-3">
                    {filteredRecords.length === 0 && (
                        <div className="rounded-xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-500">
                            ยังไม่มีรายการโอนย้ายตามเงื่อนไขที่เลือก
                        </div>
                    )}

                    {filteredRecords.map((row) => (
                        <div key={row.id} className="rounded-xl border border-zinc-200 p-4 space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-zinc-900">{row.transferNo} - {row.code} {row.item}</p>
                                    <p className="text-xs text-zinc-500 mt-1">เลขเอกสารอ้างอิง: {row.documentRef}</p>
                                    <p className="text-xs text-zinc-500 mt-1">
                                        {row.fromBranch} / {row.fromWarehouse} {'->'} {row.toBranch} / {row.toWarehouse}
                                    </p>
                                    <p className="text-[11px] text-zinc-500 mt-1">
                                        ใบกำกับ: {row.invoiceNo || '-'} • เลขถัง: {row.chassisNo || '-'} • สี/ยี่ห้อ: {row.vehicleColor || '-'} / {row.vehicleBrand || '-'} • ของแถม: {row.giftLabel || '-'}
                                    </p>
                                </div>
                                <span className={`text-xs px-2.5 py-1 rounded-full ${statusClassMap[row.status]}`}>{row.status}</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs text-zinc-600">
                                <div>จำนวนโอน: <strong className="text-zinc-900">{row.qty}</strong></div>
                                <div>ประเภทสต็อก: <strong className="text-zinc-900">{row.stockType === 'premium' ? 'ของแถม' : 'ปกติ'}</strong></div>
                                <div>ผู้ขอโอน: <strong className="text-zinc-900">{row.requestBy}</strong></div>
                                <div>ผู้อนุมัติ: <strong className="text-zinc-900">{row.approvedBy || '-'}</strong></div>
                                <div>ขนส่ง: <strong className="text-zinc-900">{row.carrier || '-'}</strong></div>
                                <div>ETA: <strong className="text-zinc-900">{row.expectedReceiveDate || '-'}</strong></div>
                                <div>สร้างเมื่อ: <strong className="text-zinc-900">{new Date(row.createdAt).toLocaleString('th-TH')}</strong></div>
                                <div>รับโอนเมื่อ: <strong className="text-zinc-900">{row.receivedAt ? new Date(row.receivedAt).toLocaleString('th-TH') : '-'}</strong></div>
                            </div>

                            {row.note && (
                                <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700">
                                    หมายเหตุใบโอน: {row.note}
                                </div>
                            )}

                            {(row.status === 'รอโอน' || row.status === 'ระหว่างทาง') && (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                    <input
                                        type="text"
                                        value={receiveByMap[row.id] ?? ''}
                                        onChange={(e) => setReceiveByMap((prev) => ({ ...prev, [row.id]: e.target.value }))}
                                        placeholder="ผู้รับโอน"
                                        className="rounded-lg border border-zinc-200 px-3 py-2 text-xs"
                                    />
                                    <input
                                        type="text"
                                        value={receiveNoteMap[row.id] ?? ''}
                                        onChange={(e) => setReceiveNoteMap((prev) => ({ ...prev, [row.id]: e.target.value }))}
                                        placeholder="หมายเหตุรับโอน"
                                        className="rounded-lg border border-zinc-200 px-3 py-2 text-xs"
                                    />
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const result = onMarkInTransit({ transferId: row.id, carrier: row.carrier });
                                                setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
                                            }}
                                            disabled={row.status !== 'รอโอน'}
                                            className="rounded-lg border border-zinc-300 px-3 py-2 text-xs text-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed"
                                        >
                                            ยืนยันจัดส่ง
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const result = onReceiveTransfer({
                                                    transferId: row.id,
                                                    receiveBy: receiveByMap[row.id] ?? '',
                                                    receiveNote: receiveNoteMap[row.id] ?? '',
                                                });
                                                setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
                                            }}
                                            className="rounded-lg bg-orange-500 px-3 py-2 text-xs text-white hover:bg-orange-600"
                                        >
                                            รับโอนเข้าคลัง
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const result = onCancelTransfer({ transferId: row.id, reason: 'ยกเลิกจากหน้าจอโอนย้าย' });
                                                setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
                                            }}
                                            className="rounded-lg border border-red-300 px-3 py-2 text-xs text-red-700"
                                        >
                                            ยกเลิกรายการ
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default TransferReceiveSection;
