/**
 * หน้า "บันทึกใบเบิกสินค้าของแถม" (Premiums Withdrawal / Picking Slip)
 * ทำหน้าที่:
 * 1. บันทึกการเบิกสินค้าของแถม/อะไหล่ เพื่อจ่ายให้ลูกค้าตามสัญญางานขาย
 * 2. แสดงรายการใบเบิก (Picking Slips) ทั้งหมด
 * 3. จัดการรายการสินค้าที่เบิกและคำนวณยอดรวมอัตโนมัติ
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
    TbBulb,
    TbArrowLeft,
    TbX,
    TbCheck,
    TbPrinter,
    TbPackage,
    TbInfoCircle,
    TbCalendar,
    TbChevronDown
} from 'react-icons/tb';
import { FaTimes, FaPrint, FaFileInvoice } from 'react-icons/fa';

const PremiumsWithdrawalPage = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    
    const [tab, setTab] = useState<'info' | 'items'>('info');
    const [search, setSearch] = useState('');
    const [records, setRecords] = useState<any[]>([
        { id: 1, docNo: 'PK-26040001', date: '24/04/2026', customer: 'นางสาว สมใจ ดีงาม', total: 1250.00, status: 'เบิกแล้ว' },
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
                void Swal.fire({
                    title: 'สำเร็จ!',
                    text: 'บันทึกใบเบิกสินค้าเรียบร้อยแล้ว',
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
                        <div className="p-4 bg-orange-600 text-white rounded-[24px] shadow-xl shadow-orange-600/20 rotate-2">
                            <TbClipboardList size={36} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-gray-800 tracking-tight">ใบเบิกสินค้า (Picking Slip)</h1>
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mt-1">Premium Inventory Withdrawal</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => setView('entry')}
                            className="flex items-center gap-3 px-8 py-4 bg-orange-600 text-white rounded-[20px] font-black shadow-lg shadow-orange-600/20 hover:bg-orange-700 transition-all active:scale-95 group"
                        >
                            <TbPlus size={24} className="group-hover:rotate-90 transition-transform duration-300" />
                            สร้างใบเบิกสินค้าใหม่
                        </button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        { label: 'เบิกวันนี้', value: '8 รายการ', icon: TbPackage, color: 'text-orange-600', bg: 'bg-orange-50' },
                        { label: 'มูลค่าเบิกสะสม', value: '฿42,150', icon: TbReceipt, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                        { label: 'ลูกค้าค้างรับ', value: '3 ราย', icon: TbUser, color: 'text-blue-600', bg: 'bg-blue-50' },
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
                            <h3 className="text-xl font-black text-gray-800">รายการใบเบิกสินค้า</h3>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            <div className="relative group">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-orange-500 transition-colors" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหาเลขที่ใบเบิก / ชื่อลูกค้า..."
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
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">เลขที่ใบเบิก</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">วันที่เบิก</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">ลูกค้า</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">ยอดเงินรวม</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">สถานะ</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">จัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.customer.toLowerCase().includes(search.toLowerCase())).map((record) => (
                                    <tr key={record.id} className="hover:bg-orange-50/30 transition-colors group">
                                        <td className="px-8 py-6 text-sm font-black text-orange-600">
                                            {record.docNo}
                                        </td>
                                        <td className="px-8 py-6 text-sm font-bold text-gray-600">{record.date}</td>
                                        <td className="px-8 py-6 text-sm font-black text-gray-800">{record.customer}</td>
                                        <td className="px-8 py-6 text-right font-black text-gray-900">
                                            {record.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className="px-3 py-1.5 rounded-xl bg-orange-50 text-orange-600 text-[10px] font-black uppercase tracking-wider border border-orange-100 shadow-sm">
                                                {record.status}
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
                        <h2 className="text-2xl font-black text-gray-800">สร้างใบเบิกสินค้า (Picking Slip)</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em]">New Picking</span>
                            <div className="w-1 h-1 rounded-full bg-gray-300" />
                            <span className="text-xs font-bold text-gray-400">ระบุรายละเอียดการเบิกสินค้า</span>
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
                        onClick={submitWithdrawal}
                        className="flex items-center gap-3 px-10 py-3.5 bg-orange-600 text-white rounded-2xl text-sm font-black shadow-lg shadow-orange-600/20 hover:bg-orange-700 transition-all active:scale-95 group"
                    >
                        <TbCheck size={20} className="group-hover:scale-125 transition-transform" />
                        บันทึกใบเบิกสินค้า
                    </button>
                </div>
            </div>

            {/* Centered Main Form Card */}
            <div className="max-w-7xl mx-auto">
                <div className="bg-white rounded-[48px] border border-gray-100 shadow-2xl shadow-orange-900/5 overflow-hidden">
                    {/* View Selector Tabs */}
                    <div className="flex border-b border-gray-100 bg-gray-50/30">
                        <button 
                            onClick={() => setTab('info')}
                            className={`flex-1 py-6 flex items-center justify-center gap-3 text-sm font-black transition-all border-b-4 ${tab === 'info' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                        >
                            <TbFileText size={22} /> รายละเอียดหลัก (Document Info)
                        </button>
                        <button 
                            onClick={() => setTab('items')}
                            className={`flex-1 py-6 flex items-center justify-center gap-3 text-sm font-black transition-all border-b-4 ${tab === 'items' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                        >
                            <TbPackage size={22} /> รายการเบิกสินค้า (Items)
                        </button>
                    </div>

                    <div className="p-10">
                        {tab === 'info' ? (
                            <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                                    {/* Column 1: Core Details */}
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-1.5 h-5 bg-orange-500 rounded-full" />
                                            <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest">ข้อมูลเบื้องต้น</h4>
                                        </div>
                                        <div className="space-y-5">
                                            <FormInput label="สาขาที่เบิก" defaultValue="RT (สำนักงานใหญ่)" icon={TbSearch} />
                                            <FormInput label="วันที่เอกสาร" defaultValue="25/04/2026" icon={TbCalendar} />
                                            <FormInput label="เลขที่ใบเบิก (Auto)" defaultValue="01PK-260400266" readOnly />
                                        </div>
                                    </div>

                                    {/* Column 2: Customer & Sales */}
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-1.5 h-5 bg-blue-500 rounded-full" />
                                            <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest">ลูกค้าและพนักงาน</h4>
                                        </div>
                                        <div className="space-y-5">
                                            <FormInput label="รหัสลูกค้า" defaultValue="01ARS0010716" icon={TbUser} />
                                            <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                                                <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">ชื่อลูกค้า</p>
                                                <p className="text-sm font-black text-blue-700">นางสาว สมาภรณ์ วงศ์เจริญ</p>
                                            </div>
                                            <FormInput label="พนักงานขาย" defaultValue="SP137 (แอดมินระบบ)" icon={TbSearch} />
                                        </div>
                                    </div>

                                    {/* Column 3: Sale Settings */}
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-1.5 h-5 bg-emerald-500 rounded-full" />
                                            <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest">เงื่อนไขการเบิก</h4>
                                        </div>
                                        <div className="space-y-6">
                                            <div className="bg-gray-50/80 p-5 rounded-3xl border border-gray-100 space-y-4">
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-200 pb-2">ประเภทการขาย</p>
                                                <div className="flex items-center gap-8">
                                                    {['ขายปลีก', 'ขายส่ง'].map((type) => (
                                                        <label key={type} className="flex items-center gap-3 cursor-pointer group">
                                                            <input type="radio" name="saleType" defaultChecked={type === 'ขายปลีก'} className="w-5 h-5 text-orange-600" />
                                                            <span className="text-sm font-bold text-gray-600 group-hover:text-orange-600 transition-colors">{type}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 px-2">
                                                <input type="checkbox" defaultChecked className="w-5 h-5 rounded-lg border-gray-300 text-emerald-600 focus:ring-emerald-500/20 transition-all" />
                                                <span className="text-sm font-bold text-gray-500">ออกใบกำกับภาษีโดยอัตโนมัติ</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-12 pt-10 border-t border-gray-50">
                                    <div className="flex items-start gap-5">
                                        <div className="p-3 bg-gray-100 rounded-2xl text-gray-400">
                                            <TbSettings size={24} />
                                        </div>
                                        <div className="flex-1 space-y-3">
                                            <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">หมายเหตุ (Notes)</label>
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
                                            <TbPackage size={32} />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-black text-white">รายการเบิกสินค้าทั้งหมด</h4>
                                            <p className="text-gray-500 text-xs font-bold mt-1">กรุณาระบุรหัสสินค้าที่ต้องการเบิกจ่าย</p>
                                        </div>
                                    </div>
                                    <button className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-2xl font-black text-sm hover:bg-orange-700 transition-all active:scale-95">
                                        <TbPlus /> เพิ่มรายการ (F2)
                                    </button>
                                </div>

                                <div className="bg-white rounded-[40px] border border-gray-100 shadow-inner overflow-hidden flex-1 min-h-[400px]">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="bg-gray-50 border-b border-gray-100">
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center w-16">#</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">รหัสสินค้า / อะไหล่</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">ชื่อรายการ</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">จำนวน</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">ราคา/หน่วย</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">รวมเงิน</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center w-24">จัดการ</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {[...Array(6)].map((_, i) => (
                                                <tr key={i} className="border-b border-gray-50/50">
                                                    <td className="px-6 py-6 text-center text-sm font-bold text-gray-200">{i + 1}</td>
                                                    <td className="px-6 py-6"></td>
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
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">จำนวนรายการ</span>
                                            <span className="text-2xl font-black text-gray-800 tracking-tighter">0</span>
                                        </div>
                                        <div className="w-px h-10 bg-gray-200"></div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">มูลค่าสินค้ารวม</span>
                                            <span className="text-2xl font-black text-gray-800 tracking-tighter">฿0.00</span>
                                        </div>
                                    </div>
                                    <div className="bg-gray-900 px-8 py-4 rounded-3xl text-right">
                                        <span className="text-[10px] font-black text-orange-400 uppercase tracking-widest">ยอดเบิกสุทธิ (Grand Total)</span>
                                        <p className="text-3xl font-black text-orange-500 tracking-tighter mt-1">฿0.00</p>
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
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Picking Slip Management Module • Sunshine System</p>
            </div>
        </div>
    );
};

export default PremiumsWithdrawalPage;
