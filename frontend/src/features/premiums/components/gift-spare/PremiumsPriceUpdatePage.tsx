/**
 * หน้า "ปรับปรุงราคาขายใหม่" (Multi-Level Price Update)
 * ทำหน้าที่:
 * 1. กำหนดและปรับปรุงราคาขายของสินค้าพรีเมียม/อะไหล่ แยกตามระดับ (Level 1, 2, 3)
 * 2. ตั้งวันที่ราคาใหม่มีผลบังคับใช้ (Effective Date)
 * 3. ติดตามประวัติการเปลี่ยนแปลงราคาเพื่อความโปร่งใส
 */
import React, { useState } from 'react';
import { 
    TbSearch, TbPlus, TbTrash, TbDeviceFloppy, 
    TbHistory, TbBox, TbUser, TbCurrencyDollar, TbCalendar,
    TbArrowLeft, TbCheck, TbX, TbInfoCircle, TbTrendingUp,
    TbSettings, TbDownload, TbPrinter, TbPackage, TbReceipt
} from 'react-icons/tb';
import { FaPrint, FaTimes } from 'react-icons/fa';
import Swal from 'sweetalert2';

const PremiumsPriceUpdatePage: React.FC = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');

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
                void Swal.fire({
                    title: 'สำเร็จ!',
                    text: 'บันทึกการปรับปรุงราคาเรียบร้อยแล้ว',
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
                            <TbCurrencyDollar size={36} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-gray-800 tracking-tight">ปรับปรุงราคาขาย</h1>
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mt-1">Multi-Level Pricing Management</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => setView('entry')}
                            className="flex items-center gap-3 px-8 py-4 bg-orange-600 text-white rounded-[20px] font-black shadow-lg shadow-orange-600/20 hover:bg-orange-700 transition-all active:scale-95 group"
                        >
                            <TbPlus size={24} className="group-hover:rotate-90 transition-transform duration-300" />
                            บันทึกราคาใหม่
                        </button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        { label: 'รออัปเดตราคา', value: '3 รายการ', icon: TbHistory, color: 'text-orange-600', bg: 'bg-orange-50' },
                        { label: 'รายการราคาทั้งหมด', value: '1,280 SKU', icon: TbPackage, color: 'text-blue-600', bg: 'bg-blue-50' },
                        { label: 'การปรับเปลี่ยนล่าสุด', value: 'วันนี้ 10:30', icon: TbTrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50' },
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
                            <h3 className="text-xl font-black text-gray-800">ประวัติการปรับราคาล่าสุด</h3>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            <div className="relative group">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-orange-500 transition-colors" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหารหัสสินค้า / SKU..."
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
                                <tr className="bg-gray-50/30 text-xs">
                                    <th className="px-8 py-5 font-black text-gray-400 uppercase tracking-widest">รหัสสินค้า</th>
                                    <th className="px-8 py-5 font-black text-gray-400 uppercase tracking-widest">ชื่อรายการ</th>
                                    <th className="px-4 py-5 font-black text-gray-400 uppercase tracking-widest text-right">ราคาใหม่ (L1)</th>
                                    <th className="px-4 py-5 font-black text-gray-400 uppercase tracking-widest text-right">ราคาเก่า (L1)</th>
                                    <th className="px-8 py-5 font-black text-gray-400 uppercase tracking-widest text-center">วันที่ Update</th>
                                    <th className="px-8 py-5 font-black text-gray-400 uppercase tracking-widest text-center">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-sm">
                                {[1, 2, 3].map((i) => (
                                    <tr key={i} className="hover:bg-orange-50/30 transition-colors group">
                                        <td className="px-8 py-6">
                                            <span className="font-black text-orange-600">GIFT-00{i}</span>
                                        </td>
                                        <td className="px-8 py-6 font-black text-gray-800">หมวกกันน็อคเต็มใบ Premium</td>
                                        <td className="px-4 py-6 text-right font-black text-gray-900 text-lg">1,250.00</td>
                                        <td className="px-4 py-6 text-right font-bold text-gray-400 line-through">1,100.00</td>
                                        <td className="px-8 py-6 text-center font-bold text-gray-500">20/04/2026</td>
                                        <td className="px-8 py-6 text-center">
                                            <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black border uppercase tracking-wider shadow-sm ${i === 1 ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                                                {i === 1 ? 'W : รออัปเดต' : 'U : อัปเดตแล้ว'}
                                            </span>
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
                        <h2 className="text-2xl font-black text-gray-800">บันทึกราคาขายใหม่ (Pricing Record)</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em]">New Selling Price</span>
                            <div className="w-1 h-1 rounded-full bg-gray-300" />
                            <span className="text-xs font-bold text-gray-400">กำหนดระดับราคาใหม่และวันที่เริ่มมีผล</span>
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
                        onClick={submitPriceUpdate}
                        className="flex items-center gap-3 px-10 py-3.5 bg-orange-600 text-white rounded-2xl text-sm font-black shadow-lg shadow-orange-600/20 hover:bg-orange-700 transition-all active:scale-95 group"
                    >
                        <TbCheck size={20} className="group-hover:scale-125 transition-transform" />
                        ยืนยันบันทึกราคา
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
                            <TbFileText size={22} /> กำหนดวันที่และพนักงาน
                        </button>
                        <button 
                            onClick={() => setActiveTab('items')}
                            className={`flex-1 py-6 flex items-center justify-center gap-3 text-sm font-black transition-all border-b-4 ${activeTab === 'items' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                        >
                            <TbReceipt size={22} /> แก้ไขราคาสินค้า
                        </button>
                    </div>

                    <div className="p-10">
                        {activeTab === 'info' ? (
                            <div className="animate-in fade-in slide-in-from-left-4 duration-500 space-y-12">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                                    {/* Column 1 */}
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-1.5 h-5 bg-orange-500 rounded-full" />
                                            <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest">ข้อมูลเวลาที่มีผล</h4>
                                        </div>
                                        <div className="space-y-5">
                                            <FormInput label="วันที่ราคาเริ่มมีผล (Effective Date)" defaultValue="25/04/2026" icon={TbCalendar} />
                                            <div className="p-6 bg-blue-50/50 rounded-3xl border border-blue-100 flex items-center gap-4">
                                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm">
                                                    <TbInfoCircle size={24} />
                                                </div>
                                                <p className="text-xs font-bold text-blue-700 leading-relaxed">
                                                    ระบบจะใช้ราคาใหม่นี้ในการคำนวณเบิกจ่าย ตั้งแต่วันที่ระบุเป็นต้นไป
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Column 2 */}
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-1.5 h-5 bg-emerald-500 rounded-full" />
                                            <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest">ข้อมูลผู้บันทึก</h4>
                                        </div>
                                        <div className="space-y-5">
                                            <FormInput label="พนักงานผู้รับผิดชอบ" defaultValue="SP137 - สมพร ใจดี" icon={TbUser} />
                                            <div className="bg-gray-900 p-6 rounded-[32px] text-white flex justify-between items-center shadow-xl">
                                                <div className="flex flex-col">
                                                    <span className="text-[9px] font-black uppercase tracking-widest text-gray-500">บันทึก ณ วันที่</span>
                                                    <span className="text-xl font-black">25/04/2026</span>
                                                </div>
                                                <TbDeviceFloppy className="text-emerald-500" size={32} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-8 h-full flex flex-col">
                                <div className="bg-gray-900 p-8 rounded-[40px] flex items-center justify-between shadow-2xl">
                                    <div className="flex items-center gap-6">
                                        <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center text-orange-500">
                                            <TbReceipt size={32} />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-black text-white">รายการปรับเปลี่ยนราคา</h4>
                                            <p className="text-gray-500 text-xs font-bold mt-1">ระบุราคาใหม่แบ่งตามระดับ L1, L2 และ L3</p>
                                        </div>
                                    </div>
                                    <button className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-2xl font-black text-sm hover:bg-orange-700 transition-all active:scale-95 shadow-lg shadow-orange-600/20">
                                        <TbPlus /> เพิ่มรายการ (F2)
                                    </button>
                                </div>

                                <div className="bg-white rounded-[40px] border border-gray-100 shadow-inner overflow-hidden flex-1 min-h-[450px]">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="bg-gray-800 text-white border-b border-gray-700">
                                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-center w-16" rowSpan={2}>#</th>
                                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest border-r border-white/5" rowSpan={2}>รหัสสินค้า / รายการ</th>
                                                <th className="px-6 py-2 text-[10px] font-black uppercase tracking-widest text-center border-b border-white/5" colSpan={3}>ราคาใหม่</th>
                                                <th className="px-6 py-2 text-[10px] font-black uppercase tracking-widest text-center border-b border-white/5 bg-gray-700/50" colSpan={3}>ราคาเดิม</th>
                                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-center w-24" rowSpan={2}>จัดการ</th>
                                            </tr>
                                            <tr className="bg-gray-900 text-[9px] font-black text-gray-500 uppercase">
                                                <th className="px-4 py-2 text-right border-r border-white/5">Level 1</th>
                                                <th className="px-4 py-2 text-right border-r border-white/5">Level 2</th>
                                                <th className="px-4 py-2 text-right border-r border-white/5 text-orange-500">Level 3</th>
                                                <th className="px-4 py-2 text-right border-r border-white/5 bg-gray-800/50">Level 1</th>
                                                <th className="px-4 py-2 text-right border-r border-white/5 bg-gray-800/50">Level 2</th>
                                                <th className="px-4 py-2 text-right border-white/5 bg-gray-800/50">Level 3</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr className="border-b border-gray-50/50 group hover:bg-orange-50/30 transition-colors">
                                                <td className="px-6 py-6 text-center text-sm font-black text-gray-300">1</td>
                                                <td className="px-6 py-6 border-r border-gray-50">
                                                    <div className="flex gap-2 items-center">
                                                        <span className="font-black text-orange-600">GIFT-001</span>
                                                        <TbSearch className="text-gray-300 group-hover:text-orange-400" />
                                                    </div>
                                                    <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase">หมวกกันน็อคเต็มใบ Premium</p>
                                                </td>
                                                <td className="px-2 border-r border-gray-50">
                                                    <input type="text" defaultValue="1250" className="w-full px-2 py-2 bg-orange-50/50 border border-orange-100 rounded-xl text-right font-black text-orange-700 outline-none focus:bg-white" />
                                                </td>
                                                <td className="px-2 border-r border-gray-50">
                                                    <input type="text" defaultValue="1100" className="w-full px-2 py-2 bg-orange-50/50 border border-orange-100 rounded-xl text-right font-black text-orange-700 outline-none focus:bg-white" />
                                                </td>
                                                <td className="px-2 border-r border-gray-50">
                                                    <input type="text" defaultValue="1000" className="w-full px-2 py-2 bg-orange-50/50 border border-orange-100 rounded-xl text-right font-black text-orange-700 outline-none focus:bg-white" />
                                                </td>
                                                <td className="px-4 text-right font-bold text-gray-400 border-r border-gray-50 bg-gray-50/50">1100.00</td>
                                                <td className="px-4 text-right font-bold text-gray-400 border-r border-gray-50 bg-gray-50/50">1000.00</td>
                                                <td className="px-4 text-right font-bold text-gray-400 bg-gray-50/50">900.00</td>
                                                <td className="px-6 py-6 text-center">
                                                    <button className="p-2 text-gray-200 hover:text-rose-500 transition-all">
                                                        <TbTrash size={20} />
                                                    </button>
                                                </td>
                                            </tr>
                                            {[...Array(4)].map((_, i) => (
                                                <tr key={i} className="border-b border-gray-50/50 h-16">
                                                    <td className="px-6 py-6 text-center text-sm font-bold text-gray-100">{i + 2}</td>
                                                    <td className="px-6 py-6 border-r border-gray-50"></td>
                                                    <td className="px-2 border-r border-gray-50"></td>
                                                    <td className="px-2 border-r border-gray-50"></td>
                                                    <td className="px-2 border-r border-gray-50"></td>
                                                    <td className="px-4 border-r border-gray-50 bg-gray-50/30"></td>
                                                    <td className="px-4 border-r border-gray-50 bg-gray-50/30"></td>
                                                    <td className="px-4 bg-gray-50/30"></td>
                                                    <td className="px-6 py-6"></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Summary Bar */}
                                <div className="bg-orange-50 p-6 rounded-[32px] border border-orange-100 flex flex-wrap items-center justify-between gap-6 shadow-sm">
                                    <div className="flex items-center gap-8">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-orange-400 uppercase tracking-widest">รายการที่ปรับราคา</span>
                                            <span className="text-2xl font-black text-orange-700 tracking-tighter">1 รายการ</span>
                                        </div>
                                        <div className="w-px h-10 bg-orange-200"></div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-orange-400 uppercase tracking-widest">สถานะปัจจุบัน</span>
                                            <span className="text-xl font-black text-orange-600">รอการยืนยันบันทึก</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="bg-gray-900 px-6 py-3 rounded-2xl text-right flex items-center gap-3">
                                            <TbSettings className="text-orange-500 animate-spin-slow" size={20} />
                                            <span className="text-xs font-black text-white uppercase tracking-widest">Pricing Engine Active</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Footer Tag */}
            <div className="max-w-7xl mx-auto mt-8 flex items-center justify-center gap-3 opacity-30">
                <TbInfoCircle className="text-gray-400" />
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Premium Multi-Level Pricing Module • Sunshine System</p>
            </div>
        </div>
    );
};

export default PremiumsPriceUpdatePage;
