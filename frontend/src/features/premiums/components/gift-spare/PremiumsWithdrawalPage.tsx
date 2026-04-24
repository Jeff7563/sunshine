/**
 * หน้า "บันทึกใบเบิกสินค้า (Picking Slip)" (Withdrawal)
 * ทำหน้าที่:
 * 1. สร้างใบเบิกของแถม/อะไหล่ เพื่อจ่ายให้ลูกค้า
 * 2. คำนวณภาษี (VAT) และส่วนลดสำหรับรายการเบิก
 * 3. ติดตามและแสดงประวัติการเบิกสินค้า (Picking History)
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbClipboardList, 
    TbSearch, 
    TbPlus, 
    TbTrash, 
    TbFileText, 
    TbTruck,
    TbUser,
    TbCalculator,
    TbReceipt,
    TbDeviceFloppy,
    TbBulb
} from 'react-icons/tb';
import { FaTimes, FaPrint, FaFileInvoice } from 'react-icons/fa';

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

const PremiumsWithdrawalPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [tab, setTab] = useState<'info' | 'items'>('info');
    const [search, setSearch] = useState('');
    const [records, setRecords] = useState<any[]>([
        { id: 1, docNo: 'PK-26040001', date: '24/04/2026', customer: 'นางสาว สมใจ ดีงาม', total: 0.00, status: 'เบิกแล้ว' },
        { id: 2, docNo: 'PK-26040002', date: '23/04/2026', customer: 'นาย มานะ ขยันเรียน', total: 1500.00, status: 'เบิกแล้ว' },
    ]);

    const submitWithdrawal = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'ต้องการบันทึกใบเบิกสินค้า (Picking Slip) นี้หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            cancelButtonColor: '#d33',
            confirmButtonText: 'บันทึก',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกใบเบิกสินค้าเรียบร้อยแล้ว', 'success');
                setIsModalOpen(false);
            }
        });
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header Section */}
            <section className="rounded-[24px] border border-gray-100 bg-white p-8 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                        <div className="p-4 bg-orange-50 rounded-[20px] text-orange-600 shadow-inner">
                            <TbClipboardList size={32} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-800 tracking-tight">บันทึกใบเบิกสินค้า (Picking Slip)</h2>
                            <p className="mt-1 text-sm text-gray-500 font-medium">จัดการรายการเบิกของแถมและอะไหล่เพื่อจ่ายให้ลูกค้า (ขายปลีก/ขายส่ง)</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-8 py-3 bg-orange-600 text-white rounded-[16px] font-black text-base hover:bg-orange-700 transition-all active:scale-95 shadow-xl shadow-orange-100"
                    >
                        <TbPlus size={20} />
                        สร้างใบเบิกใหม่
                    </button>
                </div>
            </section>

            {/* Picking History */}
            <section className="bg-white rounded-[40px] border border-gray-100 shadow-2xl overflow-hidden">
                <div className="p-6 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <TbReceipt size={22} className="text-orange-600" />
                        <h3 className="text-lg font-black text-gray-800">ประวัติการเบิกสินค้า</h3>
                    </div>
                    <div className="relative">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ค้นหาเลขที่ใบเบิก/ลูกค้า..."
                            className="pl-12 pr-6 py-3 rounded-2xl border border-gray-100 bg-white focus:border-orange-500 transition-all outline-none font-bold text-gray-700 w-80 shadow-sm"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50/50 text-gray-400 border-b border-gray-100">
                            <tr>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px]">เลขที่ใบเบิก</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px]">วันที่เบิก</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px]">ลูกค้า</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px] text-right">ยอดเงินรวม</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px] text-center">สถานะ</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px] text-center">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {records.filter(r => r.docNo.includes(search) || r.customer.includes(search)).map((r) => (
                                <tr key={r.id} className="hover:bg-orange-50/30 transition-all group">
                                    <td className="px-8 py-6 font-black text-orange-600">{r.docNo}</td>
                                    <td className="px-8 py-6 text-sm font-bold text-gray-500">{r.date}</td>
                                    <td className="px-8 py-6 font-bold text-gray-700">{r.customer}</td>
                                    <td className="px-8 py-6 text-right font-black text-gray-800">
                                        {r.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <span className="px-3 py-1 bg-orange-50 text-orange-600 rounded-lg text-[10px] font-black uppercase tracking-wider border border-orange-100">
                                            {r.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <button className="p-2 text-gray-400 hover:text-orange-600 transition-colors">
                                            <TbFileText size={20} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Withdrawal Modal */}
            <Modal title="บันทึกใบเบิกสินค้า (Picking Slip)" open={isModalOpen} onClose={() => setIsModalOpen(false)}>
                <div className="flex flex-col h-full bg-gray-50/30">
                    {/* Tabs */}
                    <div className="flex border-b border-gray-100 bg-white sticky top-0 z-10">
                        <button 
                            onClick={() => setTab('info')}
                            className={`px-8 py-3.5 text-base font-black transition-all border-b-4 ${tab === 'info' ? 'border-orange-600 text-orange-700 bg-orange-50/30' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                        >
                            เลขที่ใบเบิกสินค้า
                        </button>
                        <button 
                            onClick={() => setTab('items')}
                            className={`px-8 py-3.5 text-base font-black transition-all border-b-4 ${tab === 'items' ? 'border-orange-600 text-orange-700 bg-orange-50/30' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                        >
                            รายการเบิกสินค้า
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {tab === 'info' ? (
                            <div className="p-6 animate-in fade-in duration-300">
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                    {/* Left Column - Main Details */}
                                    <div className="lg:col-span-8 space-y-6">
                                        <div className="flex flex-wrap items-center gap-8 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                                            <div className="flex flex-col gap-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ประเภทการขาย</label>
                                                <div className="flex gap-4">
                                                    <label className="flex items-center gap-2 font-black text-sm text-gray-700 cursor-pointer group">
                                                        <input type="radio" name="saleType" defaultChecked className="w-4 h-4 text-orange-600 focus:ring-orange-500" />
                                                        <span className="group-hover:text-orange-600 transition-colors">ขายปลีก</span>
                                                    </label>
                                                    <label className="flex items-center gap-2 font-black text-sm text-gray-700 cursor-pointer group">
                                                        <input type="radio" name="saleType" className="w-4 h-4 text-orange-600 focus:ring-orange-500" />
                                                        <span className="group-hover:text-orange-600 transition-colors">ขายส่ง</span>
                                                    </label>
                                                </div>
                                            </div>
                                            <div className="w-px h-10 bg-gray-100"></div>
                                            <label className="flex items-center gap-2 font-black text-sm text-gray-700 cursor-pointer group">
                                                <input type="checkbox" className="w-5 h-5 rounded text-orange-600 border-gray-300" />
                                                <span className="group-hover:text-orange-600 transition-colors">ออกใบกำกับอัตโนมัติ</span>
                                            </label>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-4">
                                                <div className="flex items-center gap-3">
                                                    <label className="text-xs font-black text-gray-500 w-24 text-right shrink-0">สาขาที่เบิก</label>
                                                    <div className="flex-1 flex gap-1.5">
                                                        <input type="text" defaultValue="01" className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 font-bold text-sm outline-none" />
                                                        <button className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm"><TbSearch size={18} className="text-gray-400"/></button>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <label className="text-xs font-black text-gray-500 w-24 text-right shrink-0">พนักงานขาย</label>
                                                    <div className="flex-1 flex gap-1.5">
                                                        <input type="text" defaultValue="SP137" className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 font-bold text-sm outline-none" />
                                                        <button className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm"><TbSearch size={18} className="text-gray-400"/></button>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <label className="text-xs font-black text-gray-500 w-24 text-right shrink-0">รหัสลูกค้า</label>
                                                    <div className="flex-1 flex gap-1.5">
                                                        <input type="text" defaultValue="01ARS0010716" className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 font-bold text-sm outline-none" />
                                                        <button className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm"><TbUser size={18} className="text-gray-400"/></button>
                                                    </div>
                                                </div>
                                                <div className="pl-28">
                                                    <p className="text-base font-black text-orange-600 leading-tight">นางสาว สมาภรณ์ วงศ์เจริญ</p>
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                <div className="flex items-center gap-3">
                                                    <label className="text-xs font-black text-gray-500 w-24 text-right shrink-0">วันที่เบิก</label>
                                                    <input type="text" defaultValue="22/04/2026" className="flex-1 px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 font-bold text-sm outline-none" />
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <label className="text-xs font-black text-gray-500 w-24 text-right shrink-0">รหัสแคมเปญ</label>
                                                    <div className="flex-1 flex gap-1.5">
                                                        <input type="text" className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold text-sm outline-none focus:border-orange-500 transition-all shadow-sm" />
                                                        <button className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm"><TbSearch size={18} className="text-gray-400"/></button>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <label className="text-xs font-black text-gray-500 w-24 text-right shrink-0">ประเภทการขาย</label>
                                                    <input type="text" defaultValue="02" className="flex-1 px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 font-bold text-sm outline-none" />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-4">
                                            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[2px] border-b border-gray-50 pb-2">เกณฑ์การให้ส่วนลด</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
                                                <label className="flex items-center gap-2.5 font-bold text-sm text-gray-600 cursor-pointer group">
                                                    <input type="radio" name="discountType" defaultChecked className="w-4 h-4 text-orange-600" />
                                                    <span className="group-hover:text-orange-700 transition-colors">A). ยึดตามรหัสลูกค้า</span>
                                                </label>
                                                <label className="flex items-center gap-2.5 font-bold text-sm text-gray-600 cursor-pointer group">
                                                    <input type="radio" name="discountType" className="w-4 h-4 text-orange-600" />
                                                    <span className="group-hover:text-orange-700 transition-colors">C). ยึดตามกลุ่มลูกค้า</span>
                                                </label>
                                                <label className="flex items-center gap-2.5 font-bold text-sm text-gray-600 cursor-pointer group">
                                                    <input type="radio" name="discountType" className="w-4 h-4 text-orange-600" />
                                                    <span className="group-hover:text-orange-700 transition-colors">B). ยึดตามประเภทขาย</span>
                                                </label>
                                                <label className="flex items-center gap-2.5 font-bold text-sm text-gray-600 cursor-pointer group">
                                                    <input type="radio" name="discountType" className="w-4 h-4 text-orange-600" />
                                                    <span className="group-hover:text-orange-700 transition-colors">D). B+C+กลุ่มสินค้า</span>
                                                </label>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-black text-gray-500">หมายเหตุ</label>
                                            <textarea className="w-full h-24 px-4 py-3 rounded-2xl border border-gray-200 bg-white font-bold text-sm text-gray-700 outline-none focus:border-orange-500 transition-all shadow-inner resize-none"></textarea>
                                        </div>
                                    </div>

                                    {/* Right Column - Secondary Controls */}
                                    <div className="lg:col-span-4 space-y-6">
                                        <div className="bg-orange-600 p-6 rounded-2xl text-white shadow-xl shadow-orange-100 flex flex-col items-center">
                                            <span className="text-[9px] font-black uppercase tracking-[3px] opacity-70 mb-1">เลขที่ใบเบิก (Picking No.)</span>
                                            <h4 className="text-xl font-black tracking-wider">01PK-260400265</h4>
                                            <div className="mt-4 pt-4 border-t border-white/20 w-full">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-[10px] font-bold opacity-70">ใบส่งของ/ใบกำกับ</span>
                                                    <span className="text-xs font-black text-amber-300">01CS-260400243</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-4">
                                            <div className="flex items-center justify-between">
                                                <label className="text-xs font-black text-gray-500">อัตราภาษี</label>
                                                <div className="flex items-center gap-2">
                                                    <input type="text" defaultValue="0.00" className="w-20 px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-black text-right text-sm outline-none" />
                                                    <span className="text-xs font-black text-gray-400">%</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <label className="text-xs font-black text-gray-500">ส่วนลด</label>
                                                <div className="flex items-center gap-2">
                                                    <input type="text" defaultValue="0.00" className="w-20 px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-black text-right text-sm outline-none" />
                                                    <span className="text-xs font-black text-gray-400">%</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <label className="text-xs font-black text-gray-500">ระดับการขาย</label>
                                                <input type="text" defaultValue="2" className="w-20 px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 font-black text-center text-sm outline-none" />
                                            </div>
                                        </div>

                                        <div className="p-6 bg-gray-900 rounded-2xl text-white space-y-4">
                                            <div className="space-y-3">
                                                <label className="text-[9px] font-black uppercase tracking-widest text-gray-400">การป้อนจำนวนเงิน</label>
                                                <div className="flex gap-4">
                                                    <label className="flex items-center gap-2 font-bold text-xs cursor-pointer group">
                                                        <input type="radio" name="vatMethod" className="w-4 h-4 text-orange-500" />
                                                        <span className="group-hover:text-orange-400 transition-colors">รวม VAT</span>
                                                    </label>
                                                    <label className="flex items-center gap-2 font-bold text-xs cursor-pointer group">
                                                        <input type="radio" name="vatMethod" defaultChecked className="w-4 h-4 text-orange-500" />
                                                        <span className="group-hover:text-orange-400 transition-colors">แยก VAT</span>
                                                    </label>
                                                </div>
                                            </div>
                                            <label className="flex items-center gap-2 font-bold text-xs cursor-pointer group pt-3 border-t border-white/10">
                                                <input type="checkbox" className="w-4 h-4 rounded text-orange-500 border-gray-700 bg-gray-800" />
                                                <span className="group-hover:text-orange-400 transition-colors">ส่วนลด Items เป็นบาท</span>
                                            </label>
                                        </div>

                                        <button className="w-full py-4 bg-white border-2 border-gray-100 rounded-2xl font-black text-orange-600 text-sm flex items-center justify-center gap-2 hover:bg-orange-50 hover:border-orange-100 transition-all shadow-sm group">
                                            <TbUser size={20} className="group-hover:scale-110 transition-transform" />
                                            ตรวจสอบรหัสลูกค้า
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="p-6 space-y-4 animate-in fade-in duration-300 h-full flex flex-col">
                                <div className="flex justify-between items-center">
                                    <h4 className="text-base font-black text-gray-800 flex items-center gap-2">
                                        <TbClipboardList className="text-orange-600" size={22} />
                                        รายการเบิกสินค้า
                                    </h4>
                                    <div className="flex gap-2">
                                        <button className="px-4 py-2 bg-orange-600 text-white rounded-xl font-black text-xs hover:bg-orange-700 transition-all flex items-center gap-2 shadow-md shadow-orange-100">
                                            <TbPlus size={16} /> เพิ่มรายการเบิก
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="flex-1 min-h-[300px] border border-gray-200 rounded-xl bg-white overflow-hidden shadow-xl">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-800 text-white">
                                            <tr>
                                                <th className="w-10 p-3"></th>
                                                <th className="px-4 py-3 font-black text-xs border-r border-white/10">รหัสสินค้า/อะไหล่</th>
                                                <th className="px-4 py-3 font-black text-xs border-r border-white/10">ชื่อสินค้า (ไทย)</th>
                                                <th className="px-4 py-3 font-black text-xs border-r border-white/10 text-right">จำนวน</th>
                                                <th className="px-4 py-3 font-black text-xs border-r border-white/10 text-right">ราคา/หน่วย</th>
                                                <th className="px-4 py-3 font-black text-xs text-right">รวมเงิน</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {[...Array(8)].map((_, i) => (
                                                <tr key={i} className="h-10">
                                                    <td className="p-3"></td>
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
                                
                                <div className="p-3 bg-gray-900 rounded-[12px] text-white flex justify-between items-center shadow-xl">
                                    <div className="flex items-center gap-5">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-black uppercase tracking-[1px] text-gray-500">จำนวนรายการ</span>
                                            <span className="text-base font-black">0</span>
                                        </div>
                                        <div className="w-px h-5 bg-white/10"></div>
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-black uppercase tracking-[1px] text-gray-500">มูลค่าสินค้า</span>
                                            <span className="text-base font-black">0.00</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <span className="text-[9px] font-black uppercase tracking-[1px] text-orange-400">Grand Total</span>
                                        <span className="text-2xl font-black text-orange-500 tracking-tighter">0.00</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer Actions */}
                    <div className="px-6 py-4 border-t border-gray-200 bg-white flex justify-between items-center shrink-0">
                        <div className="flex gap-2">
                            <button className="p-2.5 border border-gray-200 rounded-lg text-gray-400 hover:bg-gray-50 transition-all">
                                <FaPrint size={18} />
                            </button>
                            <button className="p-2.5 border border-gray-200 rounded-lg text-gray-400 hover:bg-gray-50 transition-all">
                                <TbBulb size={18} />
                            </button>
                        </div>
                        <div className="flex gap-2">
                            <button className="px-4 py-2 bg-white border border-amber-500 text-amber-600 rounded-lg font-bold text-xs hover:bg-amber-50 transition-all flex items-center gap-1.5">
                                <FaFileInvoice size={14} /> จากใบเสนอราคา
                            </button>
                            <button className="px-4 py-2 bg-white border border-orange-500 text-orange-600 rounded-lg font-bold text-xs hover:bg-orange-50 transition-all flex items-center gap-1.5">
                                <TbPlus size={16} /> เพิ่ม
                            </button>
                            <button className="px-4 py-2 bg-white border border-gray-200 text-gray-300 rounded-lg font-bold text-xs cursor-not-allowed">
                                <TbTrash size={16} /> ลบ
                            </button>
                            <button className="px-4 py-2 bg-orange-600 text-white rounded-lg font-bold text-xs hover:bg-orange-700 transition-all flex items-center gap-1.5 shadow-md shadow-orange-100">
                                <TbSearch size={16} /> สอบถาม
                            </button>
                            <button 
                                onClick={submitWithdrawal}
                                className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-bold text-sm hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-md shadow-emerald-100"
                            >
                                <TbDeviceFloppy size={18} /> บันทึก
                            </button>
                            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-white border border-gray-300 text-gray-600 rounded-lg font-bold text-xs hover:bg-gray-50 transition-all">
                                ยกเลิก
                            </button>
                            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-900 text-white rounded-lg font-bold text-xs hover:bg-black transition-all flex items-center gap-1.5">
                                ออก
                            </button>
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default PremiumsWithdrawalPage;
