import React, { useState } from 'react';
import { 
    TbSearch, TbPlus, TbTrash, TbDeviceFloppy, TbPrinter, 
    TbClipboardList, TbHistory, TbBox, TbTruckDelivery, TbUser 
} from 'react-icons/tb';
import { FaPrint, FaTimes } from 'react-icons/fa';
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
 * PremiumsBacklogPage Component
 * หน้าบันทึกจ่ายค้างของแถม (Backlog Gift Distribution Record)
 * ใช้สำหรับบันทึกการจ่ายของแถมที่ติดค้างอยู่ให้กับลูกค้า
 */

const PremiumsBacklogPage: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [search, setSearch] = useState('');

    const submitBacklog = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก',
            text: 'คุณต้องการบันทึกรายการจ่ายค้างของแถมใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ตกลง',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกรายการจ่ายค้างเรียบร้อยแล้ว', 'success');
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
                        <TbTruckDelivery className="text-orange-600" size={32} />
                        บันทึกจ่ายค้างของแถม
                    </h2>
                    <p className="text-sm text-gray-500 font-medium mt-1">จัดการการจ่ายของแถมและอุปกรณ์ที่ค้างส่งให้ลูกค้า</p>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="px-6 py-2.5 bg-orange-600 text-white rounded-xl font-bold hover:bg-orange-700 transition-all flex items-center gap-2 shadow-lg shadow-orange-100 active:scale-95"
                >
                    <TbPlus size={20} /> บันทึกจ่ายค้างใหม่
                </button>
            </div>

            {/* List Section */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h3 className="text-xl font-black text-gray-800">ประวัติการจ่ายค้าง</h3>
                        <p className="text-sm text-gray-500">รายการจ่ายของแถมย้อนหลังทั้งหมด</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="ค้นหาเลขที่เอกสาร..."
                                className="w-full md:w-64 pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all outline-none text-sm"
                            />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-gray-100">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-600">
                            <tr>
                                <th className="px-6 py-4 font-black text-sm uppercase tracking-wider border-b">วันที่จ่าย</th>
                                <th className="px-6 py-4 font-black text-sm uppercase tracking-wider border-b">เลขที่เอกสาร</th>
                                <th className="px-6 py-4 font-black text-sm uppercase tracking-wider border-b">เลขตัวถัง</th>
                                <th className="px-6 py-4 font-black text-sm uppercase tracking-wider border-b">ลูกค้า</th>
                                <th className="px-6 py-4 font-black text-sm uppercase tracking-wider border-b text-right">จำนวนรายการ</th>
                                <th className="px-6 py-4 font-black text-sm uppercase tracking-wider border-b text-center">สถานะ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {[1, 2, 3].map((i) => (
                                <tr key={i} className="hover:bg-gray-50/50 transition-colors cursor-pointer group">
                                    <td className="px-6 py-4 text-sm font-bold text-gray-700">22/04/2026</td>
                                    <td className="px-6 py-4 text-sm font-black text-orange-600">BL-2604000{i}</td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-600">TH-1234567890</td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-700">สมชาย ใจดี</td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-600 text-right">2 รายการ</td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-black">จ่ายแล้ว</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Backlog Modal */}
            <Modal title="บันทึกจ่ายค้างของแถม + อุปกรณ์" open={isModalOpen} onClose={() => setIsModalOpen(false)}>
                <div className="flex flex-col h-full bg-gray-50/30">
                    <div className="p-6 space-y-6 overflow-y-auto flex-1">
                        {/* Header Fields */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            <div className="lg:col-span-8 space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">เลขตัวถัง</label>
                                        <div className="flex gap-1.5">
                                            <input type="text" className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white font-bold text-sm outline-none focus:border-orange-500 transition-all shadow-sm" />
                                            <button className="p-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-sm text-gray-400"><TbSearch size={18}/></button>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">วันที่จ่ายของแถม</label>
                                        <input type="text" defaultValue="22/04/2026" className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 font-bold text-sm outline-none" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">เลขที่สัญญา</label>
                                        <input type="text" className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 font-bold text-sm outline-none" readOnly />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">เลขที่เอกสาร</label>
                                        <input type="text" className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 font-bold text-sm outline-none" readOnly />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">รหัสสาขาที่เบิกของแถม</label>
                                    <div className="flex gap-1.5 max-w-md">
                                        <input type="text" defaultValue="01" className="w-24 px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 font-bold text-sm outline-none text-center" />
                                        <input type="text" defaultValue="สำนักงานใหญ่" className="flex-1 px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 font-bold text-sm outline-none" />
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-4 flex flex-col gap-4">
                                <div className="bg-orange-600 p-6 rounded-2xl text-white shadow-xl shadow-orange-100 flex flex-col items-center">
                                    <span className="text-[9px] font-black uppercase tracking-[3px] opacity-70 mb-1">เลขที่เอกสารจ่ายค้าง</span>
                                    <h4 className="text-xl font-black tracking-wider">BL-260400012</h4>
                                    <div className="mt-4 pt-4 border-t border-white/20 w-full">
                                        <div className="flex justify-between items-center">
                                            <span className="text-[10px] font-bold opacity-70">อ้างอิงใบเบิกอุปกรณ์</span>
                                            <span className="text-xs font-black text-amber-300">PK-26040058</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-3">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-gray-400 uppercase">พนักงานผู้จ่ายของ</span>
                                        <span className="text-sm font-black text-gray-700">SP137 - สมพร ใจดี</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Table Section */}
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <h4 className="text-sm font-black text-gray-800 flex items-center gap-2">
                                    <TbBox className="text-orange-600" size={18} />
                                    รายการของแถม + อุปกรณ์
                                </h4>
                                <div className="flex gap-2">
                                    <button className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg font-bold text-xs hover:bg-gray-200 transition-all flex items-center gap-1.5">
                                        <TbHistory size={14} /> Load ของแถม
                                    </button>
                                    <button className="px-3 py-1.5 bg-orange-600 text-white rounded-lg font-bold text-xs hover:bg-orange-700 transition-all flex items-center gap-1.5">
                                        <TbPlus size={14} /> เพิ่มรายการ
                                    </button>
                                </div>
                            </div>

                            <div className="border border-gray-200 rounded-xl bg-white overflow-hidden shadow-sm min-h-[250px]">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-gray-800 text-white">
                                        <tr>
                                            <th className="px-4 py-2 font-black text-[10px] uppercase border-r border-white/10">รหัสอุปกรณ์</th>
                                            <th className="px-4 py-2 font-black text-[10px] uppercase border-r border-white/10">ชื่ออุปกรณ์ (ไทย)</th>
                                            <th className="px-3 py-2 font-black text-[10px] uppercase border-r border-white/10 text-center">แถม (Y/N)</th>
                                            <th className="px-3 py-2 font-black text-[10px] uppercase border-r border-white/10 text-right">จำนวนค้าง</th>
                                            <th className="px-3 py-2 font-black text-[10px] uppercase border-r border-white/10 text-right">จ่ายครั้งนี้</th>
                                            <th className="px-3 py-2 font-black text-[10px] uppercase text-right">ราคาขาย/หน่วย</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {[1, 2].map((i) => (
                                            <tr key={i} className="h-10 text-xs">
                                                <td className="px-4 border-r border-gray-50 font-bold text-gray-700">ACC-00{i}</td>
                                                <td className="px-4 border-r border-gray-50 font-bold text-gray-600">พรมปูพื้นรถยนต์</td>
                                                <td className="px-3 border-r border-gray-50 text-center font-black text-orange-600">Y</td>
                                                <td className="px-3 border-r border-gray-50 text-right font-bold">1</td>
                                                <td className="px-3 border-r border-gray-50 text-right">
                                                    <input type="number" defaultValue="1" className="w-16 px-2 py-0.5 border border-orange-200 rounded text-right font-black text-orange-600 outline-none" />
                                                </td>
                                                <td className="px-3 text-right font-bold text-gray-400">0.00</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Summary Block */}
                        <div className="p-3 bg-gray-900 rounded-xl text-white flex justify-between items-center shadow-lg mt-auto">
                            <div className="flex items-center gap-6">
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-black uppercase tracking-[1px] text-gray-500">จำนวนรายการ</span>
                                    <span className="text-base font-black text-white">2</span>
                                </div>
                                <div className="w-px h-6 bg-white/10"></div>
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-black uppercase tracking-[1px] text-gray-500">มูลค่าจ่ายครั้งนี้</span>
                                    <span className="text-base font-black text-white">0.00</span>
                                </div>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-[9px] font-black uppercase tracking-[1px] text-orange-400">Grand Total</span>
                                <span className="text-2xl font-black text-orange-500 tracking-tighter">0.00</span>
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="px-6 py-4 border-t border-gray-200 bg-white flex justify-between items-center shrink-0">
                        <div className="flex gap-2">
                            <button className="px-4 py-2 bg-white border border-gray-300 text-gray-600 rounded-lg font-bold text-xs hover:bg-gray-50 transition-all flex items-center gap-1.5">
                                <FaPrint size={14} className="text-gray-400" /> ใบเบิกอุปกรณ์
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
                                onClick={submitBacklog}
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

export default PremiumsBacklogPage;
