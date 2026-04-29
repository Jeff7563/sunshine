/**
 * หน้า "บันทึกของแถมค้างรับ" (Backlog Gift Distribution)
 * ทำหน้าที่:
 * 1. จัดการและบันทึกการจ่ายของแถมที่ลูกค้ายังไม่ได้รับในวันออกรถ (ค้างจ่าย)
 * 2. ค้นหาเลขที่สัญญาที่ยังติดค้างของแถม
 * 3. ติดตามสถานะการส่งมอบของแถมย้อนหลังให้ครบถ้วน
 */
import React, { useState } from 'react';
import { 
    TbSearch, TbPlus, TbTrash, TbPrinter, 
    TbBox, TbTruckDelivery, TbUser,
    TbCheck, TbX, TbInfoCircle, TbCalendar,
    TbSettings, TbFileText,
    TbArrowLeft
} from 'react-icons/tb';
import Swal from 'sweetalert2';

const PremiumsBacklogPage: React.FC = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');
    const [showEmployeeSelect, setShowEmployeeSelect] = useState(false);
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState('SP137 - สมพร ใจดี');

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
                void Swal.fire({
                    title: 'สำเร็จ!',
                    text: 'บันทึกรายการจ่ายค้างเรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: '#ea580c'
                });
                setView('list');
            }
        });
    };



    // --- VIEW: LIST (HISTORY) ---
    if (view === 'list') {
        return (
            <div className="space-y-8 animate-in fade-in duration-700">
                {/* Header Section */}
                <section className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm relative overflow-hidden">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div className="flex items-center gap-5">
                            <div className="p-4 bg-[#0f172a] text-orange-500 rounded-2xl shadow-xl">
                                <TbTruckDelivery size={32} />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-gray-900 tracking-tight">บันทึกจ่ายค้างของแถม</h1>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mt-1">การติดตามและบันทึกการจ่ายค้างของแถม (Backlog Distribution)</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={() => setView('entry')} className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl font-black text-sm hover:bg-orange-700 transition-all shadow-lg active:scale-95">
                                <TbPlus size={20} /> บันทึกจ่ายค้างใหม่
                            </button>
                        </div>
                    </div>

                    <div className="mt-8 flex flex-col md:flex-row gap-6 items-end justify-between border-t border-gray-100 pt-8">
                        <div className="flex flex-col gap-2 w-full md:w-80">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">ค้นหาเลขที่เอกสาร</span>
                            <div className="relative group">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500 transition-colors" size={18} />
                                <input 
                                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-50 outline-none text-sm font-bold shadow-sm transition-all"
                                    placeholder="พิมพ์เลขที่เอกสาร, ชื่อลูกค้า..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-8">
                            <div className="flex flex-col items-end gap-1">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ค้างจ่ายสะสม</span>
                                <span className="text-xl font-black text-orange-600">42 <span className="text-[10px] text-gray-300">รายการ</span></span>
                            </div>
                            <div className="w-px h-8 bg-gray-100" />
                            <div className="flex flex-col items-end gap-1">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">จ่ายแล้ววันนี้</span>
                                <span className="text-xl font-black text-emerald-500">5 <span className="text-[10px] text-gray-300">รายการ</span></span>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="mt-4 pb-12">
                    <div className="bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-gray-200">
                                    <th className="px-8 py-4">วันที่จ่าย / เลขที่เอกสาร</th>
                                    <th className="px-8 py-4">ข้อมูลลูกค้า / เลขตัวถัง</th>
                                    <th className="px-8 py-4 text-right">จำนวนรายการ</th>
                                    <th className="px-8 py-4 text-center">สถานะ</th>
                                    <th className="px-8 py-4 text-center">จัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {[1, 2, 3].map((i) => (
                                    <tr key={i} className="hover:bg-orange-50/50 transition-all group border-b border-gray-50 last:border-0">
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-black text-gray-800 text-base tracking-tight leading-none mb-1.5 group-hover:text-orange-600 transition-colors">BL-2604000{i}</span>
                                                <div className="flex items-center gap-2 text-gray-400">
                                                    <TbCalendar size={12} />
                                                    <span className="text-[10px] font-bold uppercase tracking-tight">22/04/2026</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-black text-gray-800">สมชาย ใจดี</span>
                                                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1">TH-1234567890</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className="text-base font-black text-gray-900">{i + 1} รายการ</span>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className="px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest border border-emerald-100 shadow-sm">
                                                จ่ายแล้ว
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button className="p-3 bg-gray-50 rounded-xl text-gray-400 hover:bg-orange-600 hover:text-white transition-all shadow-inner">
                                                    <TbFileText size={20} />
                                                </button>
                                                <button className="p-3 bg-gray-50 rounded-xl text-gray-400 hover:bg-emerald-600 hover:text-white transition-all shadow-inner">
                                                    <TbPrinter size={20} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Dark Footer Summary */}
                    <div className="bg-[#0f172a] rounded-3xl px-10 py-6 flex items-center justify-between text-white border-t border-slate-800 shadow-xl mt-8">
                        <div className="flex items-center gap-12">
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">จำนวนค้างจ่ายทั้งหมด</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-black tracking-tighter text-orange-400">42</span>
                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-0.5">รายการ</span>
                                </div>
                            </div>
                            <div className="w-px h-10 bg-slate-800" />
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">ลูกค้าที่รอของ</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-black tracking-tighter text-blue-400">18</span>
                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-0.5">คน</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">สถานะระบบการจ่ายค้าง</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-black text-emerald-400 tracking-tighter uppercase">ระบบทำงานปกติ (Active)</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // --- VIEW: ENTRY (FORM) ---
    return (
        <div className="min-h-screen bg-gray-100/50 -mt-6 -mx-6 p-4 animate-in slide-in-from-bottom-8 duration-700">
            {/* Modal Container Style */}
            <div className="bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-w-[1600px] mx-auto min-h-[85vh]">
                
                {/* Header Section */}
                <header className="bg-slate-100/80 px-8 py-3 border-b border-gray-200 flex justify-between items-center">
                    <div className="flex flex-col">
                        <h1 className="text-sm font-black text-slate-800 uppercase tracking-tight">บันทึกจ่ายค้างของแถม (Backlog Distribution Record)</h1>
                    </div>
                    <button onClick={() => setView('list')} className="p-1 hover:bg-white rounded transition-colors text-slate-400">
                        <TbX size={20} />
                    </button>
                </header>

                {/* Tabs Section */}
                <div className="bg-white border-b border-gray-100 flex items-end">
                    <button 
                        onClick={() => setActiveTab('info')}
                        className={`px-10 py-3 text-xs font-black uppercase tracking-widest transition-all border-r border-gray-50 ${activeTab === 'info' ? 'bg-white text-orange-600 border-t-2 border-t-orange-500' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        ข้อมูลการจ่ายของ
                    </button>
                    <button 
                        onClick={() => setActiveTab('items')}
                        className={`px-10 py-3 text-xs font-black uppercase tracking-widest transition-all border-r border-gray-50 ${activeTab === 'items' ? 'bg-white text-orange-600 border-t-2 border-t-orange-500' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        รายการอุปกรณ์
                    </button>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 p-8 overflow-y-auto bg-slate-50/30">
                    {activeTab === 'info' ? (
                        <div className="grid grid-cols-12 gap-8">
                            {/* Left & Middle Columns (Form Fields) */}
                            <div className="col-span-8 bg-white border border-gray-200 rounded-lg p-10 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                                
                                <div className="flex items-center gap-4">
                                    <label className="w-36 text-[12px] font-black text-gray-500 text-right shrink-0">เลขตัวถัง</label>
                                    <div className="relative flex-1 group">
                                        <input className="w-full px-4 py-2 bg-white border border-gray-300 rounded text-sm font-bold text-gray-700 outline-none focus:border-orange-500 transition-all" placeholder="ใส่เลขตัวถัง..." />
                                        <TbSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <label className="w-36 text-[12px] font-black text-gray-500 text-right shrink-0">วันที่</label>
                                    <div className="relative flex-1">
                                        <input defaultValue="25/04/2026" className="w-full px-4 py-2 bg-white border border-gray-300 rounded text-sm font-bold text-gray-700 outline-none focus:border-orange-500 transition-all" />
                                        <TbCalendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <label className="w-36 text-[12px] font-black text-gray-500 text-right shrink-0">เลขที่สัญญา</label>
                                    <input readOnly placeholder="---" className="flex-1 px-4 py-2 bg-slate-50 border border-gray-200 rounded text-sm font-bold text-gray-400 outline-none" />
                                </div>

                                <div className="flex items-center gap-4">
                                    <label className="w-36 text-[12px] font-black text-gray-500 text-right shrink-0">พนักงานผู้ทำรายการ</label>
                                    <div onClick={() => setShowEmployeeSelect(true)} className="relative flex-1 cursor-pointer">
                                        <div className="w-full px-4 py-2 bg-white border border-gray-300 rounded text-sm font-bold text-gray-700 hover:border-orange-500 transition-all">
                                            {selectedEmployee}
                                        </div>
                                        <TbSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <label className="w-36 text-[12px] font-black text-gray-500 text-right shrink-0">สาขาที่เบิกของแถม</label>
                                    <div className="relative flex-1">
                                        <div className="w-full px-4 py-2 bg-slate-50 border border-gray-200 rounded text-sm font-bold text-gray-400">
                                            01 - สำนักงานใหญ่
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Side Panel (Status & Remarks) */}
                            <div className="col-span-4 space-y-4">
                                <div className="bg-white border-2 border-rose-500 rounded-lg p-6 flex flex-col items-center gap-1 shadow-sm">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">เลขที่เอกสาร (ฉบับร่าง)</span>
                                    <span className="text-xl font-black text-rose-600 tracking-tight">BL-2604000042</span>
                                </div>

                                <div className="bg-white rounded-lg border border-gray-200 p-8 space-y-6 shadow-sm">
                                    <div className="flex items-center gap-4 py-2 border-b border-gray-50">
                                        <input type="checkbox" id="urgent" className="w-4 h-4 text-orange-600 border-gray-400 rounded focus:ring-orange-500" />
                                        <label htmlFor="urgent" className="text-xs font-black text-gray-600 uppercase tracking-wider">รายการเร่งด่วน (Urgent)</label>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">หมายเหตุ (Remarks)</label>
                                        <textarea 
                                            className="w-full h-32 px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 outline-none focus:border-orange-500 transition-all resize-none shadow-sm"
                                            placeholder="ระบุรายละเอียดเพิ่มเติม..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-8">
                            <div className="bg-slate-900 rounded-[32px] p-8 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl relative overflow-hidden group">
                                <div className="flex flex-col md:flex-row items-center gap-8 w-full md:w-auto relative z-10">
                                    <div className="p-4 bg-white/5 border border-white/10 text-orange-500 rounded-2xl shadow-inner backdrop-blur-sm">
                                        <TbBox size={28} />
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        <h3 className="text-lg font-black text-white uppercase tracking-tight leading-none">รายการของแถมที่จ่าย</h3>
                                        <div className="relative group/search w-full md:w-80">
                                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                            <input className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-black text-white placeholder:text-slate-600 outline-none focus:bg-white/10 focus:border-orange-500 transition-all shadow-inner" placeholder="ค้นหารหัสสินค้า / Partno..." />
                                        </div>
                                    </div>
                                </div>
                                <button className="flex items-center gap-2 px-8 py-4 bg-orange-600 text-white rounded-xl font-black text-sm hover:bg-orange-700 transition-all active:scale-95 shadow-lg relative z-10">
                                    <TbPlus size={20} /> เพิ่มรายการใหม่
                                </button>
                            </div>

                            <div className="bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden flex flex-col">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-gray-200">
                                            <th className="px-8 py-4 text-center w-20">#</th>
                                            <th className="px-8 py-4">รหัสอุปกรณ์ / ชื่ออุปกรณ์</th>
                                            <th className="px-8 py-4 text-center">แถม (Y/N)</th>
                                            <th className="px-8 py-4 text-center">จำนวนสั่ง</th>
                                            <th className="px-8 py-4 text-center">จำนวนเบิก</th>
                                            <th className="px-8 py-4 text-right">ราคา/หน่วย</th>
                                            <th className="px-8 py-4 text-center w-24">จัดการ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        <tr className="hover:bg-gray-50/30 transition-all">
                                            <td className="px-8 py-8 text-center text-sm font-black text-gray-300">1</td>
                                            <td className="px-8 py-8">
                                                <div className="flex flex-col">
                                                    <span className="text-base font-black text-gray-800 tracking-tight">ACC-001</span>
                                                    <span className="text-xs font-bold text-gray-400">พรมปูพื้นรถยนต์ (Premium Mat)</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-8 text-center font-black text-orange-500 text-base">Y</td>
                                            <td className="px-8 py-8 text-center font-black text-gray-400 text-lg">1.00</td>
                                            <td className="px-8 py-8 text-center">
                                                <div className="inline-block px-4 py-2 bg-orange-50 rounded-lg text-orange-600 font-black text-lg">1.00</div>
                                            </td>
                                            <td className="px-8 py-8 text-right font-black text-gray-800 text-lg">550.00</td>
                                            <td className="px-8 py-8 text-center">
                                                <button className="p-3 text-gray-300 hover:text-rose-600 transition-all rounded-xl hover:bg-rose-50">
                                                    <TbTrash size={20} />
                                                </button>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Action Bar Section */}
                <footer className="bg-slate-800 p-3 flex justify-between items-center shadow-inner">
                    <div className="flex gap-2 ml-4">
                        <button className="p-2.5 bg-slate-700 text-slate-400 hover:text-white rounded-lg transition-all shadow-sm">
                            <TbPrinter size={18} />
                        </button>
                        <button className="p-2.5 bg-slate-700 text-slate-400 hover:text-white rounded-lg transition-all shadow-sm">
                            <TbFileText size={18} />
                        </button>
                        <button className="p-2.5 bg-slate-700 text-slate-400 hover:text-white rounded-lg transition-all shadow-sm">
                            <TbPrinter size={18} />
                        </button>
                    </div>

                    <div className="flex gap-2">
                        <button onClick={() => setView('entry')} className="flex items-center gap-2 px-6 py-2.5 bg-orange-600 text-white rounded-lg font-black text-xs hover:bg-orange-700 transition-all shadow-lg shadow-orange-950/20 active:scale-95">
                            <TbPlus size={16} /> <span>เพิ่ม</span>
                        </button>
                        <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-700 text-slate-300 rounded-lg font-black text-xs hover:bg-slate-600 transition-all active:scale-95 shadow-sm">
                            <TbTrash size={16} /> <span>ลบ</span>
                        </button>
                        <button onClick={() => setShowInquiryModal(true)} className="flex items-center gap-2 px-6 py-2.5 bg-slate-700 text-slate-300 rounded-lg font-black text-xs hover:bg-slate-600 transition-all active:scale-95 shadow-sm">
                            <TbSearch size={16} /> <span>สอบถาม</span>
                        </button>
                        <button onClick={submitBacklog} className="flex items-center gap-2 px-8 py-2.5 bg-emerald-600 text-white rounded-lg font-black text-xs hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-950/20 active:scale-95">
                            <TbCheck size={16} /> <span>บันทึก</span>
                        </button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2 px-6 py-2.5 bg-slate-700 text-slate-300 rounded-lg font-black text-xs hover:bg-slate-600 transition-all active:scale-95 shadow-sm">
                            <TbX size={16} /> <span>ยกเลิก</span>
                        </button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2 px-6 py-2.5 bg-slate-700 text-slate-300 rounded-lg font-black text-xs hover:bg-slate-600 transition-all active:scale-95 shadow-sm">
                            <TbArrowLeft size={16} /> <span>ออก</span>
                        </button>
                    </div>
                </footer>
            </div>

            {/* Modals styling... (Inquiry & Employee Select) */}

            {/* Modals styling... (Inquiry & Employee Select) */}
            {showInquiryModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-[#0f172a]/60 backdrop-blur-md" onClick={() => setShowInquiryModal(false)} />
                    <div className="relative w-full max-w-5xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <div>
                                <h3 className="text-2xl font-black text-gray-800 tracking-tight">สอบถามใบรับรถเข้าสต็อก</h3>
                                <p className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em] mt-1">ค้นหาข้อมูลการรับรถเข้าคลัง (Stock Receipt Inquiry)</p>
                            </div>
                            <button onClick={() => setShowInquiryModal(false)} className="p-3 bg-white text-gray-400 hover:text-rose-500 rounded-2xl transition-all shadow-sm border border-gray-100">
                                <TbX size={24} />
                            </button>
                        </div>

                        <div className="p-8 space-y-8">
                            <div className="flex flex-wrap items-center gap-6 bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
                                <div className="flex flex-col gap-2 min-w-[200px]">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">ค้นหาตาม</span>
                                    <select className="px-6 py-3 bg-gray-50 border border-gray-100 rounded-xl font-black text-sm outline-none focus:bg-white focus:border-orange-500 transition-all appearance-none shadow-inner">
                                        <option>เลขที่ใบรับ</option>
                                        <option>วันที่รับ</option>
                                        <option>ผู้จำหน่าย</option>
                                        <option>เลขตัวถัง</option>
                                    </select>
                                </div>
                                <div className="flex-1 flex flex-col gap-2">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">คำค้นหา</span>
                                    <div className="relative group">
                                        <TbSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500" />
                                        <input 
                                            className="w-full pl-12 pr-6 py-3 bg-gray-50 border border-gray-100 rounded-xl font-black text-sm outline-none focus:bg-white focus:border-orange-500 transition-all shadow-inner" 
                                            placeholder="พิมพ์คำค้นหา..." 
                                        />
                                    </div>
                                </div>
                                <button className="mt-6 flex items-center gap-2 px-10 py-3.5 bg-orange-600 text-white rounded-xl font-black text-sm hover:bg-orange-700 transition-all shadow-lg active:scale-95">
                                    <TbSearch size={18} /> ค้นหาข้อมูล
                                </button>
                            </div>

                            <div className="border border-gray-100 rounded-[32px] overflow-hidden min-h-[350px] shadow-inner bg-gray-50/30">
                                <table className="w-full text-left">
                                    <thead className="bg-white border-b border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                        <tr>
                                            <th className="px-8 py-5">เลขที่ใบรับ</th>
                                            <th className="px-8 py-5">วันที่รับ</th>
                                            <th className="px-8 py-5">ผู้จำหน่าย</th>
                                            <th className="px-8 py-5">เลขตัวถัง</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td colSpan={4} className="px-8 py-24 text-center">
                                                <div className="flex flex-col items-center gap-4 text-gray-300">
                                                    <div className="p-6 bg-white rounded-full shadow-sm border border-gray-50">
                                                        <TbInfoCircle size={48} className="opacity-50" />
                                                    </div>
                                                    <p className="text-sm font-black uppercase tracking-[0.2em]">กรุณาพิมพ์คำค้นหาเพื่อแสดงข้อมูล</p>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex justify-between items-center pt-4">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">0 รายการ — ดับเบิลคลิกเพื่อเลือก</span>
                                <div className="flex gap-4">
                                    <button 
                                        onClick={() => setShowInquiryModal(false)}
                                        className="px-8 py-3 text-sm font-black text-gray-500 hover:text-gray-800 transition-all"
                                    >
                                        ยกเลิก
                                    </button>
                                    <button 
                                        disabled
                                        className="px-12 py-3 bg-gray-200 text-white rounded-xl font-black cursor-not-allowed shadow-sm uppercase tracking-widest text-xs"
                                    >
                                        ตกลง
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showEmployeeSelect && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-[#0f172a]/60 backdrop-blur-md" onClick={() => setShowEmployeeSelect(false)} />
                    <div className="relative w-full max-w-md bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <div>
                                <h3 className="text-xl font-black text-gray-800 tracking-tight">เลือกพนักงาน</h3>
                                <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest mt-1">เลือกพนักงานผู้ทำรายการ (Select Employee)</p>
                            </div>
                            <button onClick={() => setShowEmployeeSelect(false)} className="p-2 bg-white text-gray-400 hover:text-rose-500 rounded-xl transition-all shadow-sm border border-gray-100">
                                <TbX size={20} />
                            </button>
                        </div>
                        <div className="p-6 space-y-3">
                            <div className="relative mb-6">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl font-black text-sm outline-none focus:bg-white focus:border-orange-500 transition-all shadow-inner" placeholder="ค้นหาพนักงาน..." />
                            </div>
                            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                {['SP137 - สมพร ใจดี', 'SP138 - มานะ มั่นคง', 'SP139 - วิไล สวยงาม'].map((emp) => (
                                    <button 
                                        key={emp}
                                        onClick={() => { setSelectedEmployee(emp); setShowEmployeeSelect(false); }}
                                        className={`w-full p-5 text-left rounded-2xl border transition-all flex items-center gap-4 group ${selectedEmployee === emp ? 'bg-orange-600 border-orange-600 text-white shadow-lg' : 'bg-white border-gray-100 text-gray-600 hover:bg-gray-50 hover:border-orange-200'}`}
                                    >
                                        <div className={`p-3 rounded-xl transition-colors ${selectedEmployee === emp ? 'bg-white/20 text-white' : 'bg-gray-50 text-gray-300 group-hover:text-orange-500'}`}>
                                            <TbUser size={20} />
                                        </div>
                                        <span className="text-sm font-black">{emp}</span>
                                        {selectedEmployee === emp && <TbCheck className="ml-auto text-white" size={20} />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Footer Tag */}
            <div className="max-w-7xl mx-auto mt-8 flex items-center justify-center gap-3 opacity-30">
                <TbSettings className="text-gray-400" />
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Backlog Gift Control Module • Sunshine System</p>
            </div>
        </div>
    );
};

export default PremiumsBacklogPage;
