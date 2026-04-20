import { useCallback, useEffect, useMemo, useState } from 'react';
import { TbChecklist, TbGift, TbLoader2, TbSearch, TbX } from 'react-icons/tb';
import { hMeterGiftFeatures, hMeterGiftReports, stockMenus } from './constants';
import {
    NonMovingSection,
    PendingAllocationSection,
    ReportsSection,
    SellGiftsSection,
    TransferReceiveSection,
} from './sections';
import {
    premiumsAPI,
    type PremiumRecord,
    type PremiumReportsOverview,
} from '../services/premiumsApi';
import type {
    ArrangedRecord,
    GiftChangeRecord,
    GiftProduct,
    PendingGiftRecord,
    SaleRecord,
    StockAdjustmentRecord,
    StockMenuKey,
    StockReceiveRecord,
    SupplierReturnRecord,
    TransferRecord,
} from './types';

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

const createDemoProducts = (): GiftProduct[] => [
    { id: 9001, code: 'GF-00047', name: 'ชุดทำความสะอาดรถ', premiumStock: 8, normalStock: 4, price: 320 },
    { id: 9002, code: 'SP-00143', name: 'ไฟท้าย LED', premiumStock: 1, normalStock: 1, price: 1250 },
    { id: 9003, code: 'SP-00301', name: 'ชิลด์หน้ารถ', premiumStock: 0, normalStock: 0, price: 890 },
];

const pad5 = (value: number) => String(value).padStart(5, '0');

const getYearMonthKey = (isoDate: string) => {
    const date = new Date(isoDate);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}${month}`;
};

const createTransferNumbers = (records: TransferRecord[], nowIsoDate: string) => {
    const currentKey = getYearMonthKey(nowIsoDate);

    const usedSequences = records
        .filter((row) => row.transferNo.includes(currentKey))
        .map((row) => {
            const parsed = Number(row.transferNo.split('-').pop() ?? '0');
            return Number.isNaN(parsed) ? 0 : parsed;
        });

    const nextSequence = Math.max(0, ...usedSequences) + 1;
    const sequenceText = pad5(nextSequence);

    return {
        transferNo: `SUN-TF-${currentKey}-${sequenceText}`,
        documentRef: `SUN-IVT-${currentKey}-${sequenceText}`,
    };
};

const buildDemoFlowData = (sourceProducts: GiftProduct[]) => {
    const items = sourceProducts.length > 0 ? sourceProducts : createDemoProducts();
    const first = items[0]!;
    const second = items[1] ?? first;
    const third = items[2] ?? second;

    const recentSales: SaleRecord[] = [
        {
            id: 'SL-DEMO-001',
            code: first.code,
            item: first.name,
            qty: 2,
            status: 'จ่ายแล้ว',
            source: 'ของแถม',
            invoiceNo: 'INV-DEMO-001',
            chassisNo: 'MH1DEMO0001',
            vehicleColor: 'ดำ',
            vehicleBrand: 'Honda',
            giftLabel: 'หมวกกันน็อก',
            createdAt: new Date().toISOString(),
        },
        {
            id: 'SL-DEMO-002',
            code: second.code,
            item: second.name,
            qty: 1,
            status: 'รอจ่าย',
            source: 'ของแถมค้าง',
            invoiceNo: 'INV-DEMO-002',
            chassisNo: 'MH1DEMO0002',
            vehicleColor: 'เทา',
            vehicleBrand: 'Yamaha',
            giftLabel: 'เสื้อกันฝน',
            createdAt: new Date().toISOString(),
        },
    ];

    const pendingRecords: PendingGiftRecord[] = [
        {
            id: 'PN-DEMO-001',
            productId: second.id,
            pendingSaleId: 'SL-DEMO-002',
            ref: 'SO-DEMO-24001',
            code: second.code,
            customer: 'ลูกค้าทดสอบ A',
            item: second.name,
            qty: 2,
            priority: 'สูง',
            status: 'รอของเข้า',
            due: 'วันนี้ 17:00',
            alertReason: 'สต๊อกไม่พอสำหรับการส่งมอบ',
            expectedStockDate: '',
            invoiceNo: 'INV-DEMO-002',
            chassisNo: 'MH1DEMO0002',
            vehicleColor: 'เทา',
            vehicleBrand: 'Yamaha',
            giftLabel: 'เสื้อกันฝน',
        },
        {
            id: 'PN-DEMO-002',
            productId: third.id,
            pendingSaleId: 'SL-DEMO-003',
            ref: 'SO-DEMO-24002',
            code: third.code,
            customer: 'ลูกค้าทดสอบ B',
            item: third.name,
            qty: 1,
            priority: 'กลาง',
            status: 'พร้อมตัดสต๊อก',
            due: 'พรุ่งนี้ 10:00',
            alertReason: '',
            expectedStockDate: '',
            invoiceNo: 'INV-DEMO-003',
            chassisNo: 'MH1DEMO0003',
            vehicleColor: 'ขาว',
            vehicleBrand: 'Suzuki',
            giftLabel: 'ผ้าคลุมรถ',
        },
    ];

    const arrangedRecords: ArrangedRecord[] = [
        {
            id: 'AR-DEMO-001',
            productId: first.id,
            code: first.code,
            item: first.name,
            qty: 1,
            arrangedBy: 'พนักงานจัดของ A',
            note: 'จัดเตรียมพร้อมส่งมอบหน้าร้าน',
            invoiceNo: 'INV-DEMO-001',
            chassisNo: 'MH1DEMO0001',
            vehicleColor: 'ดำ',
            vehicleBrand: 'Honda',
            giftLabel: 'หมวกกันน็อก',
            createdAt: new Date().toISOString(),
        },
    ];

    const transferRecords: TransferRecord[] = [
        {
            id: 'TR-DEMO-001',
            transferNo: 'SUN-TF-202604-00001',
            documentRef: 'SUN-IVT-202604-00001',
            productId: second.id,
            code: second.code,
            item: second.name,
            qty: 2,
            stockType: 'premium',
            fromBranch: 'สำนักงานใหญ่',
            fromWarehouse: 'คลัง A',
            toBranch: 'สาขาบางนา',
            toWarehouse: 'คลัง B',
            requestBy: 'พนักงานคลัง A',
            approvedBy: 'ผู้จัดการคลัง',
            carrier: 'รถส่งภายใน',
            expectedReceiveDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
            status: 'ระหว่างทาง',
            note: 'โอนเติมสต็อกหน้าร้าน',
            invoiceNo: 'INV-DEMO-004',
            chassisNo: 'MH1DEMO0004',
            vehicleColor: 'แดง',
            vehicleBrand: 'Honda',
            giftLabel: 'กล่องอเนกประสงค์',
            createdAt: new Date().toISOString(),
            shippedAt: new Date().toISOString(),
        },
        {
            id: 'TR-DEMO-002',
            transferNo: 'SUN-TF-202604-00002',
            documentRef: 'SUN-IVT-202604-00002',
            productId: first.id,
            code: first.code,
            item: first.name,
            qty: 1,
            stockType: 'normal',
            fromBranch: 'สำนักงานใหญ่',
            fromWarehouse: 'คลัง A',
            toBranch: 'สาขาพระราม 2',
            toWarehouse: 'คลัง C',
            requestBy: 'พนักงานคลัง C',
            approvedBy: 'หัวหน้าสาขา',
            carrier: 'Kerry',
            expectedReceiveDate: new Date().toISOString().slice(0, 10),
            status: 'รับโอนแล้ว',
            note: 'รับเข้าตามแผนเติมสต็อก',
            invoiceNo: 'INV-DEMO-005',
            chassisNo: 'MH1DEMO0005',
            vehicleColor: 'น้ำเงิน',
            vehicleBrand: 'Yamaha',
            giftLabel: 'ชุดเครื่องมือ',
            receiveBy: 'เจ้าหน้าที่รับของ C',
            receiveNote: 'เช็กครบตามจำนวน',
            createdAt: new Date().toISOString(),
            shippedAt: new Date().toISOString(),
            receivedAt: new Date().toISOString(),
        },
    ];

    const giftChangeRecords: GiftChangeRecord[] = [
        {
            id: 'GC-DEMO-001',
            fromProductId: first.id,
            toProductId: second.id,
            fromCode: first.code,
            fromItem: first.name,
            toCode: second.code,
            toItem: second.name,
            qty: 1,
            changedBy: 'พนักงานหน้าร้าน A',
            reason: 'ลูกค้าขอเปลี่ยนรุ่นของแถม',
            invoiceNo: 'INV-DEMO-006',
            chassisNo: 'MH1DEMO0006',
            vehicleColor: 'เทา',
            vehicleBrand: 'Honda',
            giftLabel: 'เปลี่ยนเป็นไฟท้าย LED',
            createdAt: new Date().toISOString(),
        },
    ];

    const supplierReturnRecords: SupplierReturnRecord[] = [
        {
            id: 'SR-DEMO-001',
            productId: second.id,
            code: second.code,
            item: second.name,
            qty: 1,
            stockType: 'premium',
            supplier: 'Supplier Demo',
            reason: 'สินค้าเสียจากโรงงาน',
            status: 'ส่งคืนแล้ว',
            invoiceNo: 'INV-DEMO-007',
            chassisNo: 'MH1DEMO0007',
            vehicleColor: 'ดำ',
            vehicleBrand: 'Yamaha',
            giftLabel: 'คืนอะไหล่มีปัญหา',
            createdAt: new Date().toISOString(),
        },
    ];

    const receiveRecords: StockReceiveRecord[] = [
        {
            id: 'RC-DEMO-001',
            productId: first.id,
            code: first.code,
            item: first.name,
            qty: 3,
            stockType: 'premium',
            receiveType: 'invoice',
            supplier: 'Supplier Demo',
            invoiceNo: 'INV-RCV-0001',
            createdAt: new Date().toISOString(),
        },
    ];

    const adjustmentRecords: StockAdjustmentRecord[] = [
        {
            id: 'ADJ-DEMO-001',
            productId: second.id,
            code: second.code,
            item: second.name,
            amount: 1,
            mode: 'decrease',
            stockType: 'premium',
            reason: 'นับสต็อกจริง',
            createdAt: new Date().toISOString(),
        },
    ];

    return {
        recentSales,
        pendingRecords,
        arrangedRecords,
        transferRecords,
        giftChangeRecords,
        supplierReturnRecords,
        receiveRecords,
        adjustmentRecords,
    };
};

const GiftPartsStockPage = () => {
    const [activeMenu, setActiveMenu] = useState<StockMenuKey>('sell-gifts');
    const [popupMenu, setPopupMenu] = useState<StockMenuKey | null>(null);
    const [products, setProducts] = useState<GiftProduct[]>([]);
    const [recentSales, setRecentSales] = useState<SaleRecord[]>([]);
    const [pendingRecords, setPendingRecords] = useState<PendingGiftRecord[]>([]);
    const [arrangedRecords, setArrangedRecords] = useState<ArrangedRecord[]>([]);
    const [transferRecords, setTransferRecords] = useState<TransferRecord[]>([]);
    const [giftChangeRecords, setGiftChangeRecords] = useState<GiftChangeRecord[]>([]);
    const [supplierReturnRecords, setSupplierReturnRecords] = useState<SupplierReturnRecord[]>([]);
    const [receiveRecords, setReceiveRecords] = useState<StockReceiveRecord[]>([]);
    const [adjustmentRecords, setAdjustmentRecords] = useState<StockAdjustmentRecord[]>([]);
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
        const mapped = list.map((row) => toGiftProduct(row, overview));
        setProducts(mapped);
        return mapped;
    }, []);

    useEffect(() => {
        const run = async () => {
            try {
                setLoading(true);
                setApiError(null);
                const overview = await fetchReportsOverview();
                const loadedProducts = await fetchProducts(overview);

                const productsForDemo = loadedProducts.length > 0 ? loadedProducts : createDemoProducts();
                if (loadedProducts.length === 0) {
                    setProducts(productsForDemo);
                    setApiError('ไม่พบข้อมูลจาก API ตอนนี้ ระบบแสดงข้อมูล Demo ชั่วคราว');
                }

                const demoData = buildDemoFlowData(productsForDemo);
                setRecentSales(demoData.recentSales);
                setPendingRecords(demoData.pendingRecords);
                setArrangedRecords(demoData.arrangedRecords);
                setTransferRecords(demoData.transferRecords);
                setGiftChangeRecords(demoData.giftChangeRecords);
                setSupplierReturnRecords(demoData.supplierReturnRecords);
                setReceiveRecords(demoData.receiveRecords);
                setAdjustmentRecords(demoData.adjustmentRecords);
            } catch (err: any) {
                const demoProducts = createDemoProducts();
                const demoData = buildDemoFlowData(demoProducts);
                setProducts(demoProducts);
                setRecentSales(demoData.recentSales);
                setPendingRecords(demoData.pendingRecords);
                setArrangedRecords(demoData.arrangedRecords);
                setTransferRecords(demoData.transferRecords);
                setGiftChangeRecords(demoData.giftChangeRecords);
                setSupplierReturnRecords(demoData.supplierReturnRecords);
                setReceiveRecords(demoData.receiveRecords);
                setAdjustmentRecords(demoData.adjustmentRecords);
                setApiError(err?.message
                    ? `${err.message} (กำลังแสดงข้อมูล Demo)`
                    : 'โหลดข้อมูลหน้า Premiums ไม่สำเร็จ (กำลังแสดงข้อมูล Demo)');
            } finally {
                setLoading(false);
            }
        };
        void run();
    }, [fetchProducts, fetchReportsOverview]);

    const createRef = (prefix: string) => `${prefix}-${Date.now().toString().slice(-6)}`;
    const nowIso = () => new Date().toISOString();

    const handleSubmitSale = ({
        productId,
        qty,
        saleChannel,
        invoiceNo,
        chassisNo,
        vehicleColor,
        vehicleBrand,
        giftLabel,
    }: {
        productId: number;
        qty: number;
        customer: string;
        saleChannel: 'front-store' | 'general';
        invoiceNo?: string;
        chassisNo?: string;
        vehicleColor?: string;
        vehicleBrand?: string;
        giftLabel?: string;
    }) => {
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
                source: saleChannel === 'front-store'
                    ? `ตัดขายหน้าร้าน (${useNormal > 0 ? 'ของแถม + สต๊อกปกติ' : 'ของแถม'})`
                    : (useNormal > 0 ? 'ขายทั่วไป (ของแถม + สต๊อกปกติ)' : 'ขายทั่วไป (ของแถม)'),
                invoiceNo,
                chassisNo,
                vehicleColor,
                vehicleBrand,
                giftLabel,
                createdAt: nowIso(),
            };
            outcome = {
                ok: true,
                message: `${saleChannel === 'front-store' ? 'บันทึกตัดขายหน้าร้านสำเร็จ' : 'บันทึกขายสำเร็จ'} และตัดสต๊อกแล้ว (ของแถม ${usePremium} / สต๊อกปกติ ${useNormal})`,
            };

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

    const handleCreatePending = ({
        productId,
        qty,
        customer,
        saleChannel,
        invoiceNo,
        chassisNo,
        vehicleColor,
        vehicleBrand,
        giftLabel,
    }: {
        productId: number;
        qty: number;
        customer: string;
        saleChannel: 'front-store' | 'general';
        invoiceNo?: string;
        chassisNo?: string;
        vehicleColor?: string;
        vehicleBrand?: string;
        giftLabel?: string;
    }) => {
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
            invoiceNo,
            chassisNo,
            vehicleColor,
            vehicleBrand,
            giftLabel,
        };

        const pendingSaleRecord: SaleRecord = {
            id: pendingSaleId,
            code: target.code,
            item: target.name,
            qty,
            status: 'รอจ่าย',
            source: saleChannel === 'front-store' ? 'ตัดขายหน้าร้าน (ค้างของแถม)' : 'ขายทั่วไป (ค้างของแถม)',
            invoiceNo,
            chassisNo,
            vehicleColor,
            vehicleBrand,
            giftLabel,
            createdAt: nowIso(),
        };

        setPendingRecords((prev) => [pending, ...prev]);
        setRecentSales((prev) => [pendingSaleRecord, ...prev].slice(0, 8));
        setActiveMenu('pending-allocation');
        void fetchReportsOverview();

        return { ok: true, message: 'บันทึกของแถมค้างแล้ว และย้ายไปหน้าสร้างรายการรอดำเนินการ' };
    };

    const handleAdjustStock = ({
        productId,
        amount,
        mode,
        stockType,
        reason,
    }: {
        productId: number;
        amount: number;
        mode: 'increase' | 'decrease';
        stockType: 'premium' | 'normal';
        reason?: string;
    }) => {
        let outcome: { ok: boolean; message: string } = { ok: false, message: 'ไม่พบสินค้าในระบบ' };
        let adjustedRecord: StockAdjustmentRecord | null = null;

        setProducts((prev) => {
            const target = prev.find((item) => item.id === productId);
            if (!target) {
                outcome = { ok: false, message: 'ไม่พบสินค้าในระบบ' };
                return prev;
            }

            const field = stockType === 'premium' ? 'premiumStock' : 'normalStock';
            const currentValue = target[field];

            if (mode === 'decrease' && currentValue < amount) {
                outcome = { ok: false, message: `สต็อก${stockType === 'premium' ? 'ของแถม' : 'ปกติ'}ไม่พอสำหรับการลด` };
                return prev;
            }

            const nextValue = mode === 'increase' ? currentValue + amount : currentValue - amount;
            outcome = {
                ok: true,
                message: `ปรับสต็อก${stockType === 'premium' ? 'ของแถม' : 'ปกติ'}${mode === 'increase' ? 'เพิ่ม' : 'ลด'} ${amount} สำเร็จ${reason ? ` (${reason})` : ''}`,
            };

            adjustedRecord = {
                id: createRef('ADJ'),
                productId: target.id,
                code: target.code,
                item: target.name,
                amount,
                mode,
                stockType,
                reason,
                createdAt: nowIso(),
            };

            return prev.map((item) =>
                item.id === productId
                    ? {
                        ...item,
                        [field]: nextValue,
                    }
                    : item
            );
        });

        if (outcome.ok) {
            if (adjustedRecord) {
                setAdjustmentRecords((prev) => [adjustedRecord as StockAdjustmentRecord, ...prev].slice(0, 60));
            }
            void fetchReportsOverview();
        }

        return outcome;
    };

    const handleReceiveStock = ({
        productId,
        qty,
        stockType,
        receiveType,
        invoiceNo,
        supplier,
    }: {
        productId: number;
        qty: number;
        stockType: 'premium' | 'normal';
        receiveType: 'manual' | 'invoice' | 'import';
        invoiceNo?: string;
        supplier?: string;
    }) => {
        let outcome: { ok: boolean; message: string } = { ok: false, message: 'ไม่พบสินค้าในระบบ' };
        let receivedRecord: StockReceiveRecord | null = null;

        setProducts((prev) => {
            const target = prev.find((item) => item.id === productId);
            if (!target) {
                outcome = { ok: false, message: 'ไม่พบสินค้าในระบบ' };
                return prev;
            }

            const field = stockType === 'premium' ? 'premiumStock' : 'normalStock';
            outcome = {
                ok: true,
                message: `รับสินค้าเข้าสต็อกสำเร็จ ${qty} (${stockType === 'premium' ? 'ของแถม' : 'ปกติ'})${receiveType === 'invoice' && invoiceNo ? ` ใบกำกับ ${invoiceNo}` : ''
                    }${supplier ? ` / ผู้จำหน่าย ${supplier}` : ''}`,
            };

            receivedRecord = {
                id: createRef('RC'),
                productId: target.id,
                code: target.code,
                item: target.name,
                qty,
                stockType,
                receiveType,
                supplier,
                invoiceNo,
                createdAt: nowIso(),
            };

            return prev.map((item) =>
                item.id === productId
                    ? { ...item, [field]: item[field] + qty }
                    : item
            );
        });

        if (outcome.ok) {
            if (receivedRecord) {
                setReceiveRecords((prev) => [receivedRecord as StockReceiveRecord, ...prev].slice(0, 60));
            }
            void fetchReportsOverview();
        }

        return outcome;
    };

    const handleRecordPrepared = ({
        productId,
        qty,
        arrangedBy,
        note,
        invoiceNo,
        chassisNo,
        vehicleColor,
        vehicleBrand,
        giftLabel,
    }: {
        productId: number;
        qty: number;
        arrangedBy: string;
        note?: string;
        invoiceNo?: string;
        chassisNo?: string;
        vehicleColor?: string;
        vehicleBrand?: string;
        giftLabel?: string;
    }) => {
        const target = products.find((item) => item.id === productId);
        if (!target) {
            return { ok: false, message: 'ไม่พบสินค้าในระบบ' };
        }

        const arranged: ArrangedRecord = {
            id: createRef('AR'),
            productId,
            code: target.code,
            item: target.name,
            qty,
            arrangedBy: arrangedBy || 'ไม่ระบุผู้จัด',
            note,
            invoiceNo,
            chassisNo,
            vehicleColor,
            vehicleBrand,
            giftLabel,
            createdAt: nowIso(),
        };

        setArrangedRecords((prev) => [arranged, ...prev].slice(0, 20));
        return { ok: true, message: `บันทึกที่จัดสำเร็จ: ${target.name} จำนวน ${qty}` };
    };

    const handleRecordGiftChange = ({
        fromProductId,
        toProductId,
        qty,
        changedBy,
        reason,
        invoiceNo,
        chassisNo,
        vehicleColor,
        vehicleBrand,
        giftLabel,
    }: {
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
    }) => {
        if (fromProductId === toProductId) {
            return { ok: false, message: 'สินค้าเดิมและสินค้าใหม่ต้องไม่ซ้ำกัน' };
        }

        const fromProduct = products.find((item) => item.id === fromProductId);
        const toProduct = products.find((item) => item.id === toProductId);
        if (!fromProduct || !toProduct) {
            return { ok: false, message: 'ไม่พบสินค้าในระบบ' };
        }

        const totalToStock = toProduct.premiumStock + toProduct.normalStock;
        if (totalToStock < qty) {
            return { ok: false, message: 'สต็อกสินค้าใหม่ไม่พอสำหรับเปลี่ยนของแถม' };
        }

        const usePremium = Math.min(toProduct.premiumStock, qty);
        const useNormal = qty - usePremium;

        setProducts((prev) =>
            prev.map((item) => {
                if (item.id === fromProductId) {
                    return { ...item, premiumStock: item.premiumStock + qty };
                }
                if (item.id === toProductId) {
                    return {
                        ...item,
                        premiumStock: item.premiumStock - usePremium,
                        normalStock: item.normalStock - useNormal,
                    };
                }
                return item;
            })
        );

        const record: GiftChangeRecord = {
            id: createRef('GC'),
            fromProductId,
            toProductId,
            fromCode: fromProduct.code,
            fromItem: fromProduct.name,
            toCode: toProduct.code,
            toItem: toProduct.name,
            qty,
            changedBy: changedBy.trim() || 'ไม่ระบุผู้เปลี่ยน',
            reason: reason?.trim() || undefined,
            invoiceNo,
            chassisNo,
            vehicleColor,
            vehicleBrand,
            giftLabel,
            createdAt: nowIso(),
        };

        setGiftChangeRecords((prev) => [record, ...prev].slice(0, 30));
        void fetchReportsOverview();

        return {
            ok: true,
            message: `บันทึกเปลี่ยนของแถมสำเร็จ คืน ${fromProduct.code} ${qty} และตัด ${toProduct.code} (ของแถม ${usePremium} / ปกติ ${useNormal})`,
        };
    };

    const handleSupplierReturn = ({
        productId,
        qty,
        stockType,
        supplier,
        reason,
        invoiceNo,
        chassisNo,
        vehicleColor,
        vehicleBrand,
        giftLabel,
    }: {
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
    }) => {
        const product = products.find((item) => item.id === productId);
        if (!product) {
            return { ok: false, message: 'ไม่พบสินค้าในระบบ' };
        }

        if (!supplier.trim() || !reason.trim()) {
            return { ok: false, message: 'กรุณาระบุผู้จำหน่ายและเหตุผลการคืน' };
        }

        const field = stockType === 'premium' ? 'premiumStock' : 'normalStock';
        if (product[field] < qty) {
            return { ok: false, message: `สต็อก${stockType === 'premium' ? 'ของแถม' : 'ปกติ'}ไม่พอสำหรับส่งคืน` };
        }

        setProducts((prev) =>
            prev.map((item) =>
                item.id === productId
                    ? { ...item, [field]: item[field] - qty }
                    : item
            )
        );

        const record: SupplierReturnRecord = {
            id: createRef('SR'),
            productId,
            code: product.code,
            item: product.name,
            qty,
            stockType,
            supplier: supplier.trim(),
            reason: reason.trim(),
            status: 'ส่งคืนแล้ว',
            invoiceNo,
            chassisNo,
            vehicleColor,
            vehicleBrand,
            giftLabel,
            createdAt: nowIso(),
        };

        setSupplierReturnRecords((prev) => [record, ...prev].slice(0, 30));
        void fetchReportsOverview();

        return { ok: true, message: `บันทึกคืนผู้จำหน่ายสำเร็จ (${product.code} จำนวน ${qty})` };
    };

    const handleCreateTransfer = ({
        productId,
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
    }: {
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
    }) => {
        const target = products.find((item) => item.id === productId);
        if (!target) {
            return { ok: false, message: 'ไม่พบสินค้าในระบบ' };
        }

        if (!fromBranch.trim() || !toBranch.trim() || !requestBy.trim()) {
            return { ok: false, message: 'กรุณาระบุสาขาต้นทาง, สาขาปลายทาง และผู้ขอโอน' };
        }

        if (fromBranch.trim() === toBranch.trim() && fromWarehouse.trim() === toWarehouse.trim()) {
            return { ok: false, message: 'ต้นทางและปลายทางซ้ำกัน กรุณาตรวจสอบข้อมูลโอนย้าย' };
        }

        let outcome: { ok: boolean; message: string } = { ok: false, message: 'สร้างรายการโอนไม่สำเร็จ' };
        let createdTransfer: TransferRecord | null = null;
        const createdAt = nowIso();
        const numbering = createTransferNumbers(transferRecords, createdAt);

        setProducts((prev) => {
            const row = prev.find((item) => item.id === productId);
            if (!row) {
                outcome = { ok: false, message: 'ไม่พบสินค้าในระบบ' };
                return prev;
            }

            const field = stockType === 'premium' ? 'premiumStock' : 'normalStock';
            if (row[field] < qty) {
                outcome = {
                    ok: false,
                    message: `สต็อก${stockType === 'premium' ? 'ของแถม' : 'ปกติ'}ไม่พอสำหรับการโอนย้าย`,
                };
                return prev;
            }

            createdTransfer = {
                id: createRef('TR'),
                transferNo: numbering.transferNo,
                documentRef: numbering.documentRef,
                productId,
                code: row.code,
                item: row.name,
                qty,
                stockType,
                fromBranch: fromBranch.trim(),
                fromWarehouse: fromWarehouse.trim() || '-',
                toBranch: toBranch.trim(),
                toWarehouse: toWarehouse.trim() || '-',
                requestBy: requestBy.trim(),
                approvedBy: approvedBy?.trim() || undefined,
                carrier: carrier?.trim() || undefined,
                expectedReceiveDate: expectedReceiveDate || undefined,
                status: 'รอโอน',
                note: note?.trim() || undefined,
                invoiceNo: invoiceNo?.trim() || undefined,
                chassisNo: chassisNo?.trim() || undefined,
                vehicleColor: vehicleColor?.trim() || undefined,
                vehicleBrand: vehicleBrand?.trim() || undefined,
                giftLabel: giftLabel?.trim() || undefined,
                createdAt,
            };

            outcome = {
                ok: true,
                message: `สร้างใบโอน ${createdTransfer.transferNo} (${createdTransfer.documentRef}) สำเร็จ และจองสต็อกไว้แล้ว`,
            };

            return prev.map((item) =>
                item.id === productId
                    ? { ...item, [field]: item[field] - qty }
                    : item
            );
        });

        if (createdTransfer) {
            setTransferRecords((prev) => [createdTransfer as TransferRecord, ...prev].slice(0, 60));
        }

        return outcome;
    };

    const handleMarkInTransit = ({ transferId, carrier }: { transferId: string; carrier?: string }) => {
        let changed = false;

        setTransferRecords((prev) =>
            prev.map((row) => {
                if (row.id !== transferId) return row;
                if (row.status !== 'รอโอน') return row;
                changed = true;
                return {
                    ...row,
                    status: 'ระหว่างทาง',
                    carrier: carrier?.trim() || row.carrier,
                    shippedAt: nowIso(),
                };
            })
        );

        if (!changed) {
            return { ok: false, message: 'ไม่สามารถยืนยันจัดส่งได้ (อาจไม่อยู่ในสถานะรอโอน)' };
        }

        return { ok: true, message: 'อัปเดตสถานะเป็นระหว่างทางแล้ว' };
    };

    const handleReceiveTransfer = ({
        transferId,
        receiveBy,
        receiveNote,
    }: {
        transferId: string;
        receiveBy: string;
        receiveNote?: string;
    }) => {
        const receiver = receiveBy.trim();
        if (!receiver) {
            return { ok: false, message: 'กรุณาระบุผู้รับโอน' };
        }

        const transfer = transferRecords.find((row) => row.id === transferId);
        if (!transfer) {
            return { ok: false, message: 'ไม่พบรายการโอนย้าย' };
        }

        if (transfer.status === 'รับโอนแล้ว') {
            return { ok: false, message: 'รายการนี้รับโอนแล้ว' };
        }

        if (transfer.status === 'ยกเลิก') {
            return { ok: false, message: 'รายการนี้ถูกยกเลิกแล้ว' };
        }

        const field = transfer.stockType === 'premium' ? 'premiumStock' : 'normalStock';
        setProducts((prev) =>
            prev.map((item) =>
                item.id === transfer.productId
                    ? { ...item, [field]: item[field] + transfer.qty }
                    : item
            )
        );

        setTransferRecords((prev) =>
            prev.map((row) =>
                row.id === transferId
                    ? {
                        ...row,
                        status: 'รับโอนแล้ว',
                        receiveBy: receiver,
                        receiveNote: receiveNote?.trim() || undefined,
                        shippedAt: row.shippedAt || nowIso(),
                        receivedAt: nowIso(),
                    }
                    : row
            )
        );

        return { ok: true, message: `รับโอน ${transfer.transferNo} สำเร็จ และเพิ่มสต็อกปลายทางแล้ว` };
    };

    const handleCancelTransfer = ({ transferId, reason }: { transferId: string; reason?: string }) => {
        const transfer = transferRecords.find((row) => row.id === transferId);
        if (!transfer) {
            return { ok: false, message: 'ไม่พบรายการโอนย้าย' };
        }

        if (transfer.status === 'รับโอนแล้ว') {
            return { ok: false, message: 'ไม่สามารถยกเลิกได้ เนื่องจากรับโอนแล้ว' };
        }

        if (transfer.status === 'ยกเลิก') {
            return { ok: false, message: 'รายการนี้ยกเลิกแล้ว' };
        }

        const field = transfer.stockType === 'premium' ? 'premiumStock' : 'normalStock';
        setProducts((prev) =>
            prev.map((item) =>
                item.id === transfer.productId
                    ? { ...item, [field]: item[field] + transfer.qty }
                    : item
            )
        );

        setTransferRecords((prev) =>
            prev.map((row) =>
                row.id === transferId
                    ? {
                        ...row,
                        status: 'ยกเลิก',
                        note: reason ? `${row.note ? `${row.note} | ` : ''}ยกเลิก: ${reason}` : row.note,
                    }
                    : row
            )
        );

        return { ok: true, message: `ยกเลิกรายการ ${transfer.transferNo} สำเร็จ และคืนสต็อกแล้ว` };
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

            <section className="rounded-2xl border border-orange-200 bg-gradient-to-r from-orange-50 via-white to-orange-50 p-5 md:p-6">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    <div>
                        <h3 className="text-xl font-bold text-zinc-900">H-Meter ของแถม</h3>
                        <ul className="mt-3 space-y-1.5 text-sm text-zinc-700 list-disc pl-5">
                            {hMeterGiftFeatures.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-zinc-900">รายงาน</h3>
                        <ul className="mt-3 space-y-1.5 text-sm text-zinc-700 list-disc pl-5">
                            {hMeterGiftReports.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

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
                                    arrangedRecords={arrangedRecords}
                                    giftChangeRecords={giftChangeRecords}
                                    supplierReturnRecords={supplierReturnRecords}
                                    onSubmitSale={handleSubmitSale}
                                    onCreatePending={handleCreatePending}
                                    onAdjustStock={handleAdjustStock}
                                    onReceiveStock={handleReceiveStock}
                                    onRecordPrepared={handleRecordPrepared}
                                    onRecordGiftChange={handleRecordGiftChange}
                                    onSupplierReturn={handleSupplierReturn}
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
                                    transferRecords={transferRecords}
                                    products={products}
                                    receiveRecords={receiveRecords}
                                    adjustmentRecords={adjustmentRecords}
                                    giftChangeRecords={giftChangeRecords}
                                    supplierReturnRecords={supplierReturnRecords}
                                    reportsOverview={reportsOverview}
                                />
                            )}
                            {popupMenu === 'transfer-receive' && (
                                <TransferReceiveSection
                                    products={products}
                                    transferRecords={transferRecords}
                                    onCreateTransfer={handleCreateTransfer}
                                    onMarkInTransit={handleMarkInTransit}
                                    onReceiveTransfer={handleReceiveTransfer}
                                    onCancelTransfer={handleCancelTransfer}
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
