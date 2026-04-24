import React, { useState } from 'react';
import { 
    TbSearch, TbPlus, TbTrash, TbDeviceFloppy, 
    TbHistory, TbBox, TbUser, TbCurrencyDollar, TbCalendar 
} from 'react-icons/tb';
import { FaTimes } from 'react-icons/fa';
import Swal from 'sweetalert2';

const Modal = ({ title, open, onClose, children }: { title: string, open: boolean, onClose: () => void, children: React.ReactNode }) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white rounded-[32px] w-full max-w-6xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden scale-in-center border border-white/20">
                <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="text-xl font-black text-gray-800 flex items-center gap-3">
                        <div className="w-2 h-8 bg-orange-500 rounded-full"></div>
                        {title}
                    </h3>
                    <button onClick={onClose} className="p-3 hover:bg-white hover:shadow-lg rounded-2xl transition-all text-gray-400 hover:text-orange-500 group">
                        <FaTimes size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                    </button>
                </div>
                <div className="flex-1 overflow-hidden">
                    {children}
                </div>
            </div>
        </div>
    );
};

/**
 * PremiumsPriceUpdatePage Component
 * หน้าบันทึกราคาขายใหม่ (New Selling Price Record)
 * ใช้สำหรับกำหนดและอัปเดตราคาขายของแถม/อะไหล่ในระดับต่างๆ
 */

const PremiumsPriceUpdatePage: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [search, setSearch] = useState('');

    const submitPriceUpdate = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก',
            text: 'คุณต้องการบันทึกการเปลี่ยนแปลงราคาสินค้าใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ตกลง',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกการปรับปรุงราคาเรียบร้อยแล้ว', 'success');
                setIsModalOpen(false);
            }
        });
    };

    return (
        <div className="p-6 space-y-6 bg-gray-50/50 min-h-screen">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div>
                    <h2 className="text-2xl font-black text-gray-800 flex items-center gap-3">
                        <TbCurrencyDollar className="text-orange-600" size={32} />
                        บันทึกราคาขายใหม่
                    </h2>
                    <p className="text-sm text-gray-500 font-medium mt-1">กำหนดและจัดการราคาขายสินค้า/อะไหล่ ในระดับต่างๆ</p>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="px-6 py-2.5 bg-orange-600 text-white rounded-xl font-bold hover:bg-orange-700 transition-all flex items-center gap-2 shadow-lg shadow-orange-100 active:scale-95"
                >
                    <TbPlus size={20} /> บันทึกราคาใหม่
                </button>
            </div>

            {/* List Section */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h3 className="text-xl font-black text-gray-800">ประวัติการปรับปรุงราคา</h3>
                        <p className="text-sm text-gray-500">รายการเปลี่ยนแปลงราคาล่าสุดทั้งหมด</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="ค้นหารหัสสินค้า..."
                                className="w-full md:w-64 pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all outline-none text-sm"
                            />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-gray-100">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-600">
                            <tr>
                                <th className="px-6 py-4 font-black text-xs uppercase tracking-wider border-b">รหัสสินค้า</th>
                                <th className="px-6 py-4 font-black text-xs uppercase tracking-wider border-b">ชื่อสินค้า (ไทย)</th>
                                <th className="px-4 py-4 font-black text-xs uppercase tracking-wider border-b text-right">ราคาใหม่ (L1)</th>
                                <th className="px-4 py-4 font-black text-xs uppercase tracking-wider border-b text-right">ราคาเก่า (L1)</th>
                                <th className="px-6 py-4 font-black text-xs uppercase tracking-wider border-b text-center">วันที่ Update</th>
                                <th className="px-6 py-4 font-black text-xs uppercase tracking-wider border-b text-center">สถานะ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {[1, 2, 3].map((i) => (
                                <tr key={i} className="hover:bg-gray-50/50 transition-colors cursor-pointer group">
                                    <td className="px-6 py-4 text-sm font-black text-orange-600">GIFT-00{i}</td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-700">หมวกกันน็อคเต็มใบ Premium</td>
                                    <td className="px-4 py-4 text-sm font-black text-gray-800 text-right">1,250.00</td>
                                    <td className="px-4 py-4 text-sm font-bold text-gray-400 text-right line-through">1,100.00</td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-600 text-center">20/04/2026</td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black ${i === 1 ? 'bg-orange-50 text-orange-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                            {i === 1 ? 'W : รอ Update' : 'U : Update แล้ว'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Price Update Modal */}
            <Modal title="บันทึกราคาขายใหม่" open={isModalOpen} onClose={() => setIsModalOpen(false)}>
                <div className="flex flex-col h-full bg-gray-50/30">
                    <div className="p-6 space-y-6 overflow-y-auto flex-1">
                        {/* Header Fields */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            <div className="lg:col-span-8 space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">วันที่ Update (วันที่ราคาเริ่มมีผล)</label>
                                        <div className="relative">
                                            <input type="text" defaultValue="20/04/2026" className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold text-sm outline-none focus:border-orange-500 transition-all shadow-sm" />
                                            <TbCalendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">พนักงานผู้บันทึก</label>
                                        <div className="flex gap-2">
                                            <input type="text" defaultValue="SP137" className="w-24 px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 font-bold text-sm outline-none text-center" />
                                            <input type="text" defaultValue="สมพร ใจดี" className="flex-1 px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 font-bold text-sm outline-none" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="lg:col-span-4">
                                <div className="bg-gray-900 p-5 rounded-2xl text-white shadow-xl flex flex-col items-center">
                                    <span className="text-[9px] font-black uppercase tracking-[3px] opacity-70 mb-1">วันที่ปัจจุบัน</span>
                                    <h4 className="text-xl font-black tracking-wider">20/04/2026</h4>
                                </div>
                            </div>
                        </div>

                        {/* Table Section */}
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <h4 className="text-sm font-black text-gray-800 flex items-center gap-2">
                                    <TbBox className="text-orange-600" size={18} />
                                    รายละเอียดการปรับปรุงราคา
                                </h4>
                                <button className="px-4 py-1.5 bg-orange-600 text-white rounded-lg font-bold text-xs hover:bg-orange-700 transition-all flex items-center gap-1.5 shadow-md shadow-orange-100">
                                    <TbPlus size={14} /> เพิ่มรายการสินค้า
                                </button>
                            </div>

                            <div className="border border-gray-200 rounded-xl bg-white overflow-hidden shadow-sm min-h-[300px]">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-gray-800 text-white">
                                        <tr>
                                            <th className="px-4 py-2 font-black text-[10px] uppercase border-r border-white/10" rowSpan={2}>รหัสสินค้า</th>
                                            <th className="px-4 py-2 font-black text-[10px] uppercase border-r border-white/10" rowSpan={2}>ชื่อสินค้า (ไทย)</th>
                                            <th className="px-4 py-1 font-black text-[10px] uppercase border-b border-white/10 text-center" colSpan={3}>ราคาใหม่</th>
                                            <th className="px-4 py-1 font-black text-[10px] uppercase border-b border-white/10 text-center" colSpan={3}>ราคาเก่า</th>
                                            <th className="px-3 py-2 font-black text-[10px] uppercase text-center" rowSpan={2}>สถานะ</th>
                                        </tr>
                                        <tr className="bg-gray-700/50">
                                            <th className="px-2 py-1 font-black text-[9px] uppercase border-r border-white/10 text-right">L1</th>
                                            <th className="px-2 py-1 font-black text-[9px] uppercase border-r border-white/10 text-right">L2</th>
                                            <th className="px-2 py-1 font-black text-[9px] uppercase border-r border-white/10 text-right">L3</th>
                                            <th className="px-2 py-1 font-black text-[9px] uppercase border-r border-white/10 text-right text-gray-400">L1</th>
                                            <th className="px-2 py-1 font-black text-[9px] uppercase border-r border-white/10 text-right text-gray-400">L2</th>
                                            <th className="px-2 py-1 font-black text-[9px] uppercase border-white/10 text-right text-gray-400">L3</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {[1].map((i) => (
                                            <tr key={i} className="h-10 text-xs hover:bg-orange-50/20 transition-colors">
                                                <td className="px-4 border-r border-gray-50">
                                                    <div className="flex gap-1.5 items-center">
                                                        <span className="font-black text-orange-600">GIFT-001</span>
                                                        <TbSearch size={14} className="text-gray-300" />
                                                    </div>
                                                </td>
                                                <td className="px-4 border-r border-gray-50 font-bold text-gray-600">หมวกกันน็อคเต็มใบ</td>
                                                <td className="px-2 border-r border-gray-50">
                                                    <input type="number" defaultValue="1250" className="w-full px-1 py-0.5 border border-orange-200 rounded text-right font-black text-orange-600 outline-none" />
                                                </td>
                                                <td className="px-2 border-r border-gray-50">
                                                    <input type="number" defaultValue="1100" className="w-full px-1 py-0.5 border border-orange-200 rounded text-right font-black text-orange-600 outline-none" />
                                                </td>
                                                <td className="px-2 border-r border-gray-50">
                                                    <input type="number" defaultValue="1000" className="w-full px-1 py-0.5 border border-orange-200 rounded text-right font-black text-orange-600 outline-none" />
                                                </td>
                                                <td className="px-2 border-r border-gray-50 text-right font-bold text-gray-400">1100.00</td>
                                                <td className="px-2 border-r border-gray-50 text-right font-bold text-gray-400">1000.00</td>
                                                <td className="px-2 border-r border-gray-50 text-right font-bold text-gray-400">900.00</td>
                                                <td className="px-3 text-center">
                                                    <span className="px-2 py-0.5 bg-orange-50 text-orange-600 rounded-full text-[9px] font-black uppercase">W</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Note Section */}
                        <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                             <p className="text-[10px] font-bold text-blue-700 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></span>
                                หมายเหตุสถานะ: W = รอ Update ราคาตามวันที่ระบุ, U = อัปเดตราคาเข้าระบบเรียบร้อยแล้ว
                             </p>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="px-6 py-4 border-t border-gray-200 bg-white flex justify-between items-center shrink-0">
                        <div className="flex gap-2">
                            <button className="px-4 py-2 bg-white border border-gray-300 text-gray-400 rounded-lg font-bold text-xs hover:bg-gray-50 transition-all flex items-center gap-1.5 cursor-not-allowed">
                                <TbHistory size={16} /> ดูประวัติราคา
                            </button>
                        </div>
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
                                onClick={submitPriceUpdate}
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

export default PremiumsPriceUpdatePage;
