/**
 * หน้า "ปรับปรุงสต๊อกสินค้า" (Stock Adjustment)
 * ทำหน้าที่:
 * 1. สร้างเอกสารปรับปรุงสต๊อก (เพิ่ม/ลด) ด้วยตนเอง
 * 2. คำนวณราคาและมูลค่ารวมของการปรับปรุง
 * 3. แสดงประวัติการปรับปรุงสต๊อกสินค้าที่เคยทำรายการไปแล้ว
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbAdjustments, 
    TbSearch, 
    TbPlus, 
    TbTrash, 
    TbFileText, 
    TbHistory,
    TbAlertCircle,
    TbDeviceFloppy
} from 'react-icons/tb';
import { FaTimes, FaPrint } from 'react-icons/fa';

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

const PremiumsAdjustmentPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [tab, setTab] = useState<'info' | 'items'>('info');
    const [search, setSearch] = useState('');
    const [records, setRecords] = useState<any[]>([
        { id: 1, docNo: 'AJ-24040001', date: '24/04/2024', staff: 'C0151', reason: 'ตรวจนับสต๊อกประจำปี', totalValue: 542.03, status: 'บันทึกแล้ว' },
        { id: 2, docNo: 'AJ-24040002', date: '23/04/2024', staff: 'SP130', reason: 'สินค้าชำรุดจากการขนย้าย', totalValue: 1250.00, status: 'บันทึกแล้ว' },
    ]);

    const submitAdjustment = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'ระบบจะทำการปรับปรุงยอดสต๊อกทันทีและไม่สามารถแก้ไขได้หลังบันทึก',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            cancelButtonColor: '#d33',
            confirmButtonText: 'ยืนยันบันทึก',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกการปรับปรุงสินค้าเรียบร้อยแล้ว', 'success');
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
                            <TbAdjustments size={32} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-800 tracking-tight">ปรับปรุงสต๊อกสินค้า</h2>
                            <p className="mt-1 text-sm text-gray-500 font-medium">บันทึกการเพิ่ม/ลดยอดของแถมและอะไหล่กรณีตรวจนับจริงหรือสินค้าชำรุด</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-8 py-3 bg-gray-900 text-white rounded-[16px] font-black text-base hover:bg-black transition-all active:scale-95 shadow-xl shadow-gray-200"
                    >
                        <TbPlus size={20} />
                        สร้างใบปรับปรุงใหม่
                    </button>
                </div>
            </section>

            {/* History Table */}
            <section className="bg-white rounded-[40px] border border-gray-100 shadow-2xl overflow-hidden">
                <div className="p-6 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <TbHistory size={22} className="text-orange-600" />
                        <h3 className="text-lg font-black text-gray-800">ประวัติการปรับปรุงสินค้า</h3>
                    </div>
                    <div className="relative">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ค้นหาเลขที่เอกสาร..."
                            className="pl-12 pr-6 py-3 rounded-2xl border border-gray-100 bg-white focus:border-orange-500 transition-all outline-none font-bold text-gray-700 w-80 shadow-sm"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50/50 text-gray-400 border-b border-gray-100">
                            <tr>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px]">เลขที่ใบปรับปรุง</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px]">วันที่</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px]">ผู้บันทึก</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px]">สาเหตุการปรับปรุง</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px] text-right">รวมมูลค่า</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px] text-center">สถานะ</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px] text-center">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {records.filter(r => r.docNo.includes(search)).map((r) => (
                                <tr key={r.id} className="hover:bg-orange-50/30 transition-all group">
                                    <td className="px-8 py-6 font-black text-rose-600">{r.docNo}</td>
                                    <td className="px-8 py-6 text-sm font-bold text-gray-500">{r.date}</td>
                                    <td className="px-8 py-6">
                                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-black">{r.staff}</span>
                                    </td>
                                    <td className="px-8 py-6 text-sm font-bold text-gray-500 max-w-xs truncate">{r.reason}</td>
                                    <td className="px-8 py-6 text-right font-black text-gray-800">
                                        {r.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-wider border border-emerald-100">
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

            {/* Adjustment Modal */}
            <Modal title="บันทึกการปรับปรุงสินค้า" open={isModalOpen} onClose={() => setIsModalOpen(false)}>
                <div className="flex flex-col h-full bg-gray-50/30">
                    {/* Tabs */}
                    <div className="flex border-b border-gray-100 bg-white sticky top-0 z-10">
                        <button 
                            onClick={() => setTab('info')}
                            className={`px-10 py-5 text-lg font-black transition-all border-b-4 ${tab === 'info' ? 'border-orange-600 text-orange-700 bg-orange-50/30' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                        >
                            เลขที่ใบปรับปรุง
                        </button>
                        <button 
                            onClick={() => setTab('items')}
                            className={`px-10 py-5 text-lg font-black transition-all border-b-4 ${tab === 'items' ? 'border-orange-600 text-orange-700 bg-orange-50/30' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                        >
                            รายการสินค้า
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {tab === 'info' ? (
                            <div className="p-10 space-y-8 animate-in fade-in duration-300">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-4">
                                            <label className="text-sm font-black text-gray-500 w-32 text-right shrink-0">รหัสสาขา</label>
                                            <div className="flex-1 flex gap-2">
                                                <input type="text" defaultValue="01" className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-gray-100 font-bold outline-none" />
                                                <button className="p-3 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 shadow-sm"><TbSearch size={20} className="text-gray-400"/></button>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <label className="text-sm font-black text-gray-500 w-32 text-right shrink-0">รหัสพนักงาน</label>
                                            <div className="flex-1 flex gap-2">
                                                <input type="text" defaultValue="C0151" className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-gray-100 font-bold outline-none" />
                                                <button className="p-3 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 shadow-sm"><TbSearch size={20} className="text-gray-400"/></button>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 pl-36">
                                            <span className="text-lg font-black text-orange-600">สาวิตรี มาลจบ</span>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="flex items-center gap-4">
                                            <label className="text-sm font-black text-gray-500 w-32 text-right shrink-0">วันที่ปรับปรุง</label>
                                            <div className="flex-1 flex gap-2">
                                                <input type="text" defaultValue="09/11/2015" className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-gray-100 font-bold outline-none" />
                                                <button className="p-3 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 shadow-sm"><TbHistory size={20} className="text-gray-400"/></button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="flex items-center gap-4">
                                            <label className="text-sm font-black text-gray-500 w-32 text-right shrink-0 text-rose-600">เลขที่ใบปรับปรุง</label>
                                            <input type="text" defaultValue="01AJ-151100008" className="flex-1 px-4 py-3 rounded-2xl border border-rose-200 bg-rose-50 font-black text-rose-600 outline-none" />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-sm font-black text-gray-500">สาเหตุการปรับปรุง</label>
                                    <textarea 
                                        placeholder="ระบุเหตุผลในการปรับสต๊อกครั้งนี้..."
                                        className="w-full h-40 px-6 py-5 rounded-[32px] border border-gray-200 bg-white font-bold text-gray-700 outline-none focus:border-orange-500 transition-all shadow-inner resize-none"
                                    ></textarea>
                                </div>

                                <div className="p-6 rounded-[24px] bg-emerald-50 border border-emerald-100 flex items-center gap-4">
                                    <TbAlertCircle className="text-emerald-600 shrink-0" size={28} />
                                    <p className="text-base font-black text-emerald-800">
                                        ให้ทำรายการเพิ่มยอดหรือลดยอดเท่านั้น ไม่อนุญาตให้ถอนหรือแก้ไขรายการหลังบันทึก
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="p-10 space-y-8 animate-in fade-in duration-300">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
                                    <div className="space-y-4">
                                        <label className="text-sm font-black text-gray-500">ชื่อสินค้า</label>
                                        <input type="text" defaultValue="ยางนอก(80/90-16)" className="w-full px-6 py-4 rounded-2xl border border-gray-200 bg-gray-100 font-black text-xl text-gray-800 outline-none" readOnly />
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-sm font-black text-gray-500">ไปที่ Partno</label>
                                        <div className="flex gap-2">
                                            <input type="text" className="flex-1 px-6 py-4 rounded-2xl border border-gray-200 bg-white font-bold outline-none focus:border-orange-500 transition-all shadow-sm" placeholder="ใส่รหัสสินค้า..." />
                                            <button className="p-4 bg-gray-900 text-white rounded-2xl hover:bg-black transition-all active:scale-95"><TbSearch size={24} /></button>
                                        </div>
                                    </div>
                                </div>

                                <div className="overflow-hidden border border-gray-200 rounded-[32px] bg-white shadow-xl">
                                    <table className="w-full text-left">
                                        <thead className="bg-[#ea580c] text-white">
                                            <tr>
                                                <th className="w-12 p-4"></th>
                                                <th className="px-6 py-5 font-black text-sm border-r border-white/20">รหัสสินค้า</th>
                                                <th className="px-6 py-5 font-black text-sm border-r border-white/20 text-center">จำนวนปรับ (+,-)</th>
                                                <th className="px-6 py-5 font-black text-sm border-r border-white/20 text-right">ต้นทุน/หน่วย</th>
                                                <th className="px-6 py-5 font-black text-sm text-right">รวมมูลค่าที่ปรับ</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            <tr className="hover:bg-orange-50/30 transition-all">
                                                <td className="p-4 text-center text-orange-600">▶</td>
                                                <td className="px-6 py-5 font-black text-gray-700">941081681400</td>
                                                <td className="px-6 py-5 text-center">
                                                    <input type="text" defaultValue="1.00" className="w-24 px-3 py-2 rounded-xl border border-orange-200 bg-orange-50 font-black text-center text-orange-700 outline-none" />
                                                </td>
                                                <td className="px-6 py-5 text-right font-bold text-gray-400">542.0320</td>
                                                <td className="px-6 py-5 text-right font-black text-gray-800 text-lg">542.0320</td>
                                            </tr>
                                            {[...Array(5)].map((_, i) => (
                                                <tr key={i} className="h-16">
                                                    <td colSpan={5} className="border-b border-gray-50"></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="flex justify-between items-center bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
                                    <div className="flex gap-4">
                                        <button className="px-6 py-3 bg-gray-100 text-gray-600 rounded-xl font-black text-sm hover:bg-gray-200 transition-all">! Next Item</button>
                                        <button className="px-6 py-3 bg-gray-100 text-gray-600 rounded-xl font-black text-sm hover:bg-gray-200 transition-all">¡ Delete Item</button>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <span className="text-base font-black text-gray-500 uppercase tracking-widest">รวมสุทธิ</span>
                                        <div className="bg-gray-900 text-white px-8 py-3 rounded-[16px] text-2xl font-black shadow-2xl shadow-gray-200">
                                            542.03
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer Actions */}
                    <div className="px-6 py-4 border-t border-gray-200 bg-white flex justify-between items-center shrink-0">
                        <button className="p-2.5 border border-gray-200 rounded-lg text-gray-400 hover:bg-gray-50 transition-all">
                            <FaPrint size={18} />
                        </button>
                        <div className="flex gap-2">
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
                                onClick={submitAdjustment}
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

export default PremiumsAdjustmentPage;
