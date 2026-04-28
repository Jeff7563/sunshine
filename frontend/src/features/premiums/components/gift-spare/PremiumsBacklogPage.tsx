/**
 * หน้า "บันทึกของแถมค้างรับ" (Backlog Gift Distribution)
 * ทำหน้าที่:
 * 1. จัดการและบันทึกการจ่ายของแถมที่ลูกค้ายังไม่ได้รับในวันออกรถ (ค้างจ่าย)
 * 2. ค้นหาเลขที่สัญญาที่ยังติดค้างของแถม
 * 3. ติดตามสถานะการส่งมอบของแถมย้อนหลังให้ครบถ้วน
 */
import React, { useState } from 'react';
import { 
    TbSearch, TbPlus, TbTrash, TbDeviceFloppy, TbPrinter, 
    TbClipboardList, TbHistory, TbBox, TbTruckDelivery, TbUser,
    TbArrowLeft, TbCheck, TbX, TbInfoCircle, TbCalendar, TbReceipt,
    TbSettings, TbDownload, TbPackage, TbChevronDown
} from 'react-icons/tb';
import { FaPrint, FaTimes } from 'react-icons/fa';
import Swal from 'sweetalert2';

const PremiumsBacklogPage: React.FC = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');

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

    // Helper for Form Inputs
    const FormInput = ({ label, value, defaultValue, readOnly = false, type = "text", icon: Icon }: any) => (
        <div className="space-y-1.5 flex-1 min-w-[200px]">
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">{label}</label>
            <div className="relative group">
                <input 
                    type={type} 
                    value={value}
                    defaultValue={defaultValue}
                    readOnly={readOnly}
                    className={`w-full pl-4 ${Icon ? 'pr-10' : 'pr-4'} py-3 ${readOnly ? 'bg-gray-50/50 text-gray-500' : 'bg-white text-gray-800'} border border-gray-100 rounded-2xl text-sm font-bold shadow-sm focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all`}
                />
                {Icon && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-300 group-hover:text-primary-500 transition-colors">
                        <Icon size={18} />
                    </div>
                )}
            </div>
        </div>
    );

    // --- VIEW: LIST (HISTORY) ---
    if (view === 'list') {
        return (
            <div className="min-h-screen bg-gray-50/50 -mt-6 -mx-6 px-8 py-8 animate-in fade-in duration-500 space-y-8">
                {/* Header Dashboard */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                        <div className="p-4 bg-orange-600 text-white rounded-[24px] shadow-xl shadow-orange-600/20 rotate-3">
                            <TbTruckDelivery size={36} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-gray-800 tracking-tight">จ่ายค้างของแถม</h1>
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mt-1">Backlog Gift Distribution</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => setView('entry')}
                            className="flex items-center gap-3 px-8 py-4 bg-orange-600 text-white rounded-[20px] font-black shadow-lg shadow-orange-600/20 hover:bg-orange-700 transition-all active:scale-95 group"
                        >
                            <TbPlus size={24} className="group-hover:rotate-90 transition-transform duration-300" />
                            บันทึกจ่ายค้างใหม่
                        </button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        { label: 'ค้างจ่ายทั้งหมด', value: '42 รายการ', icon: TbHistory, color: 'text-orange-600', bg: 'bg-orange-50' },
                        { label: 'ลูกค้าที่รอของ', value: '18 ราย', icon: TbUser, color: 'text-blue-600', bg: 'bg-blue-50' },
                        { label: 'จ่ายแล้ววันนี้', value: '5 รายการ', icon: TbCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex items-center gap-5">
                            <div className={`p-4 ${stat.bg} ${stat.color} rounded-2xl`}>
                                <stat.icon size={28} />
                            </div>
                            <div>
                                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
                                <p className="text-2xl font-black text-gray-800 mt-1">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Content Card */}
                <section className="bg-white rounded-[40px] border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-8 bg-orange-500 rounded-full" />
                            <h3 className="text-xl font-black text-gray-800">ประวัติการจ่ายค้างของแถม</h3>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            <div className="relative group">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-orange-500 transition-colors" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหาเลขที่เอกสาร / ชื่อลูกค้า..."
                                    className="w-full md:w-80 pl-12 pr-6 py-3.5 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all outline-none text-sm font-bold shadow-inner"
                                />
                            </div>
                            <button className="p-3.5 bg-white border border-gray-100 text-gray-400 hover:text-emerald-600 hover:border-emerald-100 rounded-2xl transition-all shadow-sm">
                                <TbDownload size={22} />
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/30">
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">วันที่จ่าย</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">เลขที่เอกสาร</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">ข้อมูลลูกค้า/รถ</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">จำนวนรายการ</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">สถานะ</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">จัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-sm">
                                {[1, 2, 3].map((i) => (
                                    <tr key={i} className="hover:bg-orange-50/30 transition-colors group">
                                        <td className="px-8 py-6 font-bold text-gray-500">22/04/2026</td>
                                        <td className="px-8 py-6">
                                            <span className="font-black text-orange-600 bg-orange-50 px-3 py-1.5 rounded-xl border border-orange-100">
                                                BL-2604000{i}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-black text-gray-800">สมชาย ใจดี</span>
                                                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1">TH-1234567890</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right font-black text-gray-900">2 รายการ</td>
                                        <td className="px-8 py-6 text-center">
                                            <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-wider border border-emerald-100">
                                                จ่ายแล้ว
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button className="p-2.5 hover:bg-white hover:shadow-md rounded-xl text-gray-300 hover:text-orange-600 transition-all">
                                                    <TbFileText size={20} />
                                                </button>
                                                <button className="p-2.5 hover:bg-white hover:shadow-md rounded-xl text-gray-300 hover:text-emerald-600 transition-all">
                                                    <TbPrinter size={20} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        );
    }

    // --- VIEW: ENTRY (FORM) ---
    return (
        <div className="min-h-screen bg-gray-50/50 -mt-6 -mx-6 px-8 py-8 animate-in slide-in-from-bottom-8 duration-700">
            {/* Top Control Header */}
            <div className="max-w-7xl mx-auto mb-8 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setView('list')}
                        className="p-4 bg-white border border-gray-100 text-gray-400 hover:text-orange-600 rounded-[24px] shadow-sm hover:shadow-md transition-all active:scale-90"
                    >
                        <TbArrowLeft size={28} />
                    </button>
                    <div>
                        <h2 className="text-2xl font-black text-gray-800">บันทึกจ่ายค้างของแถม + อุปกรณ์</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em]">Backlog Entry</span>
                            <div className="w-1 h-1 rounded-full bg-gray-300" />
                            <span className="text-xs font-bold text-gray-400">สร้างเอกสารการจ่ายของค้างส่งลูกค้า</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => setView('list')}
                        className="px-6 py-3.5 bg-white border border-gray-100 text-gray-500 rounded-2xl text-sm font-bold hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition-all shadow-sm"
                    >
                        ยกเลิก
                    </button>
                    <button 
                        onClick={submitBacklog}
                        className="flex items-center gap-3 px-10 py-3.5 bg-orange-600 text-white rounded-2xl text-sm font-black shadow-lg shadow-orange-600/20 hover:bg-orange-700 transition-all active:scale-95 group"
                    >
                        <TbCheck size={20} className="group-hover:scale-125 transition-transform" />
                        ยืนยันบันทึกจ่ายค้าง
                    </button>
                </div>
            </div>

            {/* Centered Main Form Card */}
            <div className="max-w-7xl mx-auto">
                <div className="bg-white rounded-[48px] border border-gray-100 shadow-2xl shadow-orange-900/5 overflow-hidden">
                    {/* View Selector Tabs */}
                    <div className="flex border-b border-gray-100 bg-gray-50/30">
                        <button 
                            onClick={() => setActiveTab('info')}
                            className={`flex-1 py-6 flex items-center justify-center gap-3 text-sm font-black transition-all border-b-4 ${activeTab === 'info' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                        >
                            <TbFileText size={22} /> รายละเอียดหลัก
                        </button>
                        <button 
                            onClick={() => setActiveTab('items')}
                            className={`flex-1 py-6 flex items-center justify-center gap-3 text-sm font-black transition-all border-b-4 ${activeTab === 'items' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                        >
                            <TbPackage size={22} /> รายการของที่จ่าย
                        </button>
                    </div>

                    <div className="p-10">
                        {activeTab === 'info' ? (
                            <div className="animate-in fade-in slide-in-from-left-4 duration-500 space-y-12">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                                    {/* Column 1 */}
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-1.5 h-5 bg-orange-500 rounded-full" />
                                            <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest">ข้อมูลการค้นหา</h4>
                                        </div>
                                        <div className="space-y-5">
                                            <FormInput label="เลขตัวถัง / Chassis No." placeholder="ใส่เลขตัวถังเพื่อค้นหา..." icon={TbSearch} />
                                            <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100">
                                                <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1">สถานะรถ</p>
                                                <p className="text-sm font-black text-orange-700">รอรับของแถม (Backlog Pending)</p>
                                            </div>
                                            <FormInput label="วันที่บันทึกจ่าย" defaultValue="25/04/2026" icon={TbCalendar} />
                                        </div>
                                    </div>

                                    {/* Column 2 */}
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-1.5 h-5 bg-blue-500 rounded-full" />
                                            <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest">การอ้างอิงเอกสาร</h4>
                                        </div>
                                        <div className="space-y-5">
                                            <FormInput label="เลขที่ใบเบิกอุปกรณ์เดิม" defaultValue="PK-26040058" readOnly />
                                            <FormInput label="เลขที่สัญญา" defaultValue="SC-12345/26" readOnly />
                                            <FormInput label="พนักงานผู้จ่าย" defaultValue="SP137 - สมพร ใจดี" icon={TbUser} />
                                        </div>
                                    </div>

                                    {/* Column 3 */}
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-1.5 h-5 bg-emerald-500 rounded-full" />
                                            <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest">ข้อมูลลูกค้า</h4>
                                        </div>
                                        <div className="space-y-5">
                                            <div className="bg-emerald-50/50 p-6 rounded-[32px] border border-emerald-100 space-y-4 shadow-sm">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm">
                                                        <TbUser size={24} />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">ชื่อลูกค้า</p>
                                                        <p className="text-base font-black text-emerald-700">สมชาย ใจดี</p>
                                                    </div>
                                                </div>
                                                <div className="pt-3 border-t border-emerald-100/50">
                                                    <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">สาขาที่เบิก</p>
                                                    <p className="text-sm font-bold text-emerald-600">01 - สำนักงานใหญ่</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-10 border-t border-gray-50">
                                    <div className="flex items-start gap-5">
                                        <div className="p-3 bg-gray-100 rounded-2xl text-gray-400">
                                            <TbInfoCircle size={24} />
                                        </div>
                                        <div className="flex-1 space-y-3">
                                            <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">หมายเหตุการจ่ายของ (Notes)</label>
                                            <textarea className="w-full h-32 px-6 py-4 bg-gray-50/50 border border-gray-100 rounded-[32px] text-sm font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all resize-none shadow-inner" placeholder="ระบุรายละเอียดเพิ่มเติม..."></textarea>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-8 h-full flex flex-col">
                                <div className="bg-gray-900 p-8 rounded-[40px] flex items-center justify-between shadow-2xl">
                                    <div className="flex items-center gap-6">
                                        <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center text-orange-500">
                                            <TbBox size={32} />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-black text-white">รายการของแถม + อุปกรณ์</h4>
                                            <p className="text-gray-500 text-xs font-bold mt-1">ดึงข้อมูลรายการที่ลูกค้าค้างรับโดยอัตโนมัติ</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <button className="px-6 py-3 bg-white/10 text-white border border-white/10 rounded-2xl font-black text-sm hover:bg-white/20 transition-all active:scale-95">
                                            Load ของแถม
                                        </button>
                                        <button className="px-6 py-3 bg-orange-600 text-white rounded-2xl font-black text-sm hover:bg-orange-700 transition-all active:scale-95 shadow-lg shadow-orange-600/20">
                                            <TbPlus /> เพิ่มรายการ
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-white rounded-[40px] border border-gray-100 shadow-inner overflow-hidden flex-1 min-h-[400px]">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="bg-gray-50 border-b border-gray-100">
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center w-16">#</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">รหัสอุปกรณ์ / ชื่อรายการ</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">แถม (Y/N)</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">จำนวนค้าง</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">จ่ายครั้งนี้</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center w-24">จัดการ</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr className="border-b border-gray-50/50">
                                                <td className="px-6 py-6 text-center text-sm font-black text-gray-300">1</td>
                                                <td className="px-6 py-6">
                                                    <p className="text-sm font-black text-gray-800">ACC-001</p>
                                                    <p className="text-[11px] font-bold text-gray-400">พรมปูพื้นรถยนต์</p>
                                                </td>
                                                <td className="px-6 py-6 text-center font-black text-orange-600">Y</td>
                                                <td className="px-6 py-6 text-right font-bold text-gray-400">1.00</td>
                                                <td className="px-6 py-6 text-right">
                                                    <input type="text" defaultValue="1.00" className="w-20 px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-center font-black text-orange-600 outline-none" />
                                                </td>
                                                <td className="px-6 py-6 text-center">
                                                    <button className="p-2 text-gray-300 hover:text-rose-500 transition-all">
                                                        <TbTrash size={20} />
                                                    </button>
                                                </td>
                                            </tr>
                                            {[...Array(4)].map((_, i) => (
                                                <tr key={i} className="border-b border-gray-50/50">
                                                    <td className="px-6 py-6 text-center text-sm font-bold text-gray-100">{i + 2}</td>
                                                    <td className="px-6 py-6"></td>
                                                    <td className="px-6 py-6"></td>
                                                    <td className="px-6 py-6"></td>
                                                    <td className="px-6 py-6"></td>
                                                    <td className="px-6 py-6"></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Summary Bar */}
                                <div className="bg-gray-50 p-6 rounded-[32px] border border-gray-100 flex flex-wrap items-center justify-between gap-6">
                                    <div className="flex items-center gap-8">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">รายการที่จ่าย</span>
                                            <span className="text-2xl font-black text-gray-800 tracking-tighter">1 รายการ</span>
                                        </div>
                                        <div className="w-px h-10 bg-gray-200"></div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">จำนวนรวมทั้งหมด</span>
                                            <span className="text-2xl font-black text-gray-800 tracking-tighter">1.00 Unit</span>
                                        </div>
                                    </div>
                                    <div className="bg-gray-900 px-8 py-4 rounded-3xl text-right">
                                        <span className="text-[10px] font-black text-orange-400 uppercase tracking-widest">สถานะการทำรายการ</span>
                                        <p className="text-2xl font-black text-white tracking-tighter mt-1">Ready to Save</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Footer Tag */}
            <div className="max-w-7xl mx-auto mt-8 flex items-center justify-center gap-3 opacity-30">
                <TbSettings className="text-gray-400" />
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Backlog Gift Control Module • Sunshine System</p>
            </div>
        </div>
    );
};

export default PremiumsBacklogPage;
