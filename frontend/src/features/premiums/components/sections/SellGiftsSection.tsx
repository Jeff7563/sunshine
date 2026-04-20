import { useMemo, useState } from 'react';
import {
    TbAlertTriangle,
    TbCircleCheck,
    TbDiscount,
    TbEdit,
    TbListDetails,
    TbSearch,
    TbX,
} from 'react-icons/tb';
import * as XLSX from 'xlsx';
import type { ArrangedRecord, GiftChangeRecord, GiftProduct, SaleRecord, SupplierReturnRecord } from '../types';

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
    arrangedRecords: ArrangedRecord[];
    giftChangeRecords: GiftChangeRecord[];
    supplierReturnRecords: SupplierReturnRecord[];
    onSubmitSale: (payload: {
        productId: number;
        qty: number;
        customer: string;
        saleChannel: 'front-store' | 'general';
        invoiceNo?: string;
        chassisNo?: string;
        vehicleColor?: string;
        vehicleBrand?: string;
        giftLabel?: string;
    }) => { ok: boolean; message: string };
    onCreatePending: (payload: {
        productId: number;
        qty: number;
        customer: string;
        saleChannel: 'front-store' | 'general';
        invoiceNo?: string;
        chassisNo?: string;
        vehicleColor?: string;
        vehicleBrand?: string;
        giftLabel?: string;
    }) => { ok: boolean; message: string };
    onAdjustStock: (payload: {
        productId: number;
        amount: number;
        mode: 'increase' | 'decrease';
        stockType: 'premium' | 'normal';
        reason?: string;
    }) => { ok: boolean; message: string };
    onReceiveStock: (payload: {
        productId: number;
        qty: number;
        stockType: 'premium' | 'normal';
        receiveType: 'manual' | 'invoice' | 'import';
        invoiceNo?: string;
        supplier?: string;
    }) => { ok: boolean; message: string };
    onRecordPrepared: (payload: {
        productId: number;
        qty: number;
        arrangedBy: string;
        note?: string;
        invoiceNo?: string;
        chassisNo?: string;
        vehicleColor?: string;
        vehicleBrand?: string;
        giftLabel?: string;
    }) => { ok: boolean; message: string };
    onRecordGiftChange: (payload: {
        fromProductId: number;
        toProductId: number;
        qty: number;
        changedBy: string;
        reason?: string;
        invoiceNo?: string;
        chassisNo?: string;
        vehicleColor?: string;
        vehicleBrand?: string;
        giftLabel?: string;
    }) => { ok: boolean; message: string };
    onSupplierReturn: (payload: {
        productId: number;
        qty: number;
        stockType: 'premium' | 'normal';
        supplier: string;
        reason: string;
        invoiceNo?: string;
        chassisNo?: string;
        vehicleColor?: string;
        vehicleBrand?: string;
        giftLabel?: string;
    }) => { ok: boolean; message: string };
}

const SellGiftsSection = ({
    products,
    recentSales,
    arrangedRecords,
    giftChangeRecords,
    supplierReturnRecords,
    onSubmitSale,
    onCreatePending,
    onAdjustStock,
    onReceiveStock,
    onRecordPrepared,
    onRecordGiftChange,
    onSupplierReturn,
}: SellGiftsSectionProps) => {
    const [productId, setProductId] = useState<number>(products[0]?.id ?? 0);
    const [qty, setQty] = useState<number>(1);
    const [customer, setCustomer] = useState<string>('');
    const [saleChannel, setSaleChannel] = useState<'front-store' | 'general'>('front-store');
    const [saleInvoiceNo, setSaleInvoiceNo] = useState<string>('');
    const [chassisNo, setChassisNo] = useState<string>('');
    const [vehicleColor, setVehicleColor] = useState<string>('');
    const [vehicleBrand, setVehicleBrand] = useState<string>('');
    const [giftLabel, setGiftLabel] = useState<string>('');
    const [note, setNote] = useState<string>('');
    const [message, setMessage] = useState<{ type: 'success' | 'warning'; text: string } | null>(null);
    const [adjustAmount, setAdjustAmount] = useState<number>(1);
    const [adjustMode, setAdjustMode] = useState<'increase' | 'decrease'>('increase');
    const [adjustStockType, setAdjustStockType] = useState<'premium' | 'normal'>('premium');
    const [adjustReason, setAdjustReason] = useState<string>('');
    const [receiveQty, setReceiveQty] = useState<number>(1);
    const [receiveStockType, setReceiveStockType] = useState<'premium' | 'normal'>('premium');
    const [receiveType, setReceiveType] = useState<'manual' | 'invoice'>('manual');
    const [invoiceNo, setInvoiceNo] = useState<string>('');
    const [supplier, setSupplier] = useState<string>('');
    const [arrangedQty, setArrangedQty] = useState<number>(1);
    const [arrangedBy, setArrangedBy] = useState<string>('');
    const [arrangedNote, setArrangedNote] = useState<string>('');
    const [changeFromProductId, setChangeFromProductId] = useState<number>(products[0]?.id ?? 0);
    const [changeToProductId, setChangeToProductId] = useState<number>(products[1]?.id ?? products[0]?.id ?? 0);
    const [changeQty, setChangeQty] = useState<number>(1);
    const [changeBy, setChangeBy] = useState<string>('');
    const [changeReason, setChangeReason] = useState<string>('');
    const [returnProductId, setReturnProductId] = useState<number>(products[0]?.id ?? 0);
    const [returnQty, setReturnQty] = useState<number>(1);
    const [returnStockType, setReturnStockType] = useState<'premium' | 'normal'>('premium');
    const [returnSupplier, setReturnSupplier] = useState<string>('');
    const [returnReason, setReturnReason] = useState<string>('');

    /* promotion popup state */
    const [showPromo, setShowPromo] = useState(false);
    const [selectedPromos, setSelectedPromos] = useState<number[]>([]);
    const [stockSearchTerm, setStockSearchTerm] = useState<string>('');

    const selectedProduct = products.find((item) => item.id === productId);
    const totalStock = (selectedProduct?.premiumStock ?? 0) + (selectedProduct?.normalStock ?? 0);
    const hasEnoughStock = totalStock >= qty;

    const filteredStockRows = useMemo(() => {
        const keyword = stockSearchTerm.trim().toLowerCase();
        if (!keyword) return products;
        return products.filter((item) =>
            item.code.toLowerCase().includes(keyword) || item.name.toLowerCase().includes(keyword)
        );
    }, [products, stockSearchTerm]);

    const togglePromo = (id: number) =>
        setSelectedPromos((prev) =>
            prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
        );

    const handleReset = () => {
        setQty(1);
        setCustomer('');
        setSaleChannel('front-store');
        setSaleInvoiceNo('');
        setChassisNo('');
        setVehicleColor('');
        setVehicleBrand('');
        setGiftLabel('');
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
        const result = onSubmitSale({
            productId: selectedProduct.id,
            qty,
            customer,
            saleChannel,
            invoiceNo: saleInvoiceNo,
            chassisNo,
            vehicleColor,
            vehicleBrand,
            giftLabel,
        });
        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
        if (result.ok) {
            setQty(1);
            setCustomer('');
            setSaleInvoiceNo('');
            setChassisNo('');
            setVehicleColor('');
            setVehicleBrand('');
            setGiftLabel('');
            setNote('');
        }
        setShowPromo(false);
    };

    const handleCreatePending = () => {
        if (!selectedProduct || qty <= 0) return;
        const result = onCreatePending({
            productId: selectedProduct.id,
            qty,
            customer,
            saleChannel,
            invoiceNo: saleInvoiceNo,
            chassisNo,
            vehicleColor,
            vehicleBrand,
            giftLabel,
        });
        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
        if (result.ok) {
            setQty(1);
            setCustomer('');
            setSaleInvoiceNo('');
            setChassisNo('');
            setVehicleColor('');
            setVehicleBrand('');
            setGiftLabel('');
            setNote('');
        }
    };

    const handleAdjustStock = () => {
        if (!selectedProduct || adjustAmount <= 0) return;
        const result = onAdjustStock({
            productId: selectedProduct.id,
            amount: adjustAmount,
            mode: adjustMode,
            stockType: adjustStockType,
            reason: adjustReason,
        });
        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
        if (result.ok) {
            setAdjustAmount(1);
            setAdjustReason('');
        }
    };

    const handleReceiveStock = () => {
        if (!selectedProduct || receiveQty <= 0) return;

        const result = onReceiveStock({
            productId: selectedProduct.id,
            qty: receiveQty,
            stockType: receiveStockType,
            receiveType,
            invoiceNo: receiveType === 'invoice' ? invoiceNo : undefined,
            supplier,
        });

        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
        if (result.ok) {
            setReceiveQty(1);
            setInvoiceNo('');
            setSupplier('');
        }
    };

    const handleImportExcel = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        try {
            const buffer = await file.arrayBuffer();
            const workbook = XLSX.read(buffer, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            if (!firstSheetName) {
                setMessage({ type: 'warning', text: 'ไม่พบชีตในไฟล์ที่นำเข้า' });
                return;
            }

            const worksheet = workbook.Sheets[firstSheetName];
            if (!worksheet) {
                setMessage({ type: 'warning', text: 'ไม่พบข้อมูลชีตในไฟล์ที่นำเข้า' });
                return;
            }
            const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });

            if (rows.length === 0) {
                setMessage({ type: 'warning', text: 'ไฟล์นำเข้าไม่มีข้อมูล' });
                return;
            }

            let success = 0;
            let failed = 0;

            rows.forEach((row) => {
                const codeRaw = String(
                    row.code
                    ?? row.Code
                    ?? row.productCode
                    ?? row.ProductCode
                    ?? row['รหัสสินค้า']
                    ?? ''
                ).trim();

                const qtyRaw = Number(
                    row.qty
                    ?? row.Qty
                    ?? row.quantity
                    ?? row.Quantity
                    ?? row['จำนวน']
                    ?? 0
                );

                const stockTypeRaw = String(
                    row.stockType
                    ?? row.StockType
                    ?? row['ประเภทสต็อก']
                    ?? 'premium'
                ).toLowerCase().trim();

                const invoiceRaw = String(row.invoiceNo ?? row.InvoiceNo ?? row['เลขที่ใบกำกับ'] ?? '').trim();
                const supplierRaw = String(row.supplier ?? row.Supplier ?? row['ผู้จำหน่าย'] ?? '').trim();

                const matchedProduct = products.find((item) => item.code.toLowerCase() === codeRaw.toLowerCase());
                const parsedStockType: 'premium' | 'normal' = stockTypeRaw === 'normal' || stockTypeRaw === 'ปกติ'
                    ? 'normal'
                    : 'premium';

                if (!matchedProduct || qtyRaw <= 0 || Number.isNaN(qtyRaw)) {
                    failed += 1;
                    return;
                }

                const result = onReceiveStock({
                    productId: matchedProduct.id,
                    qty: qtyRaw,
                    stockType: parsedStockType,
                    receiveType: 'import',
                    invoiceNo: invoiceRaw || undefined,
                    supplier: supplierRaw || undefined,
                });

                if (result.ok) {
                    success += 1;
                } else {
                    failed += 1;
                }
            });

            setMessage({
                type: failed === 0 ? 'success' : 'warning',
                text: `นำเข้าไฟล์สำเร็จ ${success} รายการ${failed > 0 ? `, ไม่สำเร็จ ${failed} รายการ` : ''}`,
            });
        } catch {
            setMessage({ type: 'warning', text: 'นำเข้าไฟล์ไม่สำเร็จ กรุณาตรวจสอบรูปแบบไฟล์ Excel/CSV' });
        } finally {
            event.target.value = '';
        }
    };

    const handleRecordPrepared = () => {
        if (!selectedProduct || arrangedQty <= 0) return;

        const result = onRecordPrepared({
            productId: selectedProduct.id,
            qty: arrangedQty,
            arrangedBy,
            note: arrangedNote,
            invoiceNo: saleInvoiceNo,
            chassisNo,
            vehicleColor,
            vehicleBrand,
            giftLabel,
        });

        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
        if (result.ok) {
            setArrangedQty(1);
            setArrangedBy('');
            setArrangedNote('');
        }
    };

    const handleRecordGiftChange = () => {
        const result = onRecordGiftChange({
            fromProductId: changeFromProductId,
            toProductId: changeToProductId,
            qty: changeQty,
            changedBy: changeBy,
            reason: changeReason,
            invoiceNo: saleInvoiceNo,
            chassisNo,
            vehicleColor,
            vehicleBrand,
            giftLabel,
        });

        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
        if (result.ok) {
            setChangeQty(1);
            setChangeBy('');
            setChangeReason('');
        }
    };

    const handleSupplierReturn = () => {
        const result = onSupplierReturn({
            productId: returnProductId,
            qty: returnQty,
            stockType: returnStockType,
            supplier: returnSupplier,
            reason: returnReason,
            invoiceNo: saleInvoiceNo,
            chassisNo,
            vehicleColor,
            vehicleBrand,
            giftLabel,
        });

        setMessage({ type: result.ok ? 'success' : 'warning', text: result.message });
        if (result.ok) {
            setReturnQty(1);
            setReturnSupplier('');
            setReturnReason('');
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
                            <label className="text-sm font-semibold text-zinc-700">รูปแบบการขาย</label>
                            <select
                                value={saleChannel}
                                onChange={(e) => setSaleChannel(e.target.value as 'front-store' | 'general')}
                                className="mt-2 w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm"
                            >
                                <option value="front-store">ตัดขายหน้าร้าน</option>
                                <option value="general">ขายทั่วไป</option>
                            </select>
                        </div>
                        <div className="md:col-span-2 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2.5 text-xs text-zinc-700 flex items-center gap-2">
                            {saleChannel === 'front-store'
                                ? 'โหมดหน้าร้าน: เมื่อกดยืนยันขายจะตัดสต็อกทันที'
                                : 'โหมดทั่วไป: ขายตามรายการและตัดสต็อกตามจำนวนที่ระบุ'}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                        <div>
                            <label className="text-xs text-zinc-600">เลขที่ใบกำกับ</label>
                            <input
                                type="text"
                                value={saleInvoiceNo}
                                onChange={(e) => setSaleInvoiceNo(e.target.value)}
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
                                placeholder="เช่น Honda"
                                className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-zinc-600">ของแถม</label>
                            <input
                                type="text"
                                value={giftLabel}
                                onChange={(e) => setGiftLabel(e.target.value)}
                                placeholder="เช่น หมวกกันน็อก"
                                className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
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

                    <div className="rounded-xl border border-orange-200 bg-orange-50/40 p-4 space-y-3">
                        <p className="text-sm font-semibold text-zinc-800">ปรับปรุงสต็อกคงเหลือ / เพิ่ม - ลดได้</p>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <div>
                                <label className="text-xs text-zinc-600">ประเภทสต็อก</label>
                                <select
                                    value={adjustStockType}
                                    onChange={(e) => setAdjustStockType(e.target.value as 'premium' | 'normal')}
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                >
                                    <option value="premium">ของแถม</option>
                                    <option value="normal">สต็อกปกติ</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">การปรับ</label>
                                <select
                                    value={adjustMode}
                                    onChange={(e) => setAdjustMode(e.target.value as 'increase' | 'decrease')}
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                >
                                    <option value="increase">เพิ่มสต็อก</option>
                                    <option value="decrease">ลดสต็อก</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">จำนวน</label>
                                <input
                                    type="number"
                                    min={1}
                                    value={adjustAmount}
                                    onChange={(e) => setAdjustAmount(Math.max(1, Number(e.target.value) || 1))}
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">หมายเหตุ</label>
                                <input
                                    type="text"
                                    value={adjustReason}
                                    onChange={(e) => setAdjustReason(e.target.value)}
                                    placeholder="เช่น ปรับนับสต็อก"
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleAdjustStock}
                            disabled={!selectedProduct}
                            className="rounded-xl border border-orange-300 text-orange-700 px-4 py-2 text-sm hover:bg-orange-100 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            บันทึกปรับปรุงสต็อก
                        </button>
                    </div>

                    <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 space-y-3">
                        <p className="text-sm font-semibold text-zinc-800">บันทึกรับสินค้า / รับตามใบกำกับ / import Excel</p>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <div>
                                <label className="text-xs text-zinc-600">ประเภทการรับ</label>
                                <select
                                    value={receiveType}
                                    onChange={(e) => setReceiveType(e.target.value as 'manual' | 'invoice')}
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                >
                                    <option value="manual">รับสินค้า</option>
                                    <option value="invoice">รับตามใบกำกับ</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">ประเภทสต็อก</label>
                                <select
                                    value={receiveStockType}
                                    onChange={(e) => setReceiveStockType(e.target.value as 'premium' | 'normal')}
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                >
                                    <option value="premium">ของแถม</option>
                                    <option value="normal">สต็อกปกติ</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">จำนวนรับเข้า</label>
                                <input
                                    type="number"
                                    min={1}
                                    value={receiveQty}
                                    onChange={(e) => setReceiveQty(Math.max(1, Number(e.target.value) || 1))}
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">ผู้จำหน่าย</label>
                                <input
                                    type="text"
                                    value={supplier}
                                    onChange={(e) => setSupplier(e.target.value)}
                                    placeholder="ระบุผู้จำหน่าย"
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        {receiveType === 'invoice' && (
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
                        )}

                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={handleReceiveStock}
                                disabled={!selectedProduct}
                                className="rounded-xl bg-black text-white px-4 py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                บันทึกรับเข้า
                            </button>
                            <label className="rounded-xl border border-zinc-300 px-4 py-2 text-sm text-zinc-700 cursor-pointer hover:bg-zinc-100">
                                import Excel / CSV
                                <input
                                    type="file"
                                    accept=".xlsx,.xls,.csv"
                                    className="hidden"
                                    onChange={handleImportExcel}
                                />
                            </label>
                        </div>
                        <p className="text-[11px] text-zinc-500">
                            รูปแบบแนะนำคอลัมน์: code, qty, stockType, invoiceNo, supplier
                        </p>
                    </div>

                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
                        <p className="text-sm font-semibold text-zinc-800">บันทึกที่จัด</p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                                <label className="text-xs text-zinc-600">จำนวนที่จัด</label>
                                <input
                                    type="number"
                                    min={1}
                                    value={arrangedQty}
                                    onChange={(e) => setArrangedQty(Math.max(1, Number(e.target.value) || 1))}
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">ผู้จัด</label>
                                <input
                                    type="text"
                                    value={arrangedBy}
                                    onChange={(e) => setArrangedBy(e.target.value)}
                                    placeholder="ชื่อผู้จัด"
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">หมายเหตุการจัด</label>
                                <input
                                    type="text"
                                    value={arrangedNote}
                                    onChange={(e) => setArrangedNote(e.target.value)}
                                    placeholder="เช่น จัดลงกล่องพร้อมส่ง"
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleRecordPrepared}
                            disabled={!selectedProduct}
                            className="rounded-xl border border-emerald-300 text-emerald-700 px-4 py-2 text-sm hover:bg-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            บันทึกที่จัด
                        </button>
                    </div>

                    <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-3">
                        <p className="text-sm font-semibold text-zinc-800">บันทึกเปลี่ยนของแถม</p>
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                            <div>
                                <label className="text-xs text-zinc-600">สินค้าเดิม</label>
                                <select
                                    value={changeFromProductId}
                                    onChange={(e) => setChangeFromProductId(Number(e.target.value))}
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                >
                                    {products.map((item) => (
                                        <option key={`from-${item.id}`} value={item.id}>{item.code} - {item.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">สินค้าใหม่</label>
                                <select
                                    value={changeToProductId}
                                    onChange={(e) => setChangeToProductId(Number(e.target.value))}
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                >
                                    {products.map((item) => (
                                        <option key={`to-${item.id}`} value={item.id}>{item.code} - {item.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">จำนวนที่เปลี่ยน</label>
                                <input
                                    type="number"
                                    min={1}
                                    value={changeQty}
                                    onChange={(e) => setChangeQty(Math.max(1, Number(e.target.value) || 1))}
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">ผู้บันทึก</label>
                                <input
                                    type="text"
                                    value={changeBy}
                                    onChange={(e) => setChangeBy(e.target.value)}
                                    placeholder="ชื่อผู้บันทึก"
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">เหตุผล</label>
                                <input
                                    type="text"
                                    value={changeReason}
                                    onChange={(e) => setChangeReason(e.target.value)}
                                    placeholder="เช่น ลูกค้าขอเปลี่ยน"
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleRecordGiftChange}
                            className="rounded-xl border border-amber-300 text-amber-700 px-4 py-2 text-sm hover:bg-amber-100"
                        >
                            บันทึกเปลี่ยนของแถม
                        </button>
                    </div>

                    <div className="rounded-xl border border-red-200 bg-red-50/50 p-4 space-y-3">
                        <p className="text-sm font-semibold text-zinc-800">บันทึกคืนของผู้จำหน่าย / กรณีของมีปัญหา</p>
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                            <div>
                                <label className="text-xs text-zinc-600">สินค้า</label>
                                <select
                                    value={returnProductId}
                                    onChange={(e) => setReturnProductId(Number(e.target.value))}
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                >
                                    {products.map((item) => (
                                        <option key={`return-${item.id}`} value={item.id}>{item.code} - {item.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">ประเภทสต็อก</label>
                                <select
                                    value={returnStockType}
                                    onChange={(e) => setReturnStockType(e.target.value as 'premium' | 'normal')}
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                >
                                    <option value="premium">ของแถม</option>
                                    <option value="normal">สต็อกปกติ</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">จำนวนคืน</label>
                                <input
                                    type="number"
                                    min={1}
                                    value={returnQty}
                                    onChange={(e) => setReturnQty(Math.max(1, Number(e.target.value) || 1))}
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">ผู้จำหน่าย</label>
                                <input
                                    type="text"
                                    value={returnSupplier}
                                    onChange={(e) => setReturnSupplier(e.target.value)}
                                    placeholder="ชื่อผู้จำหน่าย"
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-600">เหตุผลของมีปัญหา</label>
                                <input
                                    type="text"
                                    value={returnReason}
                                    onChange={(e) => setReturnReason(e.target.value)}
                                    placeholder="เช่น ชำรุดจากโรงงาน"
                                    className="mt-1 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                                />
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleSupplierReturn}
                            className="rounded-xl border border-red-300 text-red-700 px-4 py-2 text-sm hover:bg-red-100"
                        >
                            บันทึกคืนผู้จำหน่าย
                        </button>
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
                                    <th className="text-left px-5 py-3 font-semibold">ใบกำกับ</th>
                                    <th className="text-left px-5 py-3 font-semibold">เลขถัง</th>
                                    <th className="text-left px-5 py-3 font-semibold">สี/ยี่ห้อ</th>
                                    <th className="text-left px-5 py-3 font-semibold">ของแถม</th>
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
                                        <td className="px-5 py-3 text-zinc-700">{row.invoiceNo || '-'}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.chassisNo || '-'}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.vehicleColor || '-'} / {row.vehicleBrand || '-'}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.giftLabel || '-'}</td>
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

            <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-100 bg-zinc-50/70 flex items-center justify-between gap-2">
                    <h4 className="text-base font-semibold text-zinc-800 flex items-center gap-2">
                        <TbListDetails className="text-zinc-700" size={16} /> สต็อกคงเหลือ
                    </h4>
                    <div className="relative w-full max-w-xs">
                        <TbSearch size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                        <input
                            type="text"
                            value={stockSearchTerm}
                            onChange={(e) => setStockSearchTerm(e.target.value)}
                            placeholder="ค้นหารหัส/ชื่อสินค้า"
                            className="w-full rounded-xl border border-zinc-300 pl-8 pr-3 py-1.5 text-xs"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="bg-zinc-50 text-zinc-500">
                            <tr>
                                <th className="text-left px-5 py-3 font-semibold">รหัส</th>
                                <th className="text-left px-5 py-3 font-semibold">รายการ</th>
                                <th className="text-left px-5 py-3 font-semibold">ของแถม</th>
                                <th className="text-left px-5 py-3 font-semibold">ปกติ</th>
                                <th className="text-left px-5 py-3 font-semibold">คงเหลือรวม</th>
                                <th className="text-left px-5 py-3 font-semibold">สถานะ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStockRows.map((row) => {
                                const remain = row.premiumStock + row.normalStock;
                                const statusLabel = remain <= 0 ? 'หมด' : remain <= 5 ? 'ใกล้หมด' : 'พร้อมขาย';
                                const statusClass = remain <= 0
                                    ? 'bg-red-100 text-red-700'
                                    : remain <= 5
                                        ? 'bg-amber-100 text-amber-700'
                                        : 'bg-emerald-100 text-emerald-700';

                                return (
                                    <tr key={`stock-${row.id}`} className="border-t border-zinc-100">
                                        <td className="px-5 py-3 text-zinc-700 font-medium">{row.code}</td>
                                        <td className="px-5 py-3 text-zinc-900">{row.name}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.premiumStock}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.normalStock}</td>
                                        <td className="px-5 py-3 text-zinc-900 font-semibold">{remain}</td>
                                        <td className="px-5 py-3">
                                            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs ${statusClass}`}>{statusLabel}</span>
                                        </td>
                                    </tr>
                                );
                            })}
                            {filteredStockRows.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-5 py-4 text-sm text-zinc-400 text-center">
                                        ไม่พบสินค้าที่ค้นหา
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-100 bg-zinc-50/70 flex items-center justify-between">
                    <h4 className="text-base font-semibold text-zinc-800 flex items-center gap-2">
                        <TbListDetails className="text-emerald-600" size={16} /> รายการบันทึกที่จัดแล้ว
                    </h4>
                </div>

                {arrangedRecords.length === 0 ? (
                    <div className="px-5 py-6 text-sm text-zinc-400">ยังไม่มีรายการที่จัด</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-zinc-50 text-zinc-500">
                                <tr>
                                    <th className="text-left px-5 py-3 font-semibold">รหัส</th>
                                    <th className="text-left px-5 py-3 font-semibold">รายการ</th>
                                    <th className="text-left px-5 py-3 font-semibold">ใบกำกับ</th>
                                    <th className="text-left px-5 py-3 font-semibold">เลขถัง</th>
                                    <th className="text-left px-5 py-3 font-semibold">สี/ยี่ห้อ</th>
                                    <th className="text-left px-5 py-3 font-semibold">ของแถม</th>
                                    <th className="text-left px-5 py-3 font-semibold">จำนวนที่จัด</th>
                                    <th className="text-left px-5 py-3 font-semibold">ผู้จัด</th>
                                    <th className="text-left px-5 py-3 font-semibold">หมายเหตุ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {arrangedRecords.map((row) => (
                                    <tr key={row.id} className="border-t border-zinc-100">
                                        <td className="px-5 py-3 text-zinc-700 font-medium">{row.code}</td>
                                        <td className="px-5 py-3 text-zinc-900">{row.item}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.invoiceNo || '-'}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.chassisNo || '-'}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.vehicleColor || '-'} / {row.vehicleBrand || '-'}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.giftLabel || '-'}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.qty}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.arrangedBy || '-'}</td>
                                        <td className="px-5 py-3 text-zinc-600">{row.note || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-100 bg-zinc-50/70 flex items-center justify-between">
                    <h4 className="text-base font-semibold text-zinc-800 flex items-center gap-2">
                        <TbListDetails className="text-amber-600" size={16} /> รายการเปลี่ยนของแถม
                    </h4>
                </div>
                {giftChangeRecords.length === 0 ? (
                    <div className="px-5 py-6 text-sm text-zinc-400">ยังไม่มีรายการเปลี่ยนของแถม</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-zinc-50 text-zinc-500">
                                <tr>
                                    <th className="text-left px-5 py-3 font-semibold">จาก</th>
                                    <th className="text-left px-5 py-3 font-semibold">เป็น</th>
                                    <th className="text-left px-5 py-3 font-semibold">จำนวน</th>
                                    <th className="text-left px-5 py-3 font-semibold">ผู้บันทึก</th>
                                    <th className="text-left px-5 py-3 font-semibold">เหตุผล</th>
                                </tr>
                            </thead>
                            <tbody>
                                {giftChangeRecords.map((row) => (
                                    <tr key={row.id} className="border-t border-zinc-100">
                                        <td className="px-5 py-3 text-zinc-700">{row.fromCode} - {row.fromItem}</td>
                                        <td className="px-5 py-3 text-zinc-900">{row.toCode} - {row.toItem}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.qty}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.changedBy}</td>
                                        <td className="px-5 py-3 text-zinc-600">{row.reason || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-100 bg-zinc-50/70 flex items-center justify-between">
                    <h4 className="text-base font-semibold text-zinc-800 flex items-center gap-2">
                        <TbListDetails className="text-red-600" size={16} /> รายการคืนผู้จำหน่าย
                    </h4>
                </div>
                {supplierReturnRecords.length === 0 ? (
                    <div className="px-5 py-6 text-sm text-zinc-400">ยังไม่มีรายการคืนผู้จำหน่าย</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-zinc-50 text-zinc-500">
                                <tr>
                                    <th className="text-left px-5 py-3 font-semibold">รหัส</th>
                                    <th className="text-left px-5 py-3 font-semibold">รายการ</th>
                                    <th className="text-left px-5 py-3 font-semibold">จำนวน</th>
                                    <th className="text-left px-5 py-3 font-semibold">ผู้จำหน่าย</th>
                                    <th className="text-left px-5 py-3 font-semibold">เหตุผล</th>
                                    <th className="text-left px-5 py-3 font-semibold">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {supplierReturnRecords.map((row) => (
                                    <tr key={row.id} className="border-t border-zinc-100">
                                        <td className="px-5 py-3 text-zinc-700 font-medium">{row.code}</td>
                                        <td className="px-5 py-3 text-zinc-900">{row.item}</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.qty} ({row.stockType === 'premium' ? 'ของแถม' : 'ปกติ'})</td>
                                        <td className="px-5 py-3 text-zinc-700">{row.supplier}</td>
                                        <td className="px-5 py-3 text-zinc-600">{row.reason}</td>
                                        <td className="px-5 py-3">
                                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-red-50 text-red-600">{row.status}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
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
