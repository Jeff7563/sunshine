/**
 * หน้า "บันทึกรับสินค้า" (Stock Receiving)
 * ทำหน้าที่:
 * 1. บันทึกการรับของแถม/อะไหล่ เข้าสู่สต๊อกตามใบสั่งซื้อ (P/O)
 * 2. ตรวจสอบสถานะและจำนวนสินค้าที่ได้รับจาก Supplier
 * 3. ออกเอกสารใบรับสินค้าเข้าคลัง
 */
import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { TbTruckDelivery, TbHistory, TbBox, TbTools, TbFileText, TbPlus, TbSearch } from 'react-icons/tb';
import { FaBoxOpen, FaTimes, FaArrowUp, FaFileContract, FaExchangeAlt, FaCashRegister, FaArrowDown } from 'react-icons/fa';
import * as XLSX from 'xlsx';

const PremiumsReceivePage = () => {
    const [records, setRecords] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [importModalOpen, setImportModalOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [receiveTab, setReceiveTab] = useState<'receive' | 'items'>('receive');
    const [receiveItems, setReceiveItems] = useState([
        { code: '61100-K2J-TH0ZB', poNo: '-', orderQty: 20.00, receiveQty: 20.00, unitCost: 280.1500, discount: 0, noUse: 0.00 },
        { code: '64330-K58-TC0ZD', poNo: '-', orderQty: 30.00, receiveQty: 30.00, unitCost: 125.7500, discount: 0, noUse: 0.00 },
        { code: '61100-K2J-TH0ZB', poNo: '-', orderQty: 20.00, receiveQty: 20.00, unitCost: 280.1500, discount: 0, noUse: 0.00 },
        { code: '61100-K2J-TH0ZB', poNo: '-', orderQty: 20.00, receiveQty: 20.00, unitCost: 280.1500, discount: 0, noUse: 0.00 },
    ]);

    const exportToExcel = () => {
        if (records.length === 0) {
            void Swal.fire('ยังไม่มีข้อมูล', 'ยังไม่มีรายการรับสินค้าสำหรับ Export', 'info');
            return;
        }
        const rows = records.map(r => ({
            'เลขที่ใบรับ': r.docNo,
            'วันที่รับ': r.receiveDate,
            'ผู้จำหน่าย': r.supplier,
            'รหัสสินค้า': r.productCode,
            'จำนวน': r.qty,
            'คลัง': r.warehouse
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'ReceiveHistory');
        XLSX.writeFile(wb, `receive-history-${Date.now()}.xlsx`);
        void Swal.fire('สำเร็จ', 'Export ข้อมูลเป็น Excel เรียบร้อย', 'success');
    };

    const submitReceive = () => {
        void Swal.fire({
            title: 'สำเร็จ',
            text: 'บันทึกรับสินค้าเรียบร้อย',
            icon: 'success',
            position: 'top',
        });
        // Mock add record
        setRecords(prev => [{
            id: Date.now(),
            docNo: `99IP-${new Date().getTime().toString().slice(-9)}`,
            receiveDate: new Date().toLocaleDateString('th-TH'),
            supplier: 'บริษัท ไทยฮอนด้า จำกัด',
            productCode: 'MIXED-ITEMS',
            qty: receiveItems.length,
            warehouse: 'RT'
        }, ...prev]);
        setIsModalOpen(false);
    };

    const Modal = ({ title, open, onClose, children, maxWidth = 'max-w-6xl' }: { title: string; open: boolean; onClose: () => void; children: React.ReactNode; maxWidth?: string }) => {
        if (!open) return null;
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
                <section className={`relative w-full ${maxWidth} rounded-2xl bg-white border border-gray-100 shadow-2xl overflow-hidden max-h-[95vh] flex flex-col`}>
                    <header className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-gray-50/50">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center text-primary-500">
                                <TbTruckDelivery size={24} />
                            </div>
                            <h3 className="text-xl font-black text-gray-800">{title}</h3>
                        </div>
                        <button onClick={onClose} className="w-10 h-10 rounded-xl hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors">
                            <FaTimes size={20} />
                        </button>
                    </header>
                    <div className="p-6 overflow-y-auto bg-white">{children}</div>
                </section>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-orange-50 rounded-2xl text-orange-600 shadow-inner">
                            <TbTruckDelivery size={32} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-800 tracking-tight">การรับสินค้า (Receiving)</h2>
                            <p className="text-sm font-medium text-gray-400">ระบบติดตามและบันทึกรายการของแถม/อะไหล่เข้าคลังสินค้า</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Actions Card */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-700 mb-5 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                    รายการบันทึกด่วน
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <button onClick={() => setIsModalOpen(true)} className="text-left rounded-xl border border-orange-100 bg-orange-50/50 px-5 py-5 hover:bg-orange-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg group-hover:bg-orange-200 transition-colors">
                                <FaBoxOpen size={18} />
                            </div>
                            <p className="font-black text-primary-800 text-lg">บันทึกรับสินค้าปกติ</p>
                        </div>
                        <p className="text-sm text-primary-700/70 leading-relaxed">บันทึกการรับสินค้าเข้าสต็อกจากการซื้อปกติ</p>
                    </button>
                    <button onClick={() => setImportModalOpen(true)} className="text-left rounded-xl border border-indigo-100 bg-indigo-50/50 px-6 py-6 hover:bg-indigo-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2.5 bg-indigo-100 text-indigo-600 rounded-lg group-hover:bg-indigo-200 transition-colors">
                                <FaArrowUp size={20} />
                            </div>
                            <p className="font-black text-indigo-800 text-lg">นำเข้าข้อมูล (Import)</p>
                        </div>
                        <p className="text-sm text-indigo-700/70 leading-relaxed">นำเข้ารายการจากไฟล์ Excel/CSV แทนการคีย์มือ</p>
                    </button>
                    <button className="text-left rounded-xl border border-amber-100 bg-amber-50/50 px-6 py-6 hover:bg-amber-100 transition-all active:scale-95 group opacity-50 cursor-not-allowed">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2.5 bg-amber-100 text-amber-600 rounded-lg">
                                <FaFileContract size={20} />
                            </div>
                            <p className="font-black text-amber-800 text-lg">รับจาก P/O ค้าง</p>
                        </div>
                        <p className="text-sm text-amber-700/70 leading-relaxed">ดึงรายการที่สั่งซื้อไว้แต่ยังไม่ได้รับ (Pending PO)</p>
                    </button>
                    <button className="text-left rounded-xl border border-emerald-100 bg-emerald-50/50 px-6 py-6 hover:bg-emerald-100 transition-all active:scale-95 group opacity-50 cursor-not-allowed">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2.5 bg-emerald-100 text-emerald-600 rounded-lg">
                                <FaCashRegister size={20} />
                            </div>
                            <p className="font-black text-emerald-800 text-lg">บันทึกรับเร่งด่วน</p>
                        </div>
                        <p className="text-sm text-emerald-700/70 leading-relaxed">กรณีรับสินค้าเข้าก่อนมีเอกสาร P/O (Urgent)</p>
                    </button>
                </div>
                
                <div className="mt-8 pt-8 border-t border-gray-50 flex flex-wrap gap-3">
                    <span className="text-sm font-bold text-gray-400 uppercase tracking-widest mr-2 flex items-center">Export Tools:</span>
                    <button onClick={exportToExcel} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-sm font-bold hover:bg-gray-200 transition-colors"><TbTools size={18} /> ประวัติ Excel</button>
                    <button className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-sm font-bold hover:bg-gray-200 transition-colors"><TbTools size={18} /> ประวัติ CSV</button>
                </div>
            </section>

            {/* Modal for Recording */}
            <Modal title="บันทึกรับสินค้าเข้าสต็อกปกติ" open={isModalOpen} onClose={() => setIsModalOpen(false)}>
                <div className="flex gap-0 border-b border-gray-100 shrink-0 bg-gray-50/50">
                    <button 
                        onClick={() => setReceiveTab('receive')}
                        className={`px-10 py-4 text-base font-bold transition-all border-b-2 ${receiveTab === 'receive' ? 'border-primary-600 text-primary-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                    >
                        รับสินค้าเข้าสต็อก
                    </button>
                    <button 
                        onClick={() => setReceiveTab('items')}
                        className={`px-10 py-4 text-base font-bold transition-all border-b-2 ${receiveTab === 'items' ? 'border-primary-600 text-primary-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                    >
                        รายการสินค้า ({receiveItems.length})
                    </button>
                </div>

                <div className="p-0 overflow-y-auto flex-1">
                    {receiveTab === 'receive' ? (
                        <div className="p-6 animate-in fade-in duration-300">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-3">
                                {/* Column 1 */}
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">สาขาที่รับสินค้า</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" defaultValue="RT" className="w-full px-3 py-1.5 rounded border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbSearch size={16} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">เลขที่ P/O</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" className="w-full px-3 py-1.5 rounded border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbSearch size={16} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">พนักงานรับ</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" defaultValue="SP137" className="w-full px-3 py-1.5 rounded border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbSearch size={16} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">เลขที่ใบส่งของ</label>
                                        <input type="text" defaultValue="2604027714" className="flex-1 px-3 py-1.5 rounded border border-gray-300 text-sm bg-gray-200 outline-none" />
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">เลขที่ใบกำกับ</label>
                                        <input type="text" defaultValue="2604027714-SS" className="flex-1 px-3 py-1.5 rounded border border-gray-300 text-sm bg-gray-200 outline-none" />
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">เครดิต</label>
                                        <div className="flex-1 flex items-center gap-3">
                                            <input type="text" defaultValue="0" className="w-full px-3 py-1.5 rounded border border-gray-300 text-sm text-right bg-gray-200 outline-none" />
                                            <span className="text-sm font-bold text-gray-500">วัน</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">% ส่วนลด</label>
                                        <input type="text" defaultValue="0.00" className="flex-1 px-3 py-1.5 rounded border border-gray-300 text-sm text-right bg-gray-200 outline-none" />
                                    </div>
                                </div>

                                {/* Column 2 */}
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">วันที่รับสินค้า</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" defaultValue="11/04/2026" className="w-full px-3 py-1.5 rounded border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbHistory size={16} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">รหัสเจ้าหนี้</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" defaultValue="P089" className="w-full px-3 py-1.5 rounded border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbSearch size={16} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">เอกสารอ้างอิง</label>
                                        <input type="text" className="flex-1 px-3 py-1.5 rounded border border-gray-300 text-sm bg-gray-200 outline-none" />
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">วันที่ส่งของ</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" defaultValue="11/04/2026" className="w-full px-3 py-1.5 rounded border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbHistory size={16} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">วันที่ในใบกำกับ</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" defaultValue="09/04/2026" className="w-full px-3 py-1.5 rounded border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbHistory size={16} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">วันที่รับใบกำกับ</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" defaultValue="11/04/2026" className="w-full px-3 py-1.5 rounded border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbHistory size={16} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">วัน DUE</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" defaultValue="11/04/2026" className="w-full px-3 py-1.5 rounded border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbHistory size={16} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">อัตราภาษี</label>
                                        <input type="text" defaultValue="7.00" className="flex-1 px-3 py-1.5 rounded border border-gray-300 text-sm text-right bg-gray-200 outline-none" />
                                    </div>
                                </div>

                                {/* Column 3 */}
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0 text-red-600">เลขที่ใบรับ</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" defaultValue="99IP-260400042" className="w-full px-3 py-1.5 rounded border border-gray-300 text-sm bg-gray-200 text-red-600 font-bold outline-none" />
                                            <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbSearch size={16} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="p-3 bg-gray-50 border border-gray-200 rounded text-xs font-bold text-gray-600 truncate">
                                        บริษัท ไทยฮอนด้า จำกัด (สาขาที่ 0000)
                                    </div>

                                    <div className="mt-4 space-y-5">
                                        <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3 shadow-sm">
                                            <p className="text-xs font-bold text-gray-400 border-b border-gray-100 pb-1.5 mb-2">ประเภทการชำระ</p>
                                            <div className="flex items-center gap-6">
                                                <label className="flex items-center gap-2 text-sm font-bold text-gray-600 cursor-pointer">
                                                    <input type="radio" name="paymentType" className="w-4 h-4 text-primary-600" /> เงินสด
                                                </label>
                                                <label className="flex items-center gap-2 text-sm font-bold text-gray-600 cursor-pointer">
                                                    <input type="radio" name="paymentType" defaultChecked className="w-4 h-4 text-primary-600" /> เครดิต
                                                </label>
                                            </div>
                                        </div>
                                        <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3 shadow-sm">
                                            <p className="text-xs font-bold text-gray-400 border-b border-gray-100 pb-1.5 mb-2">ป้อนจำนวนเงินแบบ</p>
                                            <div className="flex items-center gap-6">
                                                <label className="flex items-center gap-2 text-sm font-bold text-gray-600 cursor-pointer">
                                                    <input type="radio" name="vatType" className="w-4 h-4 text-primary-600" /> รวม VAT
                                                </label>
                                                <label className="flex items-center gap-2 text-sm font-bold text-gray-600 cursor-pointer">
                                                    <input type="radio" name="vatType" defaultChecked className="w-4 h-4 text-primary-600" /> แยก VAT
                                                </label>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 ml-1">
                                            <input type="checkbox" defaultChecked className="w-4 h-4 text-primary-600 rounded" />
                                            <span className="text-xs font-bold text-gray-500 italic">ส่วนลด Items เป็นบาท</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 flex items-start gap-3">
                                <label className="text-[11px] font-bold text-gray-500 w-24 text-right pt-1 shrink-0">หมายเหตุ</label>
                                <div className="flex-1 flex flex-col items-end gap-2">
                                    <textarea className="w-full h-24 px-3 py-2 rounded border border-gray-300 bg-gray-200 text-xs outline-none resize-none shadow-inner"></textarea>
                                    <button className="px-4 py-1 bg-gray-100 border border-gray-300 rounded text-[11px] font-bold text-gray-600 hover:bg-gray-200 flex items-center gap-1.5 transition-all shadow-sm">
                                        <TbBox size={14}/> เจ้าหนี้
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="p-4 animate-in fade-in duration-300">
                             {/* Product Display Card */}
                             <div className="bg-gray-100 p-4 rounded-xl flex items-center gap-6 mb-6 border border-gray-200 shadow-inner">
                                <span className="text-sm font-bold text-gray-500 px-4 py-1.5 bg-gray-50 rounded-lg border border-gray-300">ชื่อสินค้า</span>
                                <span className="text-lg font-black text-gray-800 tracking-wide">บังโคลนหน้า แดง</span>
                                <div className="ml-auto flex items-center gap-4">
                                    <label className="flex items-center gap-2 text-xs font-bold text-gray-500 cursor-pointer">
                                        <input type="checkbox" className="w-4 h-4 text-teal-600 rounded" />
                                        ขณะบันทึกต้องการโชว์ราคาขายแทนราคาทุน
                                    </label>
                                </div>
                            </div>

                            {/* Items Table */}
                            <div className="overflow-x-auto border border-gray-300 rounded-xl shadow-sm min-h-[300px] bg-white">
                                <table className="w-full text-sm">
                                    <thead className="bg-[#147a75] text-white border-b border-[#0d5c58] text-center">
                                        <tr>
                                            <th className="w-8 border-r border-[#ffffff20]"></th>
                                            <th className="px-4 py-3 font-bold border-r border-[#ffffff20]">รหัสสินค้า</th>
                                            <th className="px-4 py-3 font-bold border-r border-[#ffffff20]">เลขที่ P/O</th>
                                            <th className="px-4 py-3 font-bold w-24 border-r border-[#ffffff20]">จำนวนสั่ง</th>
                                            <th className="px-4 py-3 font-bold w-24 border-r border-[#ffffff20]">จำนวนรับ</th>
                                            <th className="px-4 py-3 font-bold w-36 border-r border-[#ffffff20]">ราคาทุน/หน่วย</th>
                                            <th className="px-4 py-3 font-bold w-24 border-r border-[#ffffff20]">ส่วนลดบาท</th>
                                            <th className="px-4 py-3 font-bold w-24">NoUse</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {receiveItems.map((item, idx) => (
                                            <tr key={idx} className="bg-white hover:bg-teal-50/30 transition-colors">
                                                <td className="text-center border-r border-gray-100 text-lg">{idx === 3 ? '▶' : ''}</td>
                                                <td className="px-4 py-2.5 border-r border-gray-100 font-medium">{item.code}</td>
                                                <td className="px-4 py-2.5 border-r border-gray-100 text-center">{item.poNo}</td>
                                                <td className="px-4 py-2.5 text-right border-r border-gray-100">{item.orderQty.toFixed(2)}</td>
                                                <td className="px-4 py-2.5 text-right border-r border-gray-100 font-bold text-gray-800">{item.receiveQty.toFixed(2)}</td>
                                                <td className="px-4 py-2.5 text-right border-r border-gray-100 font-bold text-blue-600">{item.unitCost.toLocaleString(undefined, { minimumFractionDigits: 4 })}</td>
                                                <td className="px-4 py-2.5 text-right border-r border-gray-100">{item.discount.toFixed(2)}</td>
                                                <td className="px-4 py-2.5 text-right">{item.noUse.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                        {[...Array(6)].map((_, i) => (
                                            <tr key={`empty-${i}`} className="h-10">
                                                <td className="border-r border-gray-100"></td><td className="border-r border-gray-100"></td><td className="border-r border-gray-100"></td><td className="border-r border-gray-100"></td><td className="border-r border-gray-100"></td><td className="border-r border-gray-100"></td><td className="border-r border-gray-100"></td><td></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Summary Section */}
                            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <div className="flex flex-wrap gap-1">
                                        <button className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-[10px] font-bold text-gray-600 hover:bg-gray-200 flex items-center gap-1"><TbHistory size={12}/> Next Item</button>
                                        <button className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-[10px] font-bold text-gray-600 hover:bg-gray-200 flex items-center gap-1"><FaTimes size={10}/> Delete Item</button>
                                        <button className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-[10px] font-bold text-gray-600 hover:bg-gray-200 flex items-center gap-1"><TbFileText size={12}/> Add By PO</button>
                                        <button className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-[10px] font-bold text-gray-600 hover:bg-gray-200 flex items-center gap-1"><TbBox size={12}/> Set รหัสสินค้า</button>
                                    </div>
                                    <div className="flex gap-1">
                                        <button className="px-4 py-1 bg-gray-100 border border-gray-300 rounded text-[11px] font-bold text-gray-600 hover:bg-gray-200 shadow-sm">Search PO</button>
                                    </div>
                                    <div className="grid grid-cols-1 gap-1 max-w-[280px] pt-2">
                                        <div className="flex items-center gap-3">
                                            <span className="text-[11px] font-bold text-gray-500 w-24 text-right">ส่วนลดพิเศษ(บาท)</span>
                                            <input type="text" defaultValue="0" className="w-24 px-2 py-1 rounded border border-gray-300 text-xs text-right bg-white font-bold outline-none" />
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-[11px] font-bold text-gray-500 w-24 text-right">มูลค่าสินค้า</span>
                                            <input type="text" defaultValue="20,581.50" className="w-24 px-2 py-1 rounded border border-gray-300 text-xs text-right bg-gray-200 font-bold outline-none" readOnly />
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-[11px] font-bold text-gray-500 w-24 text-right">ภาษีมูลค่าเพิ่ม</span>
                                            <input type="text" defaultValue="1,440.71" className="w-24 px-2 py-1 rounded border border-gray-300 text-xs text-right bg-gray-200 font-bold outline-none" readOnly />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-1 flex flex-col items-end">
                                    <div className="flex items-center gap-4">
                                        <span className="text-[11px] font-bold text-gray-600 uppercase tracking-tight">ยอดรวมก่อนลด</span>
                                        <input type="text" defaultValue="20,581.50" className="w-32 px-2 py-1 rounded border border-gray-300 text-xs text-right bg-gray-200 font-black outline-none" readOnly />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-[11px] font-bold text-gray-600 uppercase tracking-tight">ส่วนลดรวม</span>
                                        <input type="text" defaultValue="0.00" className="w-32 px-2 py-1 rounded border border-gray-300 text-xs text-right bg-gray-200 font-black outline-none" readOnly />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-[11px] font-bold text-gray-600 uppercase tracking-tight">ยอดคงเหลือ</span>
                                        <input type="text" defaultValue="20,581.50" className="w-32 px-2 py-1 rounded border border-gray-300 text-xs text-right bg-gray-200 font-black outline-none" readOnly />
                                    </div>
                                    <div className="flex items-center gap-4 mt-3">
                                        <span className="text-xs font-black text-teal-700 uppercase tracking-tight">ราคารวมภาษี</span>
                                        <input type="text" defaultValue="22,022.21" className="w-44 px-3 py-2 rounded border border-gray-400 text-lg text-right bg-gray-300 font-black text-rose-700 outline-none" readOnly />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="px-6 py-4 border-t border-gray-200 flex flex-wrap items-center gap-3 bg-white shrink-0">
                    <div className="flex-1 flex gap-2">
                        <button className="p-2.5 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-gray-500 transition-colors">
                            <TbFileText size={20} />
                        </button>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-orange-50 text-xs font-bold text-gray-700 flex items-center gap-1.5 transition-all">
                            <span className="text-orange-500 text-lg font-black">+</span> เพิ่ม
                        </button>
                        <button className="px-4 py-2 border border-gray-200 rounded-lg bg-white opacity-40 cursor-not-allowed text-xs font-bold text-gray-400 flex items-center gap-1.5">
                            <span className="text-base">🗑️</span> ลบ
                        </button>
                        <button className="px-4 py-2 border border-orange-300 rounded-lg bg-white hover:bg-orange-50 text-xs font-bold text-orange-700 flex items-center gap-1.5 transition-all">
                            <span className="text-orange-500 text-base font-black">?</span> สอบถาม
                        </button>
                        <button onClick={submitReceive} className="px-8 py-2 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 text-sm flex items-center gap-2 shadow-md shadow-orange-100 transition-all">
                            บันทึก
                        </button>
                        <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-xs font-bold text-gray-700 flex items-center gap-1.5 transition-all">
                            ยกเลิก
                        </button>
                        <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-900 text-white rounded-lg font-bold text-xs hover:bg-black transition-all flex items-center gap-1.5">
                            ออก
                        </button>
                    </div>
                </div>
            </Modal>

            {/* List Section */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h3 className="text-xl font-black text-gray-800">ประวัติการรับสินค้า</h3>
                        <p className="text-sm text-gray-500">รายการใบรับสินค้าของแถมและอะไหล่ทั้งหมด</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="ค้นหาเลขที่เอกสาร..."
                                className="w-full md:w-64 pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none text-sm"
                            />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 border-b border-gray-100">
                            <tr>
                                <th className="px-5 py-4 font-black">เลขที่ใบรับ</th>
                                <th className="px-5 py-4 font-black">วันที่รับ</th>
                                <th className="px-5 py-4 font-black">ผู้จำหน่าย</th>
                                <th className="px-5 py-4 font-black">รายการสินค้า</th>
                                <th className="px-5 py-4 font-black text-right">จำนวน</th>
                                <th className="px-5 py-4 font-black text-center">คลัง</th>
                                <th className="px-5 py-4 font-black text-center">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-gray-700">
                            {records.length > 0 ? (
                                records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase())).map((record) => (
                                    <tr key={record.id} className="hover:bg-gray-50 transition-colors group text-xs md:text-sm">
                                        <td className="px-5 py-4 font-bold text-teal-600 text-sm md:text-base">{record.docNo}</td>
                                        <td className="px-5 py-4 text-gray-700 text-sm md:text-base">{record.receiveDate}</td>
                                        <td className="px-5 py-4 text-gray-700 font-medium text-sm md:text-base">{record.supplier}</td>
                                        <td className="px-5 py-4">
                                            <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-wider">
                                                {record.productCode}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-right font-black text-gray-900 text-base">{record.qty}</td>
                                        <td className="px-5 py-4 text-center">
                                            <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-bold">
                                                {record.warehouse}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-center">
                                            <button className="p-2 hover:bg-teal-50 rounded-lg text-gray-400 hover:text-teal-600 transition-colors">
                                                <TbFileText size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="px-5 py-12 text-center text-gray-400 italic">
                                        ยังไม่มีข้อมูลการรับสินค้า
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

export default PremiumsReceivePage;
