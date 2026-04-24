/**
 * หน้า "คืนสินค้า / เปลี่ยนสินค้า" (Returns & Exchanges)
 * ทำหน้าที่:
 * 1. รับคืนสินค้าจากลูกค้า (Customer Return)
 * 2. ส่งคืนสินค้าให้ Supplier หรือคลังกลาง (Return to Source)
 * 3. บันทึกการเปลี่ยนสินค้าทดแทน (Item Exchange)
 * 4. บันทึกค่าเสื่อมสภาพสินค้า (Depreciation)
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { TbArrowBackUp, TbExchange, TbTrendingDown, TbPlus, TbSearch, TbFileText, TbHistory as TbHistoryIcon } from 'react-icons/tb';
import { FaTimes, FaArrowUp } from 'react-icons/fa';

const Modal = ({ title, open, onClose, children }: { title: string, open: boolean, onClose: () => void, children: React.ReactNode }) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
                <div className="px-8 py-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
                    <h3 className="text-2xl font-black text-gray-800 tracking-tight">{title}</h3>
                    <button onClick={onClose} className="p-2.5 hover:bg-gray-100 rounded-full text-gray-400 transition-colors"><FaTimes size={20} /></button>
                </div>
                <div className="p-0 overflow-y-auto flex-1">
                    {children}
                </div>
            </div>
        </div>
    );
};

const PremiumsReturnPage = () => {
    const [records] = useState<any[]>([
        { id: 1, docNo: 'RT-26040001', date: '24/04/2026', itemCode: '61100-K2J-TH0ZB', itemName: 'บังโคลนหน้า แดง', invoiceNo: 'INV-9714853N', invoiceQty: 10.00, returnQty: 1.00, amount: 1200.00, recordedBy: 'SP137', status: 'เรียบร้อย' },
        { id: 2, docNo: 'RT-26040002', date: '23/04/2026', itemCode: '64330-K58-TC0ZD', itemName: 'ฝาครอบข้าง ซ้าย', invoiceNo: 'INV-9714854N', invoiceQty: 50.00, returnQty: 2.00, amount: 251.50, recordedBy: 'SP042', status: 'เรียบร้อย' },
        { id: 3, docNo: 'RT-26040003', date: '22/04/2026', itemCode: '61100-K2J-TH0ZB', itemName: 'บังโคลนหน้า แดง', invoiceNo: 'INV-9714855N', invoiceQty: 5.00, returnQty: 1.00, amount: 1200.00, recordedBy: 'SP137', status: 'เรียบร้อย' },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState<'return' | 'exchange' | 'depreciation' | 'customer-return'>('return');
    const [search, setSearch] = useState('');
    const [tab, setTab] = useState<'info' | 'items'>('info');

    const submitRecord = () => {
        void Swal.fire({
            title: 'สำเร็จ',
            text: 'บันทึกรายการเรียบร้อยแล้ว',
            icon: 'success',
            confirmButtonColor: '#147a75'
        });
        setIsModalOpen(false);
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-orange-50 rounded-2xl text-orange-600 shadow-inner">
                            <TbArrowBackUp size={32} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-800 tracking-tight">คืนสินค้า / เปลี่ยนสินค้า</h2>
                            <p className="text-sm font-medium text-gray-400">จัดการรายการคืนสินค้า เปลี่ยนสินค้า และบันทึกค่าเสื่อมสภาพ</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Actions */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-700 mb-5 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                    รายการด่วน
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <button onClick={() => { setModalType('customer-return'); setIsModalOpen(true); }} className="text-left rounded-xl border border-orange-100 bg-orange-50/50 px-5 py-5 hover:bg-orange-100 transition-all active:scale-95 group shadow-sm">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg group-hover:bg-orange-200 transition-colors">
                                <TbArrowBackUp size={20} />
                            </div>
                            <p className="font-black text-orange-800 text-base">รับคืนจากลูกค้า</p>
                        </div>
                        <p className="text-xs text-orange-700/70 leading-relaxed font-medium">รับคืนสินค้าจากการเบิกอุปกรณ์ + แถม (กรณีลูกค้าคืน)</p>
                    </button>
                    <button onClick={() => { setModalType('return'); setIsModalOpen(true); }} className="text-left rounded-xl border border-orange-100 bg-orange-50/50 px-5 py-5 hover:bg-orange-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg group-hover:bg-orange-200 transition-colors">
                                <FaArrowUp size={18} />
                            </div>
                            <p className="font-black text-orange-800 text-base">บันทึกส่งคืน (สต๊อก)</p>
                        </div>
                        <p className="text-xs text-orange-700/70 leading-relaxed font-medium">ส่งสินค้าคืนผู้จำหน่ายหรือโอนคืนคลังสินค้ากลาง</p>
                    </button>
                    <button onClick={() => { setModalType('exchange'); setIsModalOpen(true); }} className="text-left rounded-xl border border-orange-100 bg-orange-50/50 px-5 py-5 hover:bg-orange-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg group-hover:bg-orange-200 transition-colors">
                                <TbExchange size={20} />
                            </div>
                            <p className="font-black text-orange-800 text-base">บันทึกเปลี่ยนสินค้า</p>
                        </div>
                        <p className="text-xs text-orange-700/70 leading-relaxed font-medium">เปลี่ยนสินค้าตัวใหม่ให้ลูกค้า และรับตัวเดิมคืน</p>
                    </button>
                    <button onClick={() => { setModalType('depreciation'); setIsModalOpen(true); }} className="text-left rounded-xl border border-orange-100 bg-orange-50/50 px-5 py-5 hover:bg-orange-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg group-hover:bg-orange-200 transition-colors">
                                <TbTrendingDown size={20} />
                            </div>
                            <p className="font-black text-orange-800 text-base">บันทึกค่าเสื่อมสภาพ</p>
                        </div>
                        <p className="text-xs text-orange-700/70 leading-relaxed font-medium">ปรับมูลค่าสินค้าตามสภาพการใช้งานหรือตำหนิ</p>
                    </button>
                </div>
            </section>

            {/* History Table */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h3 className="text-xl font-black text-gray-800">ประวัติการทำรายการ</h3>
                        <p className="text-sm text-gray-500">รายการคืน เปลี่ยน และปรับปรุงสภาพสินค้าล่าสุด</p>
                    </div>
                    <div className="relative">
                        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ค้นหาเลขที่เอกสาร/รหัสสินค้า..."
                            className="w-full md:w-80 pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-orange-500 transition-all outline-none text-sm"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm">
                    <table className="w-full text-left text-base">
                        <thead className="bg-gray-50 text-gray-600 border-b border-gray-100">
                            <tr>
                                <th className="px-5 py-5 font-black">เลขที่ใบรับคืน</th>
                                <th className="px-5 py-5 font-black">รหัสสินค้า</th>
                                <th className="px-5 py-5 font-black">ชื่อสินค้า(ไทย)</th>
                                <th className="px-5 py-5 font-black">เลขที่ Invoice</th>
                                <th className="px-5 py-5 font-black text-right">จน.ตาม Invoice</th>
                                <th className="px-5 py-5 font-black text-right">จน.ส่งคืน</th>
                                <th className="px-5 py-5 font-black text-right">รวมราคา</th>
                                <th className="px-5 py-5 font-black text-center">ผู้บันทึก</th>
                                <th className="px-5 py-5 font-black text-center">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {records.filter(r => r.docNo.includes(search) || r.itemCode.includes(search)).map((r) => (
                                <tr key={r.id} className="hover:bg-gray-50 transition-colors group">
                                    <td className="px-5 py-5 font-bold text-orange-600">
                                        <div className="flex flex-col">
                                            <span className="text-base">{r.docNo}</span>
                                            <span className="text-xs text-gray-400 font-normal">{r.date}</span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-5 font-medium text-gray-700">{r.itemCode}</td>
                                    <td className="px-5 py-5 text-gray-600">{r.itemName}</td>
                                    <td className="px-5 py-5 font-mono text-sm text-blue-600">{r.invoiceNo}</td>
                                    <td className="px-5 py-5 text-right font-bold text-gray-500">{r.invoiceQty.toFixed(2)}</td>
                                    <td className="px-5 py-5 text-right font-black text-orange-600">{r.returnQty.toFixed(2)}</td>
                                    <td className="px-5 py-5 text-right font-black text-gray-900">
                                        {r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-5 py-5 text-center">
                                        <span className="px-3 py-1 rounded-lg bg-gray-100 text-gray-600 text-xs font-bold border border-gray-200">
                                            {r.recordedBy}
                                        </span>
                                    </td>
                                    <td className="px-5 py-5 text-center">
                                        <button className="p-2.5 hover:bg-rose-50 rounded-lg text-gray-400 hover:text-rose-600 transition-colors">
                                            <TbFileText size={22} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Recording Modal */}
            <Modal title={modalType === 'customer-return' ? "รับคืนสินค้าจากการเบิกอุปกรณ์+แถม (ลูกค้าคืน)" : "บันทึกส่งของคืนผู้จำหน่าย"} open={isModalOpen} onClose={() => setIsModalOpen(false)}>
                {modalType === 'customer-return' ? (
                    <div className="flex flex-col h-full bg-gray-50/30">
                        {/* Form Section */}
                        <div className="p-8 border-b border-gray-100 bg-white">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-6">
                                {/* Row 1 */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4">
                                        <label className="text-sm font-black text-gray-500 w-32 text-right shrink-0">สาขาที่รับคืน</label>
                                        <div className="flex-1 flex gap-2">
                                            <input type="text" defaultValue="01" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-100 font-bold outline-none focus:border-rose-500 transition-all" />
                                            <button className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm"><TbSearch size={18} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <label className="text-sm font-black text-gray-500 w-32 text-right shrink-0">พนักงานรับคืน</label>
                                        <div className="flex-1 flex gap-2">
                                            <input type="text" defaultValue="SP130" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-100 font-bold outline-none" />
                                            <button className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm"><TbSearch size={18} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <label className="text-sm font-black text-gray-500 w-32 text-right shrink-0 text-blue-600">เลขที่สัญญา</label>
                                        <input type="text" defaultValue="01SC-240400028" className="flex-1 px-4 py-2.5 rounded-xl border border-blue-100 bg-blue-50/30 font-bold text-blue-700 outline-none" />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <label className="text-sm font-black text-gray-500 w-32 text-right shrink-0">รหัสลูกค้า</label>
                                        <input type="text" defaultValue="01ARS0026702" className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-100 font-bold text-gray-700 outline-none" />
                                    </div>
                                </div>

                                {/* Row 2 */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4">
                                        <label className="text-sm font-black text-gray-500 w-32 text-right shrink-0">วันที่รับคืน</label>
                                        <div className="flex-1 flex gap-2">
                                            <input type="text" defaultValue="24/04/2024" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-100 font-bold outline-none" />
                                            <button className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm"><TbHistoryIcon size={18} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <label className="text-sm font-black text-gray-500 w-32 text-right shrink-0 text-emerald-600">อ้างถึงใบเบิก</label>
                                        <div className="flex-1 flex gap-2">
                                            <input type="text" defaultValue="01PC-240400114" className="w-full px-4 py-2.5 rounded-xl border border-emerald-100 bg-emerald-50/30 font-bold text-emerald-700 outline-none" />
                                            <button className="p-2.5 bg-white border border-emerald-200 rounded-xl hover:bg-emerald-50 shadow-sm"><TbSearch size={18} className="text-emerald-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <label className="text-sm font-black text-gray-500 w-32 text-right shrink-0">วันที่ขาย</label>
                                        <input type="text" defaultValue="20/04/2024" className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-100 font-bold outline-none text-gray-600" readOnly />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <label className="text-sm font-black text-gray-500 w-32 text-right shrink-0">ชื่อลูกค้า</label>
                                        <input type="text" defaultValue="นางสาว สุดารัตน์ จำปารา" className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-100 font-bold text-gray-700 outline-none" />
                                    </div>
                                </div>

                                {/* Row 3 */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4">
                                        <label className="text-sm font-black text-gray-500 w-32 text-right shrink-0 text-rose-600">เลขที่ใบรับคืน</label>
                                        <div className="flex-1 flex gap-2">
                                            <input type="text" defaultValue="01CG-240400001" className="w-full px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 font-black text-rose-600 outline-none" />
                                            <button className="p-2.5 bg-white border border-rose-200 rounded-xl hover:bg-rose-50 shadow-sm"><TbSearch size={18} className="text-rose-400"/></button>
                                        </div>
                                    </div>
                                    <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100 flex flex-col items-center justify-center">
                                        <span className="text-rose-600 font-black text-lg animate-pulse tracking-widest">** ยกเลิก **</span>
                                        <span className="text-[10px] font-bold text-rose-400 uppercase mt-1">Status: Cancelled</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 flex items-start gap-4">
                                <label className="text-sm font-black text-gray-500 w-32 text-right pt-3 shrink-0">สาเหตุที่รับคืน</label>
                                <textarea placeholder="ระบุสาเหตุการรับคืนสินค้าจากลูกค้า..." className="flex-1 h-24 px-6 py-4 rounded-2xl border border-gray-200 bg-gray-50 font-bold text-gray-700 outline-none focus:bg-white focus:border-rose-500 transition-all shadow-inner resize-none"></textarea>
                            </div>
                        </div>

                        {/* Items Table Section */}
                        <div className="p-8 flex-1 overflow-hidden flex flex-col min-h-[400px]">
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="text-lg font-black text-gray-800 flex items-center gap-2">
                                    <TbFileText className="text-rose-600" />
                                    รายการสินค้าที่รับคืน
                                </h4>
                                <div className="flex gap-2">
                                    <button className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-black flex items-center gap-2 hover:bg-emerald-700 transition-all">
                                        <TbPlus /> เพิ่มรายการ
                                    </button>
                                    <button className="px-4 py-2 bg-rose-50 text-rose-600 border border-rose-100 rounded-xl text-xs font-black flex items-center gap-2 hover:bg-rose-100 transition-all">
                                        🗑️ ลบรายการ
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-x-auto border border-gray-200 rounded-2xl shadow-sm bg-white">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-800 text-white">
                                        <tr>
                                            <th className="w-10 p-4"></th>
                                            <th className="px-6 py-4 font-black text-left border-r border-gray-700">รหัสอุปกรณ์</th>
                                            <th className="px-6 py-4 font-black text-left border-r border-gray-700">ชื่ออุปกรณ์</th>
                                            <th className="px-6 py-4 font-black text-center border-r border-gray-700">แถม (Y/N)</th>
                                            <th className="px-6 py-4 font-black text-right border-r border-gray-700">จำนวนเบิก</th>
                                            <th className="px-6 py-4 font-black text-right">จำนวนคืน</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        <tr className="hover:bg-rose-50/30 transition-colors group">
                                            <td className="p-4 text-center text-rose-500">▶</td>
                                            <td className="px-6 py-4 font-bold text-gray-800 border-r border-gray-50">907911FAZZIO</td>
                                            <td className="px-6 py-4 font-bold text-gray-600 border-r border-gray-50">หมวกกันน็อก FAZZIO</td>
                                            <td className="px-6 py-4 text-center font-black text-emerald-600 border-r border-gray-50">Y</td>
                                            <td className="px-6 py-4 text-right font-black text-gray-400 border-r border-gray-50">0</td>
                                            <td className="px-6 py-4 text-right font-black text-rose-600 bg-rose-50/50">1</td>
                                        </tr>
                                        <tr className="hover:bg-rose-50/30 transition-colors group">
                                            <td className="p-4 text-center text-rose-500 invisible">▶</td>
                                            <td className="px-6 py-4 font-bold text-gray-800 border-r border-gray-50">FR064/FAZZIO</td>
                                            <td className="px-6 py-4 font-bold text-gray-600 border-r border-gray-50">กระเป๋า FAZZIO</td>
                                            <td className="px-6 py-4 text-center font-black text-emerald-600 border-r border-gray-50">Y</td>
                                            <td className="px-6 py-4 text-right font-black text-gray-400 border-r border-gray-50">0</td>
                                            <td className="px-6 py-4 text-right font-black text-rose-600 bg-rose-50/50">1</td>
                                        </tr>
                                        {[...Array(4)].map((_, i) => (
                                            <tr key={`empty-${i}`} className="h-14">
                                                <td className="p-4"></td>
                                                <td className="border-r border-gray-50"></td>
                                                <td className="border-r border-gray-50"></td>
                                                <td className="border-r border-gray-50"></td>
                                                <td className="border-r border-gray-50"></td>
                                                <td></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Footer Controls */}
                        <div className="px-8 py-6 border-t border-gray-200 flex justify-between items-center bg-white">
                            <div className="flex gap-3">
                                <button className="p-3 border border-gray-200 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-400 transition-all">
                                    🖨️
                                </button>
                            </div>
                            <div className="flex gap-3">
                                <button className="px-8 py-3 bg-white border border-rose-500 text-rose-600 rounded-2xl font-black text-sm hover:bg-rose-50 transition-all flex items-center gap-2">
                                    <span className="text-xl">+</span> เพิ่ม
                                </button>
                                <button className="px-8 py-3 bg-white border border-gray-200 text-gray-400 rounded-2xl font-black text-sm cursor-not-allowed">
                                    🗑️ ลบ
                                </button>
                                <button className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-black text-sm hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg shadow-blue-100">
                                    ? สอบถาม
                                </button>
                                <button onClick={submitRecord} className="px-10 py-3 bg-emerald-600 text-white rounded-2xl font-black text-sm hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-lg shadow-emerald-100">
                                    💾 บันทึก
                                </button>
                                <button onClick={() => setIsModalOpen(false)} className="px-8 py-3 bg-white border border-gray-300 text-gray-600 rounded-2xl font-black text-sm hover:bg-gray-50 transition-all">
                                    ∅ ยกเลิก
                                </button>
                                <button onClick={() => setIsModalOpen(false)} className="px-8 py-3 bg-gray-800 text-white rounded-2xl font-black text-sm hover:bg-black transition-all flex items-center gap-2">
                                    🚪 ออก
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col h-full">
                        <div className="flex gap-0 border-b border-gray-100 shrink-0 bg-gray-50/50">
                            <button onClick={() => setTab('info')} className={`px-10 py-4 text-base font-bold transition-all border-b-2 ${tab === 'info' ? 'border-rose-600 text-rose-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}>
                                ใบส่งคืนผู้จำหน่าย
                            </button>
                            <button onClick={() => setTab('items')} className={`px-10 py-4 text-base font-bold transition-all border-b-2 ${tab === 'items' ? 'border-rose-600 text-rose-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}>
                                รายการสินค้าที่ส่งคืน
                            </button>
                        </div>

                        <div className="p-0 overflow-y-auto flex-1">
                            {tab === 'info' ? (
                                <div className="p-8 animate-in fade-in duration-300">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-4">
                                        {/* Column 1 */}
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3">
                                                <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">สาขาที่ส่งคืน</label>
                                                <div className="flex-1 flex gap-1">
                                                    <input type="text" defaultValue="01" className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-gray-200 outline-none" />
                                                    <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbSearch size={18} className="text-gray-400"/></button>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">เลขที่ Invoice</label>
                                                <div className="flex-1 flex gap-1">
                                                    <input type="text" defaultValue="9714853N" className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-gray-200 outline-none" />
                                                    <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbSearch size={18} className="text-gray-400"/></button>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">วันที่ Invoice</label>
                                                <input type="text" defaultValue="02/03/2015" className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">รหัสพนักงาน</label>
                                                <div className="flex-1 flex gap-1">
                                                    <input type="text" defaultValue="C0151" className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-gray-200 outline-none" />
                                                    <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbSearch size={18} className="text-gray-400"/></button>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">วันครบดิว</label>
                                                <input type="text" defaultValue="17/04/2015" className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            </div>
                                        </div>

                                        {/* Column 2 */}
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3">
                                                <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">วันที่คืนสินค้า</label>
                                                <div className="flex-1 flex gap-1">
                                                    <input type="text" defaultValue="25/03/2015" className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-gray-200 outline-none" />
                                                    <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbHistoryIcon size={18} className="text-gray-400"/></button>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">อ้างถึงเลขที่ใบรับ</label>
                                                <input type="text" defaultValue="9714853N" className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">รหัสเจ้าหนี้</label>
                                                <input type="text" defaultValue="P001" className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">เลขที่ใบลดหนี้</label>
                                                <input type="text" defaultValue="5035513" className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">ใครเป็นคนบันทึก</label>
                                                <input type="text" defaultValue="SP137" className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm bg-gray-100 outline-none font-bold" readOnly />
                                            </div>
                                        </div>

                                        {/* Column 3 */}
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3">
                                                <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0 text-rose-600">เลขที่ใบส่งคืน</label>
                                                <div className="flex-1 flex gap-1">
                                                    <input type="text" defaultValue="01R2-150300002" className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm bg-gray-200 text-red-600 font-bold outline-none" />
                                                    <button className="px-2 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbSearch size={18} className="text-gray-400"/></button>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">วันที่ในใบกำกับ</label>
                                                <input type="text" defaultValue="02/03/2015" className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">อัตราภาษี</label>
                                                <div className="flex-1 flex items-center gap-1">
                                                    <input type="text" defaultValue="7.00" className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm text-right bg-gray-200 outline-none" />
                                                    <span className="text-sm font-bold text-gray-500">%</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <label className="text-sm font-bold text-gray-500 w-32 text-right shrink-0">วันที่ในใบลดหนี้</label>
                                                <input type="text" defaultValue="25/03/2015" className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm bg-gray-200 outline-none" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-12 border-t border-gray-100 pt-8">
                                        <div className="flex items-start gap-4">
                                            <label className="text-sm font-bold text-gray-500 w-32 text-right pt-2 shrink-0">สาเหตุการส่งคืน</label>
                                            <textarea defaultValue="คีย์สั่งรหัสผิด" className="flex-1 h-32 px-4 py-3 rounded-2xl border border-gray-300 bg-gray-200 text-sm outline-none resize-none shadow-inner"></textarea>
                                        </div>
                                        <div className="flex flex-col justify-center items-end pr-12">
                                            <div className="bg-white p-6 rounded-2xl border border-gray-200 space-y-4 min-w-[300px] shadow-sm">
                                                <p className="text-xs font-bold text-gray-400 border-b border-gray-100 pb-2 mb-2 uppercase tracking-tight">จำนวนเงินแบบ (1=รวม VAT, 2=แยก VAT)</p>
                                                <div className="flex items-center gap-10">
                                                    <label className="flex items-center gap-3 text-sm font-black text-gray-600 cursor-pointer group">
                                                        <input type="radio" name="vatType" className="w-5 h-5 text-rose-600" />
                                                        <span className="group-hover:text-rose-600 transition-colors">รวม VAT</span>
                                                    </label>
                                                    <label className="flex items-center gap-3 text-sm font-black text-gray-600 cursor-pointer group">
                                                        <input type="radio" name="vatType" defaultChecked className="w-5 h-5 text-rose-600" />
                                                        <span className="group-hover:text-rose-600 transition-colors">แยก VAT</span>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="animate-in fade-in duration-300 p-8">
                                    {/* Product Display Card */}
                                    <div className="bg-gray-100 p-5 rounded-2xl flex items-center gap-6 mb-6 border border-gray-200 shadow-inner">
                                        <span className="text-sm font-bold text-gray-500 px-5 py-2 bg-gray-50 rounded-xl border border-gray-300">ชื่อสินค้า</span>
                                        <span className="text-xl font-black text-gray-800 tracking-wide">ฝาครอบไฟสีเทา</span>
                                    </div>

                                    {/* Items Table */}
                                    <div className="overflow-x-auto border border-gray-300 rounded-2xl shadow-sm min-h-[350px] bg-white">
                                        <table className="w-full text-sm">
                                            <thead className="bg-[#147a75] text-white border-b border-[#0d5c58] text-center">
                                                <tr>
                                                    <th className="w-10 border-r border-[#ffffff20]"></th>
                                                    <th className="px-4 py-4 font-bold border-r border-[#ffffff20]">รหัสสินค้า</th>
                                                    <th className="px-4 py-4 font-bold border-r border-[#ffffff20]">เลขที่ Invoice</th>
                                                    <th className="px-4 py-4 font-bold w-32 border-r border-[#ffffff20]">จน.ตาม Invoice</th>
                                                    <th className="px-4 py-4 font-bold w-28 border-r border-[#ffffff20]">จน.ส่งคืน</th>
                                                    <th className="px-4 py-4 font-bold w-32 border-r border-[#ffffff20]">ราคา/หน่วย</th>
                                                    <th className="px-4 py-4 font-bold w-32">รวมราคา</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                <tr className="bg-white hover:bg-teal-50/30 transition-colors">
                                                    <td className="text-center border-r border-gray-100 text-xl">▶</td>
                                                    <td className="px-4 py-3 border-r border-gray-100 font-medium">4D0H414401P0</td>
                                                    <td className="px-4 py-3 border-r border-gray-100">9714853N</td>
                                                    <td className="px-4 py-3 text-right border-r border-gray-100">1.00</td>
                                                    <td className="px-4 py-3 text-right border-r border-gray-100 font-black text-orange-600">1.00</td>
                                                    <td className="px-4 py-3 text-right border-r border-gray-100 font-bold text-blue-600">172.8576</td>
                                                    <td className="px-4 py-3 text-right font-black text-gray-800">172.86</td>
                                                </tr>
                                                {[...Array(6)].map((_, i) => (
                                                    <tr key={`empty-${i}`} className="h-12">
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

                                    {/* Action Buttons */}
                                    <div className="flex gap-2 mt-4">
                                        <button className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-200 transition-all shadow-sm">! Next Item</button>
                                        <button className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-200 transition-all shadow-sm">¡ Delete Item</button>
                                    </div>

                                    {/* Summary Section */}
                                    <div className="mt-6 flex flex-col items-end gap-2">
                                        <div className="flex items-center gap-4">
                                            <span className="text-sm font-bold text-gray-500">รวม</span>
                                            <input type="text" defaultValue="172.86" className="w-32 px-3 py-2 rounded-xl border border-gray-300 text-sm text-right bg-gray-200 font-black outline-none" readOnly />
                                        </div>
                                        <div className="flex items-center gap-4 mt-2">
                                            <span className="text-sm font-bold text-gray-500">มูลค่าสินค้า</span>
                                            <input type="text" defaultValue="172.86" className="w-32 px-3 py-2 rounded-xl border border-gray-300 text-sm text-right bg-gray-200 font-black outline-none" readOnly />
                                            <span className="text-xs font-bold text-gray-400 w-10">บาท</span>
                                            <span className="text-sm font-bold text-gray-500 ml-4">ภาษีมูลค่าเพิ่ม</span>
                                            <input type="text" defaultValue="12.10" className="w-32 px-3 py-2 rounded-xl border border-gray-300 text-sm text-right bg-gray-200 font-black outline-none" readOnly />
                                            <span className="text-xs font-bold text-gray-400 w-10">บาท</span>
                                            <span className="text-base font-black text-gray-700 ml-6 uppercase">รวมทั้งสิ้น</span>
                                            <input type="text" defaultValue="184.96" className="w-40 px-4 py-2 rounded-xl border border-gray-400 text-xl text-right bg-gray-300 font-black text-orange-700 outline-none shadow-inner" readOnly />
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
                                <button className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-orange-50 text-xs font-bold text-gray-700 flex items-center gap-1.5 transition-all">
                                    <span className="text-orange-500 text-lg font-black">+</span> เพิ่ม
                                </button>
                                <button className="px-4 py-2 border border-gray-200 rounded-lg bg-white opacity-40 cursor-not-allowed text-xs font-bold text-gray-400 flex items-center gap-1.5">
                                    <span className="text-base">🗑️</span> ลบ
                                </button>
                                <button className="px-4 py-2 border border-orange-300 rounded-lg bg-white hover:bg-orange-50 text-xs font-bold text-orange-700 flex items-center gap-1.5 transition-all">
                                    <span className="text-orange-500 text-base font-black">?</span> สอบถาม
                                </button>
                                <button onClick={submitRecord} className="px-8 py-2 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 text-sm flex items-center gap-2 shadow-md shadow-orange-100 transition-all">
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
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default PremiumsReturnPage;
