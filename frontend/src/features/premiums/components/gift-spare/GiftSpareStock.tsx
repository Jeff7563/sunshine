/**
 * หน้า "สต๊อกของแถม + อะไหล่" (Gift & Spare Parts Stock)
 * ทำหน้าที่:
 * 1. แสดงรายการสินค้าคงเหลือทั้งหมด (Dashboard)
 * 2. จัดการการปรับปรุงสต๊อกแบบด่วน (Quick Adjust)
 * 3. ฟังก์ชันด่วน: ตัดค้างของแถม, ขายหน้าร้าน, และบันทึกค่าเสื่อมสภาพ
 * 4. Export ข้อมูลสต๊อกและประวัติธุรกรรมเป็น Excel/CSV
 */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowUp, FaArrowDown, FaGift, FaTools, FaExchangeAlt, FaFileContract, FaCashRegister, FaTimes, FaBoxOpen } from 'react-icons/fa';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';

type GiftCategory = 'ของแถม' | 'อะไหล่';

interface GiftStockItem {
    id: number;
    code: string;
    name: string;
    category: GiftCategory;
    stock: number;
    pendingQty: number;
    reservedQty: number;
    unitPrice: number;
    port: string;
    contractNo: string;
    isDiscontinued: boolean;
    recommendation: 'should_order' | 'stop_order' | 'normal';
    depreciationRate: number;
}

interface ChangeRecord {
    id: number;
    oldItemCode: string;
    newItemCode: string;
    qty: number;
    reason: string;
}

interface CutPendingRecord {
    id: number;
    itemCode: string;
    qty: number;
    contractNo: string;
    port: string;
}

interface FrontSaleRecord {
    id: number;
    itemCode: string;
    qty: number;
    sellPrice: number;
}

const initialItems: GiftStockItem[] = [
    {
        id: 1,
        code: 'GF-0001',
        name: 'หมวกกันน็อกเต็มใบ',
        category: 'ของแถม',
        stock: 4,
        pendingQty: 8,
        reservedQty: 3,
        unitPrice: 950,
        port: 'PORT-A',
        contractNo: 'CN-2604-1001',
        isDiscontinued: false,
        recommendation: 'should_order',
        depreciationRate: 10,
    },
    {
        id: 2,
        code: 'GF-0002',
        name: 'เสื้อกันฝน',
        category: 'ของแถม',
        stock: 30,
        pendingQty: 2,
        reservedQty: 0,
        unitPrice: 180,
        port: 'PORT-A',
        contractNo: 'CN-2604-1002',
        isDiscontinued: false,
        recommendation: 'normal',
        depreciationRate: 5,
    },
    {
        id: 3,
        code: 'SP-1201',
        name: 'ผ้าเบรกหน้า',
        category: 'อะไหล่',
        stock: 10,
        pendingQty: 5,
        reservedQty: 4,
        unitPrice: 420,
        port: 'PORT-B',
        contractNo: 'CN-2604-1003',
        isDiscontinued: true,
        recommendation: 'stop_order',
        depreciationRate: 20,
    },
    {
        id: 4,
        code: 'SP-2340',
        name: 'แบตเตอรี่ 5A',
        category: 'อะไหล่',
        stock: 0,
        pendingQty: 7,
        reservedQty: 1,
        unitPrice: 1250,
        port: 'PORT-C',
        contractNo: 'CN-2604-1004',
        isDiscontinued: false,
        recommendation: 'should_order',
        depreciationRate: 15,
    },
];

const GiftSpareStockPage = () => {
    const navigate = useNavigate();
    const [items, setItems] = useState<GiftStockItem[]>(initialItems);
    const [search, setSearch] = useState('');

    const [adjustModalOpen, setAdjustModalOpen] = useState(false);
    const [adjustTarget, setAdjustTarget] = useState<GiftStockItem | null>(null);
    const [adjustType, setAdjustType] = useState<'increase' | 'decrease'>('increase');
    const [adjustQty, setAdjustQty] = useState(1);
    const [adjustReason, setAdjustReason] = useState('');

    const [changeModalOpen, setChangeModalOpen] = useState(false);
    const [changeForm, setChangeForm] = useState({ oldItemCode: '', newItemCode: '', qty: 1, reason: '' });
    const [changeRecords, setChangeRecords] = useState<ChangeRecord[]>([]);

    const [cutModalOpen, setCutModalOpen] = useState(false);
    const [cutForm, setCutForm] = useState({ itemCode: '', qty: 1, contractNo: '', port: '' });
    const [cutRecords, setCutRecords] = useState<CutPendingRecord[]>([]);

    const [saleModalOpen, setSaleModalOpen] = useState(false);
    const [saleForm, setSaleForm] = useState({ itemCode: '', qty: 1, sellPrice: 0 });
    const [saleRecords, setSaleRecords] = useState<FrontSaleRecord[]>([]);

    const [receiveModalOpen, setReceiveModalOpen] = useState(false);
    const [receiveTab, setReceiveTab] = useState<'receive' | 'items'>('receive');
    const [receiveItems] = useState([
        { code: '61100-K2J-TH0ZB', poNo: '-', orderQty: 20.00, receiveQty: 20.00, unitCost: 280.1500, discount: 0, noUse: 0.00 },
        { code: '64330-K58-TC0ZD', poNo: '-', orderQty: 30.00, receiveQty: 30.00, unitCost: 125.7500, discount: 0, noUse: 0.00 },
        { code: '61100-K2J-TH0ZB', poNo: '-', orderQty: 20.00, receiveQty: 20.00, unitCost: 280.1500, discount: 0, noUse: 0.00 },
        { code: '61100-K2J-TH0ZB', poNo: '-', orderQty: 20.00, receiveQty: 20.00, unitCost: 280.1500, discount: 0, noUse: 0.00 },
    ]);

    const [depreciationModalOpen, setDepreciationModalOpen] = useState(false);
    const [importModalOpen, setImportModalOpen] = useState(false);
    const [showDiscontinued, setShowDiscontinued] = useState(true);

    const downloadCsv = (filename: string, headers: string[], rows: Array<Array<string | number>>) => {
        const csvBody = [headers, ...rows]
            .map((row) =>
                row
                    .map((cell) => {
                        const cellText = String(cell ?? '');
                        if (cellText.includes(',') || cellText.includes('"') || cellText.includes('\n')) {
                            return `"${cellText.replace(/"/g, '""')}"`;
                        }
                        return cellText;
                    })
                    .join(',')
            )
            .join('\n');

        const blob = new Blob([`\uFEFF${csvBody}`], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
    };

    const filteredItems = useMemo(() => {
        const term = search.trim().toLowerCase();
        let list = items;
        if (!showDiscontinued) {
            list = list.filter(item => !item.isDiscontinued);
        }
        if (!term) return list;
        return list.filter((item) => item.code.toLowerCase().includes(term) || item.name.toLowerCase().includes(term));
    }, [items, search, showDiscontinued]);

    const exportStockCsv = () => {
        const headers = ['รหัส', 'รายการ', 'ประเภท', 'คงเหลือ', 'ค้าง', 'จอง', 'ราคา', 'Port', 'สัญญา'];
        const rows = filteredItems.map((item) => [
            item.code,
            item.name,
            item.category,
            item.stock,
            item.pendingQty,
            item.reservedQty,
            item.unitPrice,
            item.port,
            item.contractNo,
        ]);
        downloadCsv(`gift-spare-stock-${Date.now()}.csv`, headers, rows);
        void Swal.fire('สำเร็จ', 'Export รายการสต๊อกเรียบร้อย', 'success');
    };

    const exportStockXlsx = () => {
        const rows = filteredItems.map((item) => ({
            รหัส: item.code,
            รายการ: item.name,
            ประเภท: item.category,
            คงเหลือ: item.stock,
            ค้าง: item.pendingQty,
            จอง: item.reservedQty,
            ราคา: item.unitPrice,
            Port: item.port,
            สัญญา: item.contractNo,
        }));

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'Stock');
        XLSX.writeFile(wb, `gift-spare-stock-${Date.now()}.xlsx`);
        void Swal.fire('สำเร็จ', 'Export รายการสต๊อกเป็น Excel เรียบร้อย', 'success');
    };

    const exportHistoryCsv = () => {
        const headers = ['ประเภท', 'รายละเอียด', 'จำนวน', 'ข้อมูลเพิ่มเติม'];
        const rows: Array<Array<string | number>> = [];

        changeRecords.forEach((record) => {
            rows.push([
                'เปลี่ยนของแถม/อะไหล่',
                `${record.oldItemCode} -> ${record.newItemCode}`,
                record.qty,
                record.reason || '-',
            ]);
        });

        cutRecords.forEach((record) => {
            rows.push([
                'ตัดค้าง',
                `${record.itemCode} | สัญญา ${record.contractNo}`,
                record.qty,
                `Port ${record.port}`,
            ]);
        });

        saleRecords.forEach((record) => {
            rows.push([
                'ขายหน้าร้าน',
                record.itemCode,
                record.qty,
                `ราคาขาย ${record.sellPrice}`,
            ]);
        });

        if (rows.length === 0) {
            void Swal.fire('ยังไม่มีข้อมูล', 'ยังไม่มีประวัติธุรกรรมสำหรับ Export', 'info');
            return;
        }

        downloadCsv(`gift-spare-history-${Date.now()}.csv`, headers, rows);
        void Swal.fire('สำเร็จ', 'Export ประวัติธุรกรรมเรียบร้อย', 'success');
    };

    const exportHistoryXlsx = () => {
        const rows: Array<{ ประเภท: string; รายละเอียด: string; จำนวน: number; ข้อมูลเพิ่มเติม: string }> = [];

        changeRecords.forEach((record) => {
            rows.push({
                ประเภท: 'เปลี่ยนของแถม/อะไหล่',
                รายละเอียด: `${record.oldItemCode} -> ${record.newItemCode}`,
                จำนวน: record.qty,
                ข้อมูลเพิ่มเติม: record.reason || '-',
            });
        });

        cutRecords.forEach((record) => {
            rows.push({
                ประเภท: 'ตัดค้าง',
                รายละเอียด: `${record.itemCode} | สัญญา ${record.contractNo}`,
                จำนวน: record.qty,
                ข้อมูลเพิ่มเติม: `Port ${record.port}`,
            });
        });

        saleRecords.forEach((record) => {
            rows.push({
                ประเภท: 'ขายหน้าร้าน',
                รายละเอียด: record.itemCode,
                จำนวน: record.qty,
                ข้อมูลเพิ่มเติม: `ราคาขาย ${record.sellPrice}`,
            });
        });

        if (rows.length === 0) {
            void Swal.fire('ยังไม่มีข้อมูล', 'ยังไม่มีประวัติธุรกรรมสำหรับ Export', 'info');
            return;
        }

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, `gift-spare-history-${Date.now()}.xlsx`);
        void Swal.fire('สำเร็จ', 'Export ประวัติธุรกรรมเป็น Excel เรียบร้อย', 'success');
    };

    const soldButOutOfStock = useMemo(
        () => items.filter((item) => item.pendingQty > 0 && item.stock <= 0),
        [items]
    );

    const pendingButLowStock = useMemo(
        () => items.filter((item) => item.pendingQty > item.stock),
        [items]
    );

    const openAdjustModal = (item: GiftStockItem, type: 'increase' | 'decrease') => {
        setAdjustTarget(item);
        setAdjustType(type);
        setAdjustQty(1);
        setAdjustReason('');
        setAdjustModalOpen(true);
    };

    const submitAdjustStock = () => {
        if (!adjustTarget || adjustQty <= 0) return;

        const nextStock = adjustType === 'increase' ? adjustTarget.stock + adjustQty : adjustTarget.stock - adjustQty;
        if (nextStock < 0) {
            void Swal.fire('ปรับสต๊อกไม่สำเร็จ', 'จำนวนคงเหลือต้องไม่ติดลบ', 'warning');
            return;
        }

        setItems((prev) => prev.map((item) => (item.id === adjustTarget.id ? { ...item, stock: nextStock } : item)));
        setAdjustModalOpen(false);
        void Swal.fire('สำเร็จ', `ปรับสต๊อก ${adjustTarget.code} เรียบร้อย`, 'success');
    };

    const submitChangeGiftSpare = () => {
        if (!changeForm.oldItemCode || !changeForm.newItemCode || changeForm.qty <= 0) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลเปลี่ยนของแถม/อะไหล่ให้ครบ', 'warning');
            return;
        }

        setChangeRecords((prev) => [
            {
                id: Date.now(),
                oldItemCode: changeForm.oldItemCode,
                newItemCode: changeForm.newItemCode,
                qty: changeForm.qty,
                reason: changeForm.reason,
            },
            ...prev,
        ]);

        setChangeForm({ oldItemCode: '', newItemCode: '', qty: 1, reason: '' });
        setChangeModalOpen(false);
        void Swal.fire('สำเร็จ', 'บันทึกเปลี่ยนของแถม/อะไหล่เรียบร้อย', 'success');
    };

    const submitCutPending = () => {
        if (!cutForm.itemCode || !cutForm.contractNo || !cutForm.port || cutForm.qty <= 0) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลตัดของค้างให้ครบ', 'warning');
            return;
        }

        setCutRecords((prev) => [
            {
                id: Date.now(),
                itemCode: cutForm.itemCode,
                qty: cutForm.qty,
                contractNo: cutForm.contractNo,
                port: cutForm.port,
            },
            ...prev,
        ]);

        setItems((prev) =>
            prev.map((item) => {
                if (item.code !== cutForm.itemCode) return item;
                return {
                    ...item,
                    pendingQty: Math.max(0, item.pendingQty - cutForm.qty),
                };
            })
        );

        setCutForm({ itemCode: '', qty: 1, contractNo: '', port: '' });
        setCutModalOpen(false);
        void Swal.fire('สำเร็จ', 'ตัดของแถมค้างเรียบร้อย', 'success');
    };

    const submitFrontSale = () => {
        if (!saleForm.itemCode || saleForm.qty <= 0 || saleForm.sellPrice <= 0) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลขายหน้าร้านให้ครบ', 'warning');
            return;
        }

        const target = items.find((item) => item.code === saleForm.itemCode);
        if (!target || target.stock < saleForm.qty) {
            void Swal.fire('สต๊อกไม่พอ', 'จำนวนคงเหลือไม่เพียงพอสำหรับขายหน้าร้าน', 'warning');
            return;
        }

        setItems((prev) =>
            prev.map((item) =>
                item.code === saleForm.itemCode
                    ? { ...item, stock: item.stock - saleForm.qty }
                    : item
            )
        );

        setSaleRecords((prev) => [
            {
                id: Date.now(),
                itemCode: saleForm.itemCode,
                qty: saleForm.qty,
                sellPrice: saleForm.sellPrice,
            },
            ...prev,
        ]);

        setSaleForm({ itemCode: '', qty: 1, sellPrice: 0 });
        setSaleModalOpen(false);
        void Swal.fire('สำเร็จ', 'บันทึกขายของแถมหน้าร้านเรียบร้อย', 'success');
    };

    const Modal = ({ title, open, onClose, children, maxWidth = 'max-w-2xl' }: { title: string; open: boolean; onClose: () => void; children: React.ReactNode; maxWidth?: string }) => {
        if (!open) return null;
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/40" onClick={onClose} />
                <section className={`relative w-full ${maxWidth} rounded-2xl bg-white border border-gray-100 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col`}>
                    <header className="px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
                        <h3 className="text-lg font-black text-gray-800">{title}</h3>
                        <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-500">
                            <FaTimes />
                        </button>
                    </header>
                    <div className="p-5 overflow-y-auto">{children}</div>
                </section>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <section className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary-50 rounded-xl text-primary-600">
                        <FaGift size={32} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-gray-800">สต๊อกของแถม + อะไหล่</h2>
                        <p className="mt-1 text-base text-gray-500">จัดการของแถมและอะไหล่สำหรับงานขาย, ค้างของ และการปรับปรุงสต๊อก</p>
                    </div>
                </div>
            </section>

            {/* Quick Actions Card */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
                <h3 className="text-base font-bold text-gray-700 mb-6 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary-500" />
                    รายการบันทึกด่วน
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <button onClick={() => navigate('/premiums/receive')} className="text-left rounded-xl border border-primary-100 bg-primary-50/50 px-6 py-6 hover:bg-primary-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2.5 bg-primary-100 text-primary-600 rounded-lg group-hover:bg-primary-200 transition-colors">
                                <FaBoxOpen size={20} />
                            </div>
                            <p className="font-black text-primary-800 text-lg">บันทึกรับสินค้า</p>
                        </div>
                        <p className="text-sm text-primary-700/70 leading-relaxed">บันทึกการรับสินค้าของแถม/อะไหล่เข้าสต็อกปกติ</p>
                    </button>
                    <button onClick={() => navigate('/premiums/return-exchange')} className="text-left rounded-xl border border-blue-100 bg-blue-50/50 px-6 py-6 hover:bg-blue-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2.5 bg-blue-100 text-blue-600 rounded-lg group-hover:bg-blue-200 transition-colors">
                                <FaExchangeAlt size={20} />
                            </div>
                            <p className="font-black text-blue-800 text-lg">เปลี่ยนของแถม/อะไหล่</p>
                        </div>
                        <p className="text-sm text-blue-700/70 leading-relaxed">บันทึกกรณีต้องการเปลี่ยนรายการสินค้าทดแทนรายการเดิม</p>
                    </button>
                    <button onClick={() => setCutModalOpen(true)} className="text-left rounded-xl border border-orange-100 bg-orange-50/50 px-6 py-6 hover:bg-orange-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2.5 bg-orange-100 text-orange-600 rounded-lg group-hover:bg-orange-200 transition-colors">
                                <FaFileContract size={20} />
                            </div>
                            <p className="font-black text-orange-800 text-lg">ตัดของแถมที่ค้าง</p>
                        </div>
                        <p className="text-sm text-orange-700/70 leading-relaxed">ตัดค้างตามเลขสัญญาและท่าเรือ (Contract / Port)</p>
                    </button>
                    <button onClick={() => setSaleModalOpen(true)} className="text-left rounded-xl border border-emerald-100 bg-emerald-50/50 px-6 py-6 hover:bg-emerald-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2.5 bg-emerald-100 text-emerald-600 rounded-lg group-hover:bg-emerald-200 transition-colors">
                                <FaCashRegister size={20} />
                            </div>
                            <p className="font-black text-emerald-800 text-lg">ขายของแถมหน้าร้าน</p>
                        </div>
                        <p className="text-sm text-emerald-700/70 leading-relaxed">บันทึกการขายปลีกและตัดสต๊อกทันที</p>
                    </button>
                    <button onClick={() => setDepreciationModalOpen(true)} className="text-left rounded-xl border border-rose-100 bg-rose-50/50 px-6 py-6 hover:bg-rose-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2.5 bg-rose-100 text-rose-600 rounded-lg group-hover:bg-rose-200 transition-colors">
                                <FaArrowDown size={20} />
                            </div>
                            <p className="font-black text-rose-800 text-lg">บันทึกค่าเสื่อมสภาพ</p>
                        </div>
                        <p className="text-sm text-rose-700/70 leading-relaxed">บันทึกรายการสินค้าเสื่อมสภาพหรือชำรุดเพื่อตัดจ่าย</p>
                    </button>
                    <button onClick={() => setImportModalOpen(true)} className="text-left rounded-xl border border-indigo-100 bg-indigo-50/50 px-6 py-6 hover:bg-indigo-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2.5 bg-indigo-100 text-indigo-600 rounded-lg group-hover:bg-indigo-200 transition-colors">
                                <FaArrowUp size={20} />
                            </div>
                            <p className="font-black text-indigo-800 text-lg">นำเข้าข้อมูล (Import)</p>
                        </div>
                        <p className="text-sm text-indigo-700/70 leading-relaxed">นำเข้ารายการของแถมหรืออะไหล่จากไฟล์ Excel/CSV</p>
                    </button>
                </div>
                
                <div className="mt-8 pt-6 border-t border-gray-50 flex flex-wrap gap-3">
                    <span className="text-sm font-black text-gray-400 uppercase tracking-widest mr-4 flex items-center">Export Tools:</span>
                    <button onClick={exportStockCsv} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-sm font-bold hover:bg-gray-200 transition-colors"><FaTools size={16} /> สต๊อก CSV</button>
                    <button onClick={exportStockXlsx} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-sm font-bold hover:bg-gray-200 transition-colors"><FaTools size={16} /> สต๊อก Excel</button>
                    <button onClick={exportHistoryCsv} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-sm font-bold hover:bg-gray-200 transition-colors"><FaExchangeAlt size={16} /> ประวัติ CSV</button>
                    <button onClick={exportHistoryXlsx} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-sm font-bold hover:bg-gray-200 transition-colors"><FaExchangeAlt size={16} /> ประวัติ Excel</button>
                </div>
            </section>

            {/* Stock List Section */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h3 className="text-xl font-black text-gray-800">รายการสต๊อกปัจจุบัน</h3>
                        <p className="text-sm text-gray-500">แสดงรายการของแถมและอะไหล่ทั้งหมดที่พร้อมใช้งาน</p>
                    </div>
                    <div className="flex items-center gap-6">
                        <label className="flex items-center gap-3 text-sm font-bold text-gray-600 cursor-pointer bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-100 transition-colors">
                            <input 
                                type="checkbox" 
                                checked={showDiscontinued} 
                                onChange={(e) => setShowDiscontinued(e.target.checked)}
                                className="w-5 h-5 text-primary-600 rounded-lg border-gray-300 focus:ring-primary-500" 
                            />
                            แสดงรายการเลิกผลิต
                        </label>
                        <div className="relative">
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="ค้นหารหัส หรือชื่อรายการ..."
                                className="w-full md:w-80 pl-4 pr-10 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none text-base"
                            />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm">
                    <table className="w-full text-left text-base">
                        <thead className="bg-gray-50 text-gray-600 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-5 font-black">รหัส</th>
                                <th className="px-6 py-5 font-black">รายการ</th>
                                <th className="px-6 py-5 font-black">ประเภท</th>
                                <th className="px-6 py-5 font-black text-right">คงเหลือ</th>
                                <th className="px-6 py-5 font-black text-right">ค้าง</th>
                                <th className="px-6 py-5 font-black text-right">จอง</th>
                                <th className="px-6 py-5 font-black text-right">ราคา</th>
                                <th className="px-6 py-5 font-black text-center">สถานะ/แนะนำ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredItems.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50 transition-colors group">
                                    <td className="px-6 py-5 font-bold text-gray-900 group-hover:text-primary-600">{item.code}</td>
                                    <td className="px-6 py-5 text-gray-700">{item.name}</td>
                                    <td className="px-6 py-5">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                                            item.category === 'ของแถม' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                                        }`}>
                                            {item.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5 text-right font-black text-gray-900 text-lg">{item.stock}</td>
                                    <td className="px-6 py-5 text-right text-orange-600 font-black">{item.pendingQty}</td>
                                    <td className="px-6 py-5 text-right text-gray-500">{item.reservedQty}</td>
                                    <td className="px-6 py-5 text-right font-black text-gray-900">{item.unitPrice.toLocaleString('th-TH')}</td>
                                    <td className="px-6 py-5 text-center">
                                        <div className="flex flex-col items-center gap-1.5">
                                            {item.isDiscontinued && (
                                                <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold">เลิกผลิต</span>
                                            )}
                                            {item.recommendation === 'should_order' && (
                                                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">ควรสั่งเพิ่ม</span>
                                            )}
                                            {item.recommendation === 'stop_order' && (
                                                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">งดสั่ง</span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Warnings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <section className="bg-white rounded-2xl border border-red-100 shadow-sm p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-2.5 h-8 bg-red-500 rounded-full"></div>
                        <h3 className="text-xl font-black text-red-700">รายการที่ต้องเติมสต๊อกด่วน</h3>
                    </div>
                    <div className="space-y-4">
                        {soldButOutOfStock.length === 0 ? (
                            <div className="py-12 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                <p className="text-base text-gray-400">ไม่มีรายการขาดสต๊อกในตอนนี้</p>
                            </div>
                        ) : (
                            soldButOutOfStock.map((item) => (
                                <div key={item.id} className="rounded-2xl border border-red-200 bg-red-50/50 px-6 py-5 flex items-center justify-between hover:bg-red-50 transition-colors">
                                    <div>
                                        <p className="text-lg font-bold text-red-900">{item.code} - {item.name}</p>
                                        <p className="text-sm text-red-700/70 mt-1 font-medium">ค้าง {item.pendingQty} | คงเหลือ {item.stock} | สัญญา {item.contractNo}</p>
                                    </div>
                                    <button onClick={() => openAdjustModal(item, 'increase')} className="px-6 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 shadow-lg shadow-red-100 active:scale-95 transition-all">เติมสต๊อก</button>
                                </div>
                            ))
                        )}
                    </div>
                </section>

                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-2.5 h-8 bg-amber-500 rounded-full"></div>
                        <h3 className="text-xl font-black text-gray-800">ค้างของแถมมากกว่าสต๊อก</h3>
                    </div>
                    <div className="space-y-4">
                        {pendingButLowStock.length === 0 ? (
                            <div className="py-12 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                <p className="text-base text-gray-400">ไม่มีรายการที่ค้างมากกว่าคงเหลือ</p>
                            </div>
                        ) : (
                            pendingButLowStock.map((item) => (
                                <div key={item.id} className="rounded-2xl border border-gray-100 px-6 py-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                    <div>
                                        <p className="text-lg font-bold text-gray-800">{item.code} - {item.name}</p>
                                        <p className="text-sm text-gray-500 mt-1">คงเหลือ {item.stock} | ค้าง {item.pendingQty} | Port {item.port}</p>
                                    </div>
                                    <div className="flex gap-3">
                                        <button onClick={() => openAdjustModal(item, 'increase')} className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center hover:bg-primary-100 transition-colors active:scale-90 shadow-sm" title="เพิ่มสต๊อก">
                                            <FaArrowUp size={18} />
                                        </button>
                                        <button onClick={() => openAdjustModal(item, 'decrease')} className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center hover:bg-orange-100 transition-colors active:scale-90 shadow-sm" title="ลดสต๊อก">
                                            <FaArrowDown size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>

            {/* History Summary Footer */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
                <h3 className="text-base font-bold text-gray-700 mb-6 uppercase tracking-wider">สรุปประวัติธุรกรรมล่าสุด</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="rounded-2xl border border-blue-50 bg-blue-50/30 p-6">
                        <div className="flex items-center justify-between">
                            <p className="text-blue-800 font-black text-base">เปลี่ยนของแถม</p>
                            <FaFileContract className="text-blue-200" size={24} />
                        </div>
                        <p className="text-2xl font-black text-blue-700 mt-2">{changeRecords.length}</p>
                    </div>
                    <div className="rounded-2xl border border-orange-50 bg-orange-50/30 p-6">
                        <div className="flex items-center justify-between">
                            <p className="text-orange-800 font-black text-base">ตัดค้างของแถม</p>
                            <FaExchangeAlt className="text-orange-200" size={24} />
                        </div>
                        <p className="text-2xl font-black text-orange-700 mt-2">{cutRecords.length}</p>
                    </div>
                    <div className="rounded-2xl border border-primary-50 bg-primary-50/30 p-6">
                        <div className="flex items-center justify-between">
                            <p className="text-primary-800 font-black text-base">ขายหน้าร้าน</p>
                            <FaCashRegister className="text-primary-200" size={24} />
                        </div>
                        <p className="text-2xl font-black text-primary-700 mt-2">{saleRecords.length}</p>
                    </div>
                </div>
            </section>

            <Modal title="ปรับปรุงสต๊อก (เพิ่ม/ลด)" open={adjustModalOpen} onClose={() => setAdjustModalOpen(false)}>
                <div className="space-y-6">
                    <div className="p-4 bg-primary-50 rounded-2xl border border-primary-100">
                        <p className="text-sm text-primary-800 font-bold uppercase tracking-tight">กำลังปรับปรุงรายการ:</p>
                        <p className="text-xl font-black text-gray-900 mt-1">{adjustTarget?.code} - {adjustTarget?.name}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-500 ml-1">ประเภท</label>
                            <select value={adjustType} onChange={(e) => setAdjustType(e.target.value as 'increase' | 'decrease')} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-amber-500 text-sm font-bold">
                                <option value="increase">เพิ่มสต๊อก</option>
                                <option value="decrease">ลดสต๊อก</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-500 ml-1">จำนวน</label>
                            <input type="number" value={adjustQty} min={1} onChange={(e) => setAdjustQty(Number(e.target.value) || 1)} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-amber-500 text-sm font-black" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-500 ml-1">เหตุผล</label>
                            <input value={adjustReason} onChange={(e) => setAdjustReason(e.target.value)} placeholder="ระบุเหตุผล" className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-amber-500 text-sm" />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-50">
                        <button onClick={() => setAdjustModalOpen(false)} className="px-6 py-3 rounded-xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200 transition-colors">ยกเลิก</button>
                        <button onClick={submitAdjustStock} className="px-10 py-3 rounded-xl bg-primary-500 text-white font-black hover:bg-primary-600 shadow-xl shadow-primary-100">บันทึกข้อมูล</button>
                    </div>
                </div>
            </Modal>

            <Modal title="บันทึกเปลี่ยนของแถม/อะไหล่" open={changeModalOpen} onClose={() => setChangeModalOpen(false)}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-500 ml-1">รหัสรายการเดิม</label>
                        <input value={changeForm.oldItemCode} onChange={(e) => setChangeForm((p) => ({ ...p, oldItemCode: e.target.value }))} placeholder="ระบุรหัสเดิม" className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-blue-500 text-sm" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-500 ml-1">รหัสรายการใหม่</label>
                        <input value={changeForm.newItemCode} onChange={(e) => setChangeForm((p) => ({ ...p, newItemCode: e.target.value }))} placeholder="ระบุรหัสใหม่" className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-blue-500 text-sm" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-500 ml-1">จำนวน</label>
                        <input type="number" value={changeForm.qty} onChange={(e) => setChangeForm((p) => ({ ...p, qty: Number(e.target.value) || 1 }))} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-blue-500 text-sm font-black" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-500 ml-1">เหตุผลการเปลี่ยน</label>
                        <input value={changeForm.reason} onChange={(e) => setChangeForm((p) => ({ ...p, reason: e.target.value }))} placeholder="ระบุเหตุผล" className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-blue-500 text-sm" />
                    </div>
                </div>
                <div className="mt-8 flex justify-end gap-3 border-t border-gray-50 pt-6">
                    <button onClick={() => setChangeModalOpen(false)} className="px-6 py-3 rounded-xl bg-gray-100 text-gray-700 font-bold">ยกเลิก</button>
                    <button onClick={submitChangeGiftSpare} className="px-10 py-3 rounded-xl bg-blue-600 text-white font-black shadow-xl shadow-blue-100">บันทึกเปลี่ยน</button>
                </div>
            </Modal>

            <Modal title="ตัดของแถมที่ค้าง / สัญญา / Port" open={cutModalOpen} onClose={() => setCutModalOpen(false)}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-500 ml-1">รหัสรายการ</label>
                        <input value={cutForm.itemCode} onChange={(e) => setCutForm((p) => ({ ...p, itemCode: e.target.value }))} placeholder="ระบุรหัสสินค้า" className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-orange-500 text-sm" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-500 ml-1">จำนวนตัด</label>
                        <input type="number" value={cutForm.qty} onChange={(e) => setCutForm((p) => ({ ...p, qty: Number(e.target.value) || 1 }))} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-orange-500 text-sm font-black" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-500 ml-1">เลขสัญญา</label>
                        <input value={cutForm.contractNo} onChange={(e) => setCutForm((p) => ({ ...p, contractNo: e.target.value }))} placeholder="ระบุเลขสัญญา" className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-orange-500 text-sm" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-500 ml-1">Port</label>
                        <input value={cutForm.port} onChange={(e) => setCutForm((p) => ({ ...p, port: e.target.value }))} placeholder="ระบุ Port" className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-orange-500 text-sm" />
                    </div>
                </div>
                <div className="mt-8 flex justify-end gap-3 border-t border-gray-50 pt-6">
                    <button onClick={() => setCutModalOpen(false)} className="px-6 py-3 rounded-xl bg-gray-100 text-gray-700 font-bold">ยกเลิก</button>
                    <button onClick={submitCutPending} className="px-10 py-3 rounded-xl bg-orange-500 text-white font-black shadow-xl shadow-orange-100">บันทึกตัดค้าง</button>
                </div>
            </Modal>

            <Modal title="ขายของแถมตัดขายหน้าร้าน" open={saleModalOpen} onClose={() => setSaleModalOpen(false)}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-500 ml-1">รหัสรายการ</label>
                        <input value={saleForm.itemCode} onChange={(e) => setSaleForm((p) => ({ ...p, itemCode: e.target.value }))} placeholder="ระบุรหัสสินค้า" className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500 text-sm" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-500 ml-1">จำนวนขาย</label>
                        <input type="number" value={saleForm.qty} onChange={(e) => setSaleForm((p) => ({ ...p, qty: Number(e.target.value) || 1 }))} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500 text-sm font-black" />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-500 ml-1">ราคาขาย</label>
                        <input type="number" value={saleForm.sellPrice} onChange={(e) => setSaleForm((p) => ({ ...p, sellPrice: Number(e.target.value) || 0 }))} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-emerald-500 text-sm font-black" />
                    </div>
                </div>
                <div className="mt-8 flex justify-end gap-3 border-t border-gray-50 pt-6">
                    <button onClick={() => setSaleModalOpen(false)} className="px-6 py-3 rounded-xl bg-gray-100 text-gray-700 font-bold">ยกเลิก</button>
                    <button onClick={submitFrontSale} className="px-10 py-3 rounded-xl bg-primary-600 text-white font-black shadow-xl shadow-primary-100">บันทึกการขาย</button>
                </div>
            </Modal>
            <Modal title="บันทึกรับสินค้าเข้าสต็อกปกติ" open={receiveModalOpen} onClose={() => setReceiveModalOpen(false)} maxWidth="max-w-6xl">
                {/* Tabs Header */}
                <div className="flex border-b border-gray-200 mb-6 -mx-6 px-6">
                    <button 
                        onClick={() => setReceiveTab('receive')}
                        className={`px-6 py-3 text-sm font-bold transition-all border-b-2 ${receiveTab === 'receive' ? 'border-primary-600 text-primary-600 bg-primary-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        รับสินค้าเข้าสต็อก
                    </button>
                    <button 
                        onClick={() => setReceiveTab('items')}
                        className={`px-6 py-3 text-sm font-bold transition-all border-b-2 ${receiveTab === 'items' ? 'border-primary-600 text-primary-600 bg-primary-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                    >
                        รายการสินค้า
                    </button>
                </div>

                {receiveTab === 'receive' ? (
                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Column 1 */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">สาขาที่รับสินค้า</label>
                                    <div className="flex-1 flex gap-1">
                                        <input type="text" defaultValue="RT" className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                        <button className="px-2 bg-gray-200 border border-gray-300 rounded-lg hover:bg-gray-300"><FaBoxOpen size={12}/></button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">เลขที่ P/O</label>
                                    <div className="flex-1 flex gap-1">
                                        <input type="text" className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                        <button className="px-2 bg-gray-200 border border-gray-300 rounded-lg hover:bg-gray-300"><FaBoxOpen size={12}/></button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">พนักงานรับ</label>
                                    <div className="flex-1 flex gap-1">
                                        <input type="text" defaultValue="SP137" className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                        <button className="px-2 bg-gray-200 border border-gray-300 rounded-lg hover:bg-gray-300"><FaBoxOpen size={12}/></button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">เลขที่ใบส่งของ</label>
                                    <input type="text" defaultValue="2604027714" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">เลขที่ใบกำกับ</label>
                                    <input type="text" defaultValue="2604027714-SS" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">เครดิต</label>
                                    <div className="flex-1 flex items-center gap-2">
                                        <input type="number" defaultValue="0" className="w-20 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white text-right" />
                                        <span className="text-xs font-bold text-gray-600">วัน</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">% ส่วนลด</label>
                                    <input type="number" defaultValue="0.00" className="w-24 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white text-right" />
                                </div>
                                <div className="flex items-start gap-2 mt-4">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600 pt-2">หมายเหตุ</label>
                                    <textarea rows={4} className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white resize-none"></textarea>
                                </div>
                            </div>

                            {/* Column 2 */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">วันที่รับสินค้า</label>
                                    <input type="date" defaultValue="2026-04-11" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">รหัสเจ้าหนี้</label>
                                    <div className="flex-1 flex gap-1">
                                        <input type="text" defaultValue="P089" className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                        <button className="px-2 bg-gray-200 border border-gray-300 rounded-lg hover:bg-gray-300"><FaBoxOpen size={12}/></button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">เอกสารอ้างอิง</label>
                                    <input type="text" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">วันที่ส่งของ</label>
                                    <input type="date" defaultValue="2026-04-11" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">วันที่ใบกำกับ</label>
                                    <input type="date" defaultValue="2026-04-09" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">วันที่รับใบกำกับ</label>
                                    <input type="date" defaultValue="2026-04-11" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">วัน DUE</label>
                                    <input type="date" defaultValue="2026-04-11" className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="w-32 text-right text-xs font-bold text-gray-600">อัตราภาษี</label>
                                    <input type="number" defaultValue="7.00" className="w-24 px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white text-right" />
                                </div>
                            </div>

                            {/* Column 3 */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <label className="w-24 text-right text-xs font-bold text-gray-600">เลขที่ใบรับ</label>
                                    <div className="flex-1 flex gap-1">
                                        <input type="text" defaultValue="99IP-260400042" className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm font-bold text-red-600 focus:border-primary-500 outline-none bg-white" />
                                        <button className="px-2 bg-gray-200 border border-gray-300 rounded-lg hover:bg-gray-300"><FaBoxOpen size={12}/></button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <input type="text" defaultValue="บริษัท ไทยฮอนด้า จำกัด (สาขาที่ 0000)" readOnly className="w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm outline-none bg-gray-100 text-gray-700" />
                                </div>

                                <div className="border border-gray-300 rounded-lg p-3 bg-white mt-2">
                                    <p className="text-xs font-bold text-gray-600 mb-2 -mt-5 bg-white inline-block px-1 ml-2">ประเภทการชำระ</p>
                                    <div className="flex items-center gap-6 justify-center">
                                        <label className="flex items-center gap-2 text-sm text-gray-700">
                                            <input type="radio" name="paymentType" value="cash" className="w-4 h-4 text-primary-600" />
                                            เงินสด
                                        </label>
                                        <label className="flex items-center gap-2 text-sm text-gray-700">
                                            <input type="radio" name="paymentType" value="credit" defaultChecked className="w-4 h-4 text-primary-600" />
                                            เครดิต
                                        </label>
                                    </div>
                                </div>

                                <div className="border border-gray-300 rounded-lg p-3 bg-white mt-4">
                                    <p className="text-xs font-bold text-gray-600 mb-2 -mt-5 bg-white inline-block px-1 ml-2">ป้อนจำนวนเงินแบบ</p>
                                    <div className="flex items-center gap-6 justify-center">
                                        <label className="flex items-center gap-2 text-sm text-gray-700">
                                            <input type="radio" name="vatType" value="include" className="w-4 h-4 text-primary-600" />
                                            รวม VAT
                                        </label>
                                        <label className="flex items-center gap-2 text-sm text-gray-700">
                                            <input type="radio" name="vatType" value="exclude" defaultChecked className="w-4 h-4 text-primary-600" />
                                            แยก VAT
                                        </label>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 mt-4 px-2">
                                    <input type="checkbox" id="discountItems" defaultChecked className="w-4 h-4 text-primary-600 rounded border-gray-300" />
                                    <label htmlFor="discountItems" className="text-sm font-medium text-gray-700">ส่วนลด Items เป็นบาท</label>
                                </div>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="mt-8 pt-4 border-t border-gray-200 flex flex-wrap gap-2 justify-between">
                            <div className="flex gap-2">
                                <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white"><FaTools className="text-gray-600" /></button>
                                <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white"><FaFileContract className="text-gray-600" /></button>
                            </div>
                            <div className="flex gap-2">
                                <button className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-sm font-bold text-gray-700 flex items-center gap-2">
                                    <span className="text-red-500 text-lg leading-none">+</span> เพิ่ม
                                </button>
                                <button className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-sm font-bold text-gray-700 flex items-center gap-2">
                                    <span className="text-gray-400">ลบ</span>
                                </button>
                                <button className="px-6 py-2 border border-blue-300 rounded-lg hover:bg-blue-50 bg-white text-sm font-bold text-blue-700 flex items-center gap-2">
                                    <span className="text-blue-500 font-bold">?</span> สอบถาม
                                </button>
                                <button onClick={() => {
                                    Swal.fire('สำเร็จ', 'บันทึกรับสินค้าเรียบร้อย', 'success');
                                    setReceiveModalOpen(false);
                                }} className="px-6 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 text-sm font-bold flex items-center gap-2 shadow-sm">
                                    บันทึก
                                </button>
                                <button onClick={() => setReceiveModalOpen(false)} className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-sm font-bold text-gray-700 flex items-center gap-2">
                                    <span className="text-red-500">∅</span> ยกเลิก
                                </button>
                                <button onClick={() => setReceiveModalOpen(false)} className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-sm font-bold text-gray-700 flex items-center gap-2">
                                    <span className="text-blue-600">🚪</span> ออก
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl p-6 border border-gray-200">
                        {/* Product Name Header */}
                        <div className="bg-gray-100 p-2 rounded-lg flex items-center gap-4 mb-4 border border-gray-200">
                            <span className="text-sm font-bold text-gray-600 px-3 py-1 bg-white rounded border border-gray-300">ชื่อสินค้า</span>
                            <span className="text-sm font-bold text-primary-700">บังโคลนหน้า แดง</span>
                            <div className="ml-auto flex items-center gap-2">
                                <input type="checkbox" id="showSellPrice" className="w-4 h-4 text-primary-600 rounded" />
                                <label htmlFor="showSellPrice" className="text-xs font-bold text-gray-600">ขณะบันทึกต้องการโชว์ราคาขายแทนราคาทุน</label>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto border border-gray-200 rounded-lg">
                            <table className="w-full text-xs">
                                <thead className="bg-teal-700 text-white border-b border-gray-200">
                                    <tr>
                                        <th className="px-3 py-2.5 border-r border-teal-600 text-left font-bold w-40">รหัสสินค้า</th>
                                        <th className="px-3 py-2.5 border-r border-teal-600 text-left font-bold">เลขที่ P/O</th>
                                        <th className="px-3 py-2.5 border-r border-teal-600 text-right font-bold w-24">จำนวนสั่ง</th>
                                        <th className="px-3 py-2.5 border-r border-teal-600 text-right font-bold w-24">จำนวนรับ</th>
                                        <th className="px-3 py-2.5 border-r border-teal-600 text-right font-bold w-32">ราคาทุน/หน่วย</th>
                                        <th className="px-3 py-2.5 border-r border-teal-600 text-right font-bold w-24">ส่วนลดบาท</th>
                                        <th className="px-3 py-2.5 text-right font-bold w-24">NoUse</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {receiveItems.map((item, idx) => (
                                        <tr key={idx} className={idx === 3 ? 'bg-teal-50' : ''}>
                                            <td className="px-3 py-2 border-r border-gray-100 font-mono flex items-center gap-1">
                                                {idx === 3 && <span className="text-teal-600">▶</span>}
                                                {item.code}
                                            </td>
                                            <td className="px-3 py-2 border-r border-gray-100 text-center">{item.poNo}</td>
                                            <td className="px-3 py-2 border-r border-gray-100 text-right">{item.orderQty.toFixed(2)}</td>
                                            <td className="px-3 py-2 border-r border-gray-100 text-right text-primary-600 font-bold">{item.receiveQty.toFixed(2)}</td>
                                            <td className="px-3 py-2 border-r border-gray-100 text-right">{item.unitCost.toFixed(4)}</td>
                                            <td className="px-3 py-2 border-r border-gray-100 text-right">{item.discount}</td>
                                            <td className="px-3 py-2 text-right">{item.noUse.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                    {/* Fill empty rows */}
                                    {[...Array(6)].map((_, i) => (
                                        <tr key={`empty-${i}`} className="h-8">
                                            <td className="border-r border-gray-100"></td>
                                            <td className="border-r border-gray-100"></td>
                                            <td className="border-r border-gray-100"></td>
                                            <td className="border-r border-gray-100"></td>
                                            <td className="border-r border-gray-100"></td>
                                            <td className="border-r border-gray-100"></td>
                                            <td></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Action Buttons & Summary */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
                            {/* Left: Buttons & Middle Fields */}
                            <div className="space-y-4">
                                <div className="flex flex-wrap gap-2">
                                    <button className="flex items-center gap-1 px-3 py-1.5 border border-gray-300 rounded bg-gray-50 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-all"><span className="text-gray-400">🔄</span> Next Item</button>
                                    <button className="flex items-center gap-1 px-3 py-1.5 border border-gray-300 rounded bg-gray-50 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-all"><span className="text-gray-400">🗑️</span> Delete Item</button>
                                    <button className="flex items-center gap-1 px-3 py-1.5 border border-gray-300 rounded bg-gray-50 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-all"><span className="text-gray-400">📄</span> Add By PO</button>
                                    <button className="flex items-center gap-1 px-3 py-1.5 border border-gray-300 rounded bg-gray-50 text-xs font-bold text-gray-700 hover:bg-gray-100 transition-all"><span className="text-gray-400">📁</span> Set รหัสสินค้า</button>
                                </div>
                                <div className="flex gap-2">
                                    <button className="px-6 py-1.5 border border-gray-300 rounded bg-white text-xs font-bold text-gray-700 hover:bg-gray-50 shadow-sm">Search PO</button>
                                </div>
                                <div className="grid grid-cols-2 gap-y-3 pt-2">
                                    <div className="flex items-center justify-end pr-4 gap-2">
                                        <span className="text-xs font-bold text-gray-600">ส่วนลดพิเศษ(บาท)</span>
                                        <input type="text" defaultValue="0" className="w-32 px-3 py-1.5 rounded border border-gray-300 text-sm text-right bg-gray-100" />
                                    </div>
                                    <div className="flex items-center justify-end gap-2">
                                        <span className="text-xs font-bold text-gray-600">มูลค่าสินค้า</span>
                                        <input type="text" defaultValue="20,581.50" className="w-32 px-3 py-1.5 rounded border border-gray-300 text-sm text-right bg-gray-200 font-bold" />
                                    </div>
                                    <div className="flex items-center justify-end pr-4 gap-2">
                                        <span className="text-xs font-bold text-gray-600">ภาษีมูลค่าเพิ่ม</span>
                                        <input type="text" defaultValue="1,440.71" className="w-32 px-3 py-1.5 rounded border border-gray-300 text-sm text-right bg-gray-100" />
                                    </div>
                                </div>
                            </div>

                            {/* Right: Summary Fields */}
                            <div className="space-y-3 bg-gray-50/50 p-4 rounded-xl border border-gray-200">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-gray-600">ยอดรวมก่อนลด</span>
                                    <input type="text" defaultValue="20,581.50" className="w-32 px-3 py-1.5 rounded border border-gray-300 text-sm text-right bg-gray-200 font-bold" />
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-gray-600">ส่วนลดรวม</span>
                                    <input type="text" defaultValue="0.00" className="w-32 px-3 py-1.5 rounded border border-gray-300 text-sm text-right bg-gray-200 font-bold" />
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-gray-600">ยอดคงเหลือ</span>
                                    <input type="text" defaultValue="20,581.50" className="w-32 px-3 py-1.5 rounded border border-gray-300 text-sm text-right bg-gray-200 font-bold" />
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-gray-600">ราคารวมภาษี</span>
                                    <input type="text" defaultValue="22,022.21" className="w-40 px-3 py-2 rounded border border-gray-300 text-base text-right bg-gray-300 font-black text-primary-700" />
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer Actions */}
                        <div className="mt-8 pt-4 border-t border-gray-200 flex flex-wrap gap-2 justify-end">
                            <button className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-sm font-bold text-gray-700 flex items-center gap-2">
                                <span className="text-red-500 text-lg leading-none">+</span> เพิ่ม
                            </button>
                            <button className="px-6 py-2 border border-blue-300 rounded-lg hover:bg-blue-50 bg-white text-sm font-bold text-blue-700 flex items-center gap-2">
                                <span className="text-blue-500 font-bold">?</span> สอบถาม
                            </button>
                            <button className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm font-bold flex items-center gap-2 shadow-sm transition-all">
                                บันทึก
                            </button>
                            <button onClick={() => setReceiveModalOpen(false)} className="px-5 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-sm font-bold text-gray-700 flex items-center gap-2 transition-all">
                                <span className="text-gray-400">∅</span> ยกเลิก
                            </button>
                            <button onClick={() => setReceiveModalOpen(false)} className="px-5 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-sm font-bold text-gray-700 flex items-center gap-2 transition-all">
                                <span className="text-gray-400">🚪</span> ออก
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
            <Modal title="บันทึกค่าเสื่อมสภาพของแถม/อะไหล่" open={depreciationModalOpen} onClose={() => setDepreciationModalOpen(false)}>
                <div className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">รหัสรายการ</label>
                        <input placeholder="ระบุรหัสสินค้า" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-primary-500" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-500 ml-1">จำนวนที่เสื่อมสภาพ</label>
                            <input type="number" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-primary-500" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-500 ml-1">% ค่าเสื่อมสภาพ</label>
                            <input type="number" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-primary-500" />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">หมายเหตุ</label>
                        <textarea rows={3} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-primary-500 resize-none"></textarea>
                    </div>
                    <div className="mt-6 flex justify-end gap-2">
                        <button onClick={() => setDepreciationModalOpen(false)} className="px-5 py-2 rounded-lg bg-gray-100 text-gray-700 font-bold text-sm">ยกเลิก</button>
                        <button onClick={() => {
                            void Swal.fire('สำเร็จ', 'บันทึกรายการเสื่อมสภาพเรียบร้อย', 'success');
                            setDepreciationModalOpen(false);
                        }} className="px-6 py-2 rounded-lg bg-orange-600 text-white font-bold text-sm shadow-md shadow-orange-100">บันทึกค่าเสื่อม</button>
                    </div>
                </div>
            </Modal>

            <Modal title="นำเข้าข้อมูลของแถม/อะไหล่ (Import)" open={importModalOpen} onClose={() => setImportModalOpen(false)}>
                <div className="space-y-6">
                    <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center hover:border-primary-500 transition-all cursor-pointer relative group">
                        <input type="file" accept=".xlsx, .xls, .csv" className="absolute inset-0 opacity-0 cursor-pointer" id="import-file" onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                                void Swal.fire('สำเร็จ', `เตรียมนำเข้าไฟล์ ${file.name}`, 'success');
                                setImportModalOpen(false);
                            }
                        }} />
                        <div>
                            <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-500 mx-auto mb-4 group-hover:scale-110 transition-transform">
                                <FaArrowUp size={32} />
                            </div>
                            <p className="text-base font-bold text-gray-800">คลิกเพื่อเลือกไฟล์ หรือลากไฟล์มาวางที่นี่</p>
                            <p className="text-sm text-gray-500 mt-1">รองรับไฟล์ .xlsx, .xls และ .csv</p>
                        </div>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-xl">
                        <h4 className="text-xs font-bold text-gray-600 mb-2 uppercase tracking-wider">ข้อกำหนดไฟล์นำเข้า</h4>
                        <ul className="text-xs text-gray-500 space-y-1 list-disc pl-4">
                            <li>คอลัมน์ A: รหัสสินค้า (Item Code)</li>
                            <li>คอลัมน์ B: ชื่อรายการ (Item Name)</li>
                            <li>คอลัมน์ C: จำนวนสต๊อก (Stock)</li>
                            <li>คอลัมน์ D: ราคาทุน (Unit Price)</li>
                        </ul>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default GiftSpareStockPage;
