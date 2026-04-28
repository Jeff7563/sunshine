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
    TbHistory, TbBox, TbTruckDelivery, TbUser,
    TbCheck, TbX, TbInfoCircle, TbCalendar,
    TbSettings, TbDownload, TbFileText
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

    // Item state for conditions
    const [itemConditions, setItemConditions] = useState<Record<number, 'ปกติ' | 'ชำรุด'>>({ 1: 'ปกติ' });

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
                        className={`w-full pl-4 ${Icon ? 'pr-10' : 'pr-4'} py-2.5 ${readOnly ? 'bg-gray-100 text-gray-500' : 'bg-white text-gray-800'} border border-gray-300 rounded-lg text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-200 outline-none transition-all shadow-sm`}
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
            <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-orange-600 flex items-center justify-center rounded-lg shadow-inner">
                        <TbTruckDelivery className="text-white" size={28} />
                    </div>
                    <div className="flex flex-col">
                        <h1 className="text-xl font-bold text-gray-800 tracking-tight">จ่ายค้างของแถม</h1>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mt-0.5">Backlog Gift Distribution</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto">
                    <button 
                        onClick={() => setView('entry')} 
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-sm active:scale-95"
                    >
                        <TbPlus size={18} /> บันทึกจ่ายค้างใหม่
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
                        <div key={i} className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm flex items-center gap-5">
                            <div className={`p-3 ${stat.bg} ${stat.color} rounded-lg`}>
                                <stat.icon size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
                                <p className="text-xl font-bold text-gray-800 mt-0.5">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Content Card */}
                <section className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                    <div className="px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 border-b border-gray-100">
                        <h3 className="font-bold text-gray-800 text-lg">ประวัติการจ่ายค้างของแถม</h3>
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <div className="relative w-full md:w-80">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหาเลขที่เอกสาร..."
                                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded text-sm focus:bg-white focus:border-orange-500 outline-none transition-all font-bold"
                                />
                            </div>
                            <button className="p-2 bg-white border border-gray-300 text-gray-500 rounded hover:bg-gray-50 transition-all shadow-sm">
                                <TbDownload size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50 text-gray-500 text-[11px] font-bold uppercase tracking-wider">
                                    <th className="px-6 py-4 text-left font-bold">วันที่จ่าย</th>
                                    <th className="px-6 py-4 text-left font-bold">เลขที่เอกสาร</th>
                                    <th className="px-6 py-4 text-left font-bold">ข้อมูลลูกค้า/รถ</th>
                                    <th className="px-6 py-4 text-right font-bold">จำนวนรายการ</th>
                                    <th className="px-6 py-4 text-center font-bold">สถานะ</th>
                                    <th className="px-6 py-4 text-center font-bold">จัดการ</th>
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
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
                <div className="bg-gray-100 px-4 py-2 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">บันทึกจ่ายค้างของแถม + อุปกรณ์</h2>
                    <button onClick={() => setView('list')} className="text-gray-500 hover:text-red-600 transition-colors">
                        <TbX size={18} />
                    </button>
                </div>
                <div className="flex bg-gray-50 border-b border-gray-200">
                    <button 
                        onClick={() => setActiveTab('info')}
                        className={`px-6 py-3 text-sm font-bold border-r border-gray-200 ${activeTab === 'info' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        รายละเอียดหลัก
                    </button>
                    <button 
                        onClick={() => setActiveTab('items')}
                        className={`px-6 py-3 text-sm font-bold border-r border-gray-200 ${activeTab === 'items' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        รายการของที่จ่าย
                    </button>
                </div>

                <div className="p-8">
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
                                            <div className="space-y-1.5 flex-1 min-w-[200px]">
                                                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">พนักงานผู้ทำรายการ</label>
                                                <div 
                                                    onClick={() => setShowEmployeeSelect(true)}
                                                    className="relative group cursor-pointer"
                                                >
                                                    <div className="w-full pl-4 pr-10 py-2.5 bg-white text-gray-800 border border-gray-300 rounded-lg text-sm font-bold shadow-sm group-hover:border-orange-500 transition-all flex items-center">
                                                        {selectedEmployee}
                                                    </div>
                                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-300 group-hover:text-orange-500 transition-colors">
                                                        <TbSearch size={18} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Column 3 */}
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-1.5 h-5 bg-emerald-500 rounded-full" />
                                            <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest">ข้อมูลลูกค้า</h4>
                                        </div>
                                        <div className="space-y-5">
                                            <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-lg space-y-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-100">
                                                        <TbUser size={24} />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">ชื่อลูกค้า</p>
                                                        <p className="text-base font-bold text-emerald-700">สมชาย ใจดี</p>
                                                    </div>
                                                </div>
                                                <div className="pt-3 border-t border-emerald-200/50">
                                                    <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">สาขาที่เบิก</p>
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
                                            <textarea className="w-full h-32 px-4 py-3 bg-white border border-gray-300 rounded-lg text-sm font-bold text-gray-700 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-200 transition-all resize-none shadow-sm" placeholder="ระบุรายละเอียดเพิ่มเติม..."></textarea>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-8 h-full flex flex-col">
                                <div className="bg-gray-800 p-4 rounded flex items-center justify-between shadow-sm">
                                    <div className="flex items-center gap-3 text-white">
                                        <TbBox size={24} className="text-orange-400" />
                                        <h4 className="font-bold">รายการของแถม + อุปกรณ์</h4>
                                    </div>
                                    <div className="flex gap-2">
                                        <button className="px-4 py-2 bg-gray-700 text-white rounded font-bold text-xs hover:bg-gray-600 transition-all">
                                            Load ของแถม
                                        </button>
                                        <button className="px-4 py-2 bg-orange-600 text-white rounded font-bold text-xs hover:bg-orange-700 transition-all">
                                            + เพิ่มรายการ
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden flex-1 min-h-[400px]">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-gray-50 border-b border-gray-200 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                                                <th className="px-6 py-4 text-center w-16">#</th>
                                                <th className="px-6 py-4">รหัสอุปกรณ์ / ชื่อรายการ</th>
                                                <th className="px-6 py-4 text-center">แถม (Y/N)</th>
                                                <th className="px-6 py-4 text-right">จำนวนค้าง</th>
                                                <th className="px-6 py-4 text-right">จ่ายครั้งนี้</th>
                                                <th className="px-6 py-4 text-center">สภาพสินค้า</th>
                                                <th className="px-6 py-4 text-center w-24">จัดการ</th>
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
                                                    <select 
                                                        value={itemConditions[1] || 'ปกติ'} 
                                                        onChange={(e) => setItemConditions({...itemConditions, 1: e.target.value as any})}
                                                        className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500"
                                                    >
                                                        <option value="ปกติ">ปกติ (Normal)</option>
                                                        <option value="ชำรุด">ชำรุด (Damaged)</option>
                                                    </select>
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
                                <div className="bg-gray-800 p-6 rounded-lg flex flex-wrap items-center justify-between gap-6 text-white">
                                    <div className="flex items-center gap-8">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">รายการที่จ่าย</span>
                                            <span className="text-xl font-bold tracking-tight">1 รายการ</span>
                                        </div>
                                        <div className="w-px h-10 bg-gray-700"></div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">จำนวนรวมทั้งหมด</span>
                                            <span className="text-xl font-bold tracking-tight">1.00 Unit</span>
                                        </div>
                                    </div>
                                    <div className="bg-gray-700 px-6 py-3 rounded text-right">
                                        <span className="text-[10px] font-bold text-orange-400 uppercase tracking-widest">สถานะการทำรายการ</span>
                                        <p className="text-xl font-bold text-white tracking-tight">Ready to Save</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer Buttons Section */}
                    <div className="bg-gray-800 p-4 flex justify-between items-center border-t border-gray-700">
                        <div className="flex gap-2">
                            <button className="p-2 bg-gray-700 text-gray-300 rounded hover:text-white transition-all"><TbPrinter size={20} /></button>
                            <button className="p-2 bg-gray-700 text-gray-300 rounded hover:text-white transition-all"><TbHistory size={20} /></button>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setView('entry')} className="flex items-center gap-2 px-6 py-2 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-lg text-sm">+ เพิ่ม</button>
                            <button className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded font-bold opacity-50 cursor-not-allowed text-sm">ลบ</button>
                            <button onClick={() => setShowInquiryModal(true)} className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded font-bold hover:bg-gray-500 text-sm">สอบถาม</button>
                            <button onClick={submitBacklog} className="flex items-center gap-2 px-8 py-2 bg-green-600 text-white rounded font-bold hover:bg-green-700 text-sm">บันทึก</button>
                            <button onClick={() => setView('list')} className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded font-bold hover:bg-gray-500 text-sm">ยกเลิก</button>
                            <button onClick={() => setView('list')} className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded font-bold hover:bg-gray-500 text-sm">ออก</button>
                        </div>
                    </div>
                </div>

            {showInquiryModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                    <div className="relative w-full max-w-5xl bg-white rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        {/* Modal Header */}
                        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white">
                            <h3 className="text-lg font-bold text-gray-800 tracking-tight">สอบถามใบรับรถเข้าสต็อก</h3>
                            <button onClick={() => setShowInquiryModal(false)} className="text-gray-400 hover:text-gray-600 transition-all">
                                <TbX size={20} />
                            </button>
                        </div>

                        {/* Search Section */}
                        <div className="p-4 bg-white space-y-4">
                            <div className="flex flex-wrap items-center gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                                <div className="flex items-center gap-3">
                                    <span className="text-sm font-bold text-gray-600">ค้นหาตาม</span>
                                    <select className="px-3 py-2 bg-white border border-gray-300 rounded text-sm outline-none focus:border-orange-500 min-w-[150px]">
                                        <option>เลขที่ใบรับ</option>
                                        <option>วันที่รับ</option>
                                        <option>ผู้จำหน่าย</option>
                                        <option>เลขตัวถัง</option>
                                    </select>
                                </div>
                                <div className="flex-1 relative">
                                    <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input 
                                        className="w-full pl-10 pr-4 py-2 bg-white border border-orange-300 rounded text-sm outline-none focus:ring-1 focus:ring-orange-500 transition-all" 
                                        placeholder="พิมพ์คำค้นหา..." 
                                    />
                                </div>
                                <button className="flex items-center gap-2 px-6 py-2 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-sm">
                                    <TbSearch size={18} /> ค้นหา
                                </button>
                            </div>

                            {/* Data Table */}
                            <div className="border border-gray-200 rounded-lg overflow-hidden min-h-[300px]">
                                <table className="w-full text-left">
                                    <thead className="bg-white border-b border-gray-200 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                                        <tr>
                                            <th className="px-4 py-3 border-r border-gray-100">เลขที่ใบรับ</th>
                                            <th className="px-4 py-3 border-r border-gray-100">วันที่รับ</th>
                                            <th className="px-4 py-3 border-r border-gray-100">ผู้จำหน่าย</th>
                                            <th className="px-4 py-3">เลขตัวถัง</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td colSpan={4} className="px-4 py-20 text-center">
                                                <div className="flex flex-col items-center gap-2 text-gray-400">
                                                    <TbInfoCircle size={40} className="opacity-20" />
                                                    <p className="text-sm font-bold">กรุณาพิมพ์คำค้นหาแล้วกดปุ่ม "ค้นหา" เพื่อแสดงข้อมูล</p>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            {/* Footer Controls */}
                            <div className="flex justify-between items-center pt-2">
                                <span className="text-[11px] font-bold text-gray-400">0 รายการ — ดับเบิลคลิกเพื่อเลือก</span>
                                <div className="flex gap-3">
                                    <button 
                                        onClick={() => setShowInquiryModal(false)}
                                        className="px-6 py-2 text-sm font-bold text-gray-600 hover:text-gray-800 transition-all"
                                    >
                                        ยกเลิก
                                    </button>
                                    <button 
                                        disabled
                                        className="px-10 py-2 bg-orange-200 text-white rounded font-bold cursor-not-allowed shadow-sm transition-all"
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
                    <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setShowEmployeeSelect(false)} />
                    <div className="relative w-full max-w-md bg-white rounded-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">เลือกพนักงาน</h3>
                                <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mt-0.5">Select Employee</p>
                            </div>
                            <button onClick={() => setShowEmployeeSelect(false)} className="text-gray-400 hover:text-red-500 transition-all">
                                <TbX size={24} />
                            </button>
                        </div>
                        <div className="p-4 space-y-2">
                            <div className="relative mb-4">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded text-sm outline-none focus:bg-white focus:border-orange-500 transition-all" placeholder="ค้นหาพนักงาน..." />
                            </div>
                            {['SP137 - สมพร ใจดี', 'SP138 - มานะ มั่นคง', 'SP139 - วิไล สวยงาม'].map((emp) => (
                                <button 
                                    key={emp}
                                    onClick={() => { setSelectedEmployee(emp); setShowEmployeeSelect(false); }}
                                    className={`w-full p-4 text-left rounded-lg border transition-all flex items-center gap-3 ${selectedEmployee === emp ? 'bg-orange-50 border-orange-200 text-orange-700 font-bold' : 'bg-white border-gray-100 text-gray-600 hover:bg-gray-50'}`}
                                >
                                    <TbUser size={18} className={selectedEmployee === emp ? 'text-orange-500' : 'text-gray-300'} />
                                    <span className="text-sm">{emp}</span>
                                </button>
                            ))}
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
