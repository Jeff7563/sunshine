/**
 * หน้า "สต๊อกของแถม + อะไหล่"
 * ทำหน้าที่แสดงรายการคงเหลือ จัดการการปรับปรุงสต๊อก (เพิ่ม/ลด) และฟังก์ชันด่วน เช่น การตัดค้าง หรือการขายหน้าร้าน
 */
// หน้า: สต๊อกของแถม + อะไหล่
import { useMemo, useState } from 'react';
import { FaArrowUp, FaArrowDown, FaGift, FaTools, FaExchangeAlt, FaFileContract, FaCashRegister, FaTimes } from 'react-icons/fa';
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
    },
];

const GiftSpareStockPage = () => {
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
        if (!term) return items;
        return items.filter((item) => item.code.toLowerCase().includes(term) || item.name.toLowerCase().includes(term));
    }, [items, search]);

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

    const Modal = ({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: React.ReactNode }) => {
        if (!open) return null;
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/40" onClick={onClose} />
                <section className="relative w-full max-w-2xl rounded-2xl bg-white border border-gray-100 shadow-2xl overflow-hidden">
                    <header className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h3 className="text-lg font-black text-gray-800">{title}</h3>
                        <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-500">
                            <FaTimes />
                        </button>
                    </header>
                    <div className="p-5">{children}</div>
                </section>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
                        <FaGift size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-gray-800">สต๊อกของแถม + อะไหล่</h2>
                        <p className="mt-1 text-sm text-gray-500">จัดการของแถมและอะไหล่สำหรับงานขาย, ค้างของ และการปรับปรุงสต๊อก</p>
                    </div>
                </div>
            </section>

            {/* Quick Actions Card */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-700 mb-4">รายการบันทึกด่วน</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button onClick={() => setChangeModalOpen(true)} className="text-left rounded-xl border border-blue-100 bg-blue-50/50 px-5 py-5 hover:bg-blue-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg group-hover:bg-blue-200 transition-colors">
                                <FaExchangeAlt />
                            </div>
                            <p className="font-black text-blue-800 text-base">เปลี่ยนของแถม/อะไหล่</p>
                        </div>
                        <p className="text-xs text-blue-700/70 leading-relaxed">บันทึกกรณีต้องการเปลี่ยนรายการสินค้าทดแทนรายการเดิม</p>
                    </button>
                    <button onClick={() => setCutModalOpen(true)} className="text-left rounded-xl border border-orange-100 bg-orange-50/50 px-5 py-5 hover:bg-orange-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg group-hover:bg-orange-200 transition-colors">
                                <FaFileContract />
                            </div>
                            <p className="font-black text-orange-800 text-base">ตัดของแถมที่ค้าง</p>
                        </div>
                        <p className="text-xs text-orange-700/70 leading-relaxed">ตัดค้างตามเลขสัญญาและท่าเรือ (Contract / Port)</p>
                    </button>
                    <button onClick={() => setSaleModalOpen(true)} className="text-left rounded-xl border border-primary-100 bg-primary-50/50 px-5 py-5 hover:bg-primary-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-primary-100 text-primary-600 rounded-lg group-hover:bg-primary-200 transition-colors">
                                <FaCashRegister />
                            </div>
                            <p className="font-black text-primary-800 text-base">ขายของแถมหน้าร้าน</p>
                        </div>
                        <p className="text-xs text-primary-700/70 leading-relaxed">บันทึกการขายปลีกและตัดสต๊อกทันที</p>
                    </button>
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-50 flex flex-wrap gap-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mr-2 flex items-center">Export Tools:</span>
                    <button onClick={exportStockCsv} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 transition-colors"><FaTools /> สต๊อก CSV</button>
                    <button onClick={exportStockXlsx} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 transition-colors"><FaTools /> สต๊อก Excel</button>
                    <button onClick={exportHistoryCsv} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 transition-colors"><FaExchangeAlt /> ประวัติ CSV</button>
                    <button onClick={exportHistoryXlsx} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 transition-colors"><FaExchangeAlt /> ประวัติ Excel</button>
                </div>
            </section>

            {/* Stock List Section */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h3 className="text-lg font-black text-gray-800">รายการสต๊อกปัจจุบัน</h3>
                        <p className="text-xs text-gray-500">แสดงรายการของแถมและอะไหล่ทั้งหมดที่พร้อมใช้งาน</p>
                    </div>
                    <div className="relative">
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ค้นหารหัส หรือชื่อรายการ..."
                            className="w-full md:w-64 pl-4 pr-10 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none text-sm"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 border-b border-gray-100">
                            <tr>
                                <th className="px-5 py-4 font-black">รหัส</th>
                                <th className="px-5 py-4 font-black">รายการ</th>
                                <th className="px-5 py-4 font-black">ประเภท</th>
                                <th className="px-5 py-4 font-black text-right">คงเหลือ</th>
                                <th className="px-5 py-4 font-black text-right">ค้าง</th>
                                <th className="px-5 py-4 font-black text-right">จอง</th>
                                <th className="px-5 py-4 font-black text-right">ราคา</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredItems.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50 transition-colors group">
                                    <td className="px-5 py-4 font-bold text-gray-900 group-hover:text-primary-600">{item.code}</td>
                                    <td className="px-5 py-4 text-gray-700">{item.name}</td>
                                    <td className="px-5 py-4">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                            item.category === 'ของแถม' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                                        }`}>
                                            {item.category}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-right font-black text-gray-900">{item.stock}</td>
                                    <td className="px-5 py-4 text-right text-orange-600 font-semibold">{item.pendingQty}</td>
                                    <td className="px-5 py-4 text-right text-gray-500">{item.reservedQty}</td>
                                    <td className="px-5 py-4 text-right font-medium text-gray-900">{item.unitPrice.toLocaleString('th-TH')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Warnings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section className="bg-white rounded-2xl border border-red-100 shadow-sm p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-2 h-6 bg-red-500 rounded-full"></div>
                        <h3 className="text-base font-black text-red-700">รายการที่ต้องเติมสต๊อกด่วน</h3>
                    </div>
                    <div className="space-y-3">
                        {soldButOutOfStock.length === 0 ? (
                            <div className="py-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                <p className="text-sm text-gray-400">ไม่มีรายการขาดสต๊อกในตอนนี้</p>
                            </div>
                        ) : (
                            soldButOutOfStock.map((item) => (
                                <div key={item.id} className="rounded-xl border border-red-200 bg-red-50/50 px-4 py-4 flex items-center justify-between hover:bg-red-50 transition-colors">
                                    <div>
                                        <p className="font-bold text-red-900">{item.code} - {item.name}</p>
                                        <p className="text-xs text-red-700/70 mt-0.5 font-medium">ค้าง {item.pendingQty} | คงเหลือ {item.stock} | สัญญา {item.contractNo}</p>
                                    </div>
                                    <button onClick={() => openAdjustModal(item, 'increase')} className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 shadow-sm shadow-red-200 active:scale-95 transition-all">เติมสต๊อก</button>
                                </div>
                            ))
                        )}
                    </div>
                </section>

                <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-2 h-6 bg-amber-500 rounded-full"></div>
                        <h3 className="text-base font-black text-gray-800">ค้างของแถมมากกว่าสต๊อก</h3>
                    </div>
                    <div className="space-y-3">
                        {pendingButLowStock.length === 0 ? (
                            <div className="py-8 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                <p className="text-sm text-gray-400">ไม่มีรายการที่ค้างมากกว่าคงเหลือ</p>
                            </div>
                        ) : (
                            pendingButLowStock.map((item) => (
                                <div key={item.id} className="rounded-xl border border-gray-100 px-4 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                    <div>
                                        <p className="font-bold text-gray-800">{item.code} - {item.name}</p>
                                        <p className="text-xs text-gray-500 mt-0.5">คงเหลือ {item.stock} | ค้าง {item.pendingQty} | Port {item.port}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => openAdjustModal(item, 'increase')} className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center hover:bg-primary-100 transition-colors active:scale-90" title="เพิ่มสต๊อก">
                                            <FaArrowUp />
                                        </button>
                                        <button onClick={() => openAdjustModal(item, 'decrease')} className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center hover:bg-orange-100 transition-colors active:scale-90" title="ลดสต๊อก">
                                            <FaArrowDown />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>

            {/* History Summary Footer */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-700 mb-4">สรุปประวัติธุรกรรมล่าสุด</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="rounded-xl border border-blue-50 bg-blue-50/30 p-4">
                        <div className="flex items-center justify-between">
                            <p className="text-blue-800 font-bold text-sm">เปลี่ยนของแถม</p>
                            <FaFileContract className="text-blue-200" />
                        </div>
                        <p className="text-3xl font-black text-blue-700 mt-2">{changeRecords.length}</p>
                    </div>
                    <div className="rounded-xl border border-orange-50 bg-orange-50/30 p-4">
                        <div className="flex items-center justify-between">
                            <p className="text-orange-800 font-bold text-sm">ตัดค้างของแถม</p>
                            <FaExchangeAlt className="text-orange-200" />
                        </div>
                        <p className="text-3xl font-black text-orange-700 mt-2">{cutRecords.length}</p>
                    </div>
                    <div className="rounded-xl border border-primary-50 bg-primary-50/30 p-4">
                        <div className="flex items-center justify-between">
                            <p className="text-primary-800 font-bold text-sm">ขายหน้าร้าน</p>
                            <FaCashRegister className="text-primary-200" />
                        </div>
                        <p className="text-3xl font-black text-primary-700 mt-2">{saleRecords.length}</p>
                    </div>
                </div>
            </section>

            <Modal title="ปรับปรุงสต๊อก (เพิ่ม/ลด)" open={adjustModalOpen} onClose={() => setAdjustModalOpen(false)}>
                <div className="space-y-4">
                    <div className="p-3 bg-primary-50 rounded-xl border border-primary-100">
                        <p className="text-sm text-primary-800">กำลังปรับปรุงรายการ:</p>
                        <p className="font-bold text-gray-900">{adjustTarget?.code} - {adjustTarget?.name}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-500 ml-1">ประเภท</label>
                            <select value={adjustType} onChange={(e) => setAdjustType(e.target.value as 'increase' | 'decrease')} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-amber-500">
                                <option value="increase">เพิ่มสต๊อก</option>
                                <option value="decrease">ลดสต๊อก</option>
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-500 ml-1">จำนวน</label>
                            <input type="number" value={adjustQty} min={1} onChange={(e) => setAdjustQty(Number(e.target.value) || 1)} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-amber-500" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-500 ml-1">เหตุผล</label>
                            <input value={adjustReason} onChange={(e) => setAdjustReason(e.target.value)} placeholder="ระบุเหตุผล" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-amber-500" />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                        <button onClick={() => setAdjustModalOpen(false)} className="px-5 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200 transition-colors">ยกเลิก</button>
                        <button onClick={submitAdjustStock} className="px-8 py-2.5 rounded-xl bg-primary-500 text-white font-bold hover:bg-primary-600 shadow-lg shadow-primary-100">บันทึกข้อมูล</button>
                    </div>
                </div>
            </Modal>

            <Modal title="บันทึกเปลี่ยนของแถม/อะไหล่" open={changeModalOpen} onClose={() => setChangeModalOpen(false)}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">รหัสรายการเดิม</label>
                        <input value={changeForm.oldItemCode} onChange={(e) => setChangeForm((p) => ({ ...p, oldItemCode: e.target.value }))} placeholder="ระบุรหัสเดิม" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-blue-500" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">รหัสรายการใหม่</label>
                        <input value={changeForm.newItemCode} onChange={(e) => setChangeForm((p) => ({ ...p, newItemCode: e.target.value }))} placeholder="ระบุรหัสใหม่" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-blue-500" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">จำนวน</label>
                        <input type="number" value={changeForm.qty} onChange={(e) => setChangeForm((p) => ({ ...p, qty: Number(e.target.value) || 1 }))} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-blue-500" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">เหตุผลการเปลี่ยน</label>
                        <input value={changeForm.reason} onChange={(e) => setChangeForm((p) => ({ ...p, reason: e.target.value }))} placeholder="ระบุเหตุผล" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-blue-500" />
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-2">
                    <button onClick={() => setChangeModalOpen(false)} className="px-5 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-bold">ยกเลิก</button>
                    <button onClick={submitChangeGiftSpare} className="px-8 py-2.5 rounded-xl bg-blue-600 text-white font-bold shadow-lg shadow-blue-100">บันทึก</button>
                </div>
            </Modal>

            <Modal title="ตัดของแถมที่ค้าง / สัญญา / Port" open={cutModalOpen} onClose={() => setCutModalOpen(false)}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">รหัสรายการ</label>
                        <input value={cutForm.itemCode} onChange={(e) => setCutForm((p) => ({ ...p, itemCode: e.target.value }))} placeholder="ระบุรหัสสินค้า" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-orange-500" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">จำนวนตัด</label>
                        <input type="number" value={cutForm.qty} onChange={(e) => setCutForm((p) => ({ ...p, qty: Number(e.target.value) || 1 }))} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-orange-500" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">เลขสัญญา</label>
                        <input value={cutForm.contractNo} onChange={(e) => setCutForm((p) => ({ ...p, contractNo: e.target.value }))} placeholder="ระบุเลขสัญญา" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-orange-500" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">Port</label>
                        <input value={cutForm.port} onChange={(e) => setCutForm((p) => ({ ...p, port: e.target.value }))} placeholder="ระบุ Port" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-orange-500" />
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-2">
                    <button onClick={() => setCutModalOpen(false)} className="px-5 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-bold">ยกเลิก</button>
                    <button onClick={submitCutPending} className="px-8 py-2.5 rounded-xl bg-orange-500 text-white font-bold shadow-lg shadow-orange-100">บันทึกตัดค้าง</button>
                </div>
            </Modal>

            <Modal title="ขายของแถมตัดขายหน้าร้าน" open={saleModalOpen} onClose={() => setSaleModalOpen(false)}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">รหัสรายการ</label>
                        <input value={saleForm.itemCode} onChange={(e) => setSaleForm((p) => ({ ...p, itemCode: e.target.value }))} placeholder="ระบุรหัสสินค้า" className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-emerald-500" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">จำนวนขาย</label>
                        <input type="number" value={saleForm.qty} onChange={(e) => setSaleForm((p) => ({ ...p, qty: Number(e.target.value) || 1 }))} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-emerald-500" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 ml-1">ราคาขาย</label>
                        <input type="number" value={saleForm.sellPrice} onChange={(e) => setSaleForm((p) => ({ ...p, sellPrice: Number(e.target.value) || 0 }))} className="w-full px-3 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-emerald-500" />
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-2">
                    <button onClick={() => setSaleModalOpen(false)} className="px-5 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-bold">ยกเลิก</button>
                    <button onClick={submitFrontSale} className="px-8 py-2.5 rounded-xl bg-primary-600 text-white font-bold shadow-lg shadow-primary-100">บันทึกขาย</button>
                </div>
            </Modal>
        </div>
    );
};

export default GiftSpareStockPage;
