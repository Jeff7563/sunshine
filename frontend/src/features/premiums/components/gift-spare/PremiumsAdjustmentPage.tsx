/**
 * หน้า "บันทึกปรับปรุงยอดสินค้า" (Premiums Stock Adjustment)
 * ทำหน้าที่:
 * 1. ปรับปรุงจำนวนสต๊อกสินค้าของแถม/อะไหล่ (เพิ่ม/ลด) ในกรณีพิเศษ เช่น ของหาย หรือพบสินค้าเกิน
 * 2. บันทึกเหตุผลการปรับปรุงและพนักงานที่รับผิดชอบ
 * 3. แสดงประวัติการปรับปรุงสต๊อกย้อนหลัง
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
    TbArrowLeft,
    TbCheck,
    TbInfoCircle,
    TbCalendar,
    TbUser,
    TbPackage,
    TbSettings,
    TbDownload,
    TbPrinter
} from 'react-icons/tb';

const PremiumsAdjustmentPage = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    
    const [tab, setTab] = useState<'info' | 'items'>('info');
    const [search, setSearch] = useState('');
    const records = [
        { id: 1, docNo: 'AJ-24040001', date: '24/04/2026', staff: 'C0151', reason: 'ตรวจนับสต๊อกประจำปี', totalValue: 542.03, status: 'บันทึกแล้ว' },
        { id: 2, docNo: 'AJ-24040002', date: '23/04/2026', staff: 'SP130', reason: 'สินค้าชำรุดจากการขนย้าย', totalValue: 1250.00, status: 'บันทึกแล้ว' },
    ];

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
                void Swal.fire({
                    title: 'สำเร็จ!',
                    text: 'บันทึกการปรับปรุงสินค้าเรียบร้อยแล้ว',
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
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">{label}</label>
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
                        <div className="p-4 bg-orange-600 text-white rounded-[24px] shadow-xl shadow-orange-600/20 -rotate-3">
                            <TbAdjustments size={36} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800 tracking-normal">ปรับปรุงสต๊อกสินค้า</h1>
                            <p className="text-sm font-semibold text-gray-400 uppercase tracking-widest mt-1">Manual Inventory Adjustment</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => setView('entry')}
                            className="flex items-center gap-3 px-8 py-4 bg-gray-900 text-white rounded-[20px] font-bold shadow-lg shadow-gray-200 hover:bg-black transition-all active:scale-95 group tracking-wide"
                        >
                            <TbPlus size={24} className="group-hover:rotate-90 transition-transform duration-300" />
                            สร้างใบปรับปรุงยอดใหม่
                        </button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        { label: 'ปรับปรุงเดือนนี้', value: '14 ครั้ง', icon: TbHistory, color: 'text-blue-600', bg: 'bg-blue-50' },
                        { label: 'มูลค่าการปรับปรุง', value: '฿12,450', icon: TbPackage, color: 'text-orange-600', bg: 'bg-orange-50' },
                        { label: 'พนักงานที่ทำรายการ', value: '4 ท่าน', icon: TbUser, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex items-center gap-5">
                            <div className={`p-4 ${stat.bg} ${stat.color} rounded-2xl`}>
                                <stat.icon size={28} />
                            </div>
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
                                <p className="text-2xl font-bold text-gray-800 mt-1 tracking-normal">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Content Table */}
                <section className="bg-white rounded-[40px] border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-8 bg-orange-500 rounded-full" />
                            <h3 className="text-xl font-bold text-gray-800 tracking-normal">ประวัติการปรับปรุงสินค้า</h3>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            <div className="relative group">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-orange-500 transition-colors" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหาเลขที่เอกสาร..."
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
                                    <th className="px-8 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest">เลขที่ใบปรับปรุง</th>
                                    <th className="px-8 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest">วันที่</th>
                                    <th className="px-8 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest">ผู้บันทึก</th>
                                    <th className="px-8 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest">สาเหตุการปรับปรุง</th>
                                    <th className="px-8 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest text-right">รวมมูลค่า</th>
                                    <th className="px-8 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest text-center">จัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase())).map((record) => (
                                    <tr key={record.id} className="hover:bg-orange-50/30 transition-colors group">
                                        <td className="px-8 py-6">
                                            <span className="text-sm font-bold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-100 tracking-wide">
                                                {record.docNo}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-sm font-semibold text-gray-500 tracking-wide">{record.date}</td>
                                        <td className="px-8 py-6">
                                            <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-[10px] font-bold border border-gray-200 tracking-widest">
                                                {record.staff}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-sm font-semibold text-gray-500 max-w-xs truncate tracking-wide">{record.reason}</td>
                                        <td className="px-8 py-6 text-right font-bold text-gray-900 tracking-wide">
                                            {record.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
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
                        <h2 className="text-2xl font-bold text-gray-800 tracking-normal">บันทึกการปรับปรุงสินค้า</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest">Stock Adjustment</span>
                            <div className="w-1 h-1 rounded-full bg-gray-300" />
                            <span className="text-xs font-semibold text-gray-400 tracking-wide">ระบุรายการเพิ่ม/ลดยอดสต๊อก</span>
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
                        onClick={submitAdjustment}
                        className="flex items-center gap-3 px-10 py-3.5 bg-gray-900 text-white rounded-2xl text-sm font-bold shadow-lg shadow-gray-200 hover:bg-black transition-all active:scale-95 group tracking-wide"
                    >
                        <TbCheck size={20} className="group-hover:scale-125 transition-transform" />
                        ยืนยันบันทึกรายการ
                    </button>
                </div>
            </div>

            {/* Centered Main Form Card */}
            <div className="max-w-7xl mx-auto">
                <div className="bg-white rounded-[48px] border border-gray-100 shadow-2xl shadow-primary-900/5 overflow-hidden">
                    {/* View Selector Tabs */}
                    <div className="flex border-b border-gray-100 bg-gray-50/30">
                        <button 
                            onClick={() => setTab('info')}
                            className={`flex-1 py-6 flex items-center justify-center gap-3 text-sm font-bold transition-all border-b-4 tracking-wide ${tab === 'info' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                        >
                            <TbFileText size={22} /> ข้อมูลหัวเอกสาร
                        </button>
                        <button 
                            onClick={() => setTab('items')}
                            className={`flex-1 py-6 flex items-center justify-center gap-3 text-sm font-bold transition-all border-b-4 tracking-wide ${tab === 'items' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                        >
                            <TbPackage size={22} /> รายการปรับยอด
                        </button>
                    </div>

                    <div className="p-10">
                        {tab === 'info' ? (
                            <div className="animate-in fade-in slide-in-from-left-4 duration-500 space-y-12">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                                    {/* Column 1 */}
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-1.5 h-5 bg-orange-500 rounded-full" />
                                            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-widest">ข้อมูลสาขา</h4>
                                        </div>
                                        <div className="space-y-5">
                                            <FormInput label="รหัสสาขา" defaultValue="01 (สำนักงานใหญ่)" icon={TbSearch} />
                                            <FormInput label="รหัสพนักงาน" defaultValue="C0151 (สาวิตรี มาลจบ)" icon={TbUser} />
                                        </div>
                                    </div>

                                    {/* Column 2 */}
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-1.5 h-5 bg-blue-500 rounded-full" />
                                            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-widest">รายละเอียดเวลา</h4>
                                        </div>
                                        <div className="space-y-5">
                                            <FormInput label="วันที่ปรับปรุง" defaultValue="25/04/2026" icon={TbCalendar} />
                                            <FormInput label="เวลาที่ทำรายการ" defaultValue="11:45:00" readOnly />
                                        </div>
                                    </div>

                                    {/* Column 3 */}
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-1.5 h-5 bg-rose-500 rounded-full" />
                                            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-widest">เลขที่เอกสาร</h4>
                                        </div>
                                        <div className="space-y-5">
                                            <FormInput label="เลขที่ใบปรับปรุง (Auto)" defaultValue="01AJ-151100008" readOnly />
                                            <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 flex items-center gap-3">
                                                <TbAlertCircle className="text-rose-500" size={24} />
                                                <p className="text-[11px] font-bold text-rose-700 leading-tight">
                                                    * ระบบจะทำการปรับสต๊อกทันทีหลังบันทึก
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-10 border-t border-gray-50 space-y-4">
                                    <div className="flex items-start gap-5">
                                        <div className="p-3 bg-gray-100 rounded-2xl text-gray-400">
                                            <TbInfoCircle size={24} />
                                        </div>
                                        <div className="flex-1 space-y-3">
                                            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">สาเหตุการปรับปรุง (Reason)</label>
                                            <textarea className="w-full h-32 px-6 py-4 bg-gray-50/50 border border-gray-100 rounded-[32px] text-sm font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all resize-none shadow-inner tracking-wide" placeholder="ระบุเหตุผลในการปรับสต๊อกครั้งนี้..."></textarea>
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
                                        <div className="space-y-1">
                                            <h4 className="text-xl font-bold text-white tracking-normal">รายการสินค้าที่ปรับยอด</h4>
                                            <div className="flex items-center gap-3">
                                                <div className="relative">
                                                    <input type="text" placeholder="ค้นหารหัสสินค้า / Partno..." className="pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-xs font-semibold outline-none focus:border-orange-500 w-64 tracking-wide" />
                                                    <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <button className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all active:scale-95 shadow-lg shadow-orange-600/20 tracking-wide">
                                        <TbPlus /> เพิ่มรายการใหม่
                                    </button>
                                </div>

                                <div className="bg-white rounded-[40px] border border-gray-100 shadow-inner overflow-hidden flex-1 min-h-[400px]">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="bg-gray-50 border-b border-gray-100">
                                                <th className="px-6 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center w-16">#</th>
                                                <th className="px-6 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest">รหัสสินค้า / รายการ</th>
                                                <th className="px-6 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">จำนวนปรับ (+/-)</th>
                                                <th className="px-6 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">ต้นทุน/หน่วย</th>
                                                <th className="px-6 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">มูลค่ารวม</th>
                                                <th className="px-6 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center w-24">จัดการ</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr className="border-b border-gray-50/50">
                                                <td className="px-6 py-6 text-center text-sm font-bold text-gray-300">1</td>
                                                <td className="px-6 py-6">
                                                    <p className="text-sm font-bold text-gray-800 tracking-normal">941081681400</p>
                                                    <p className="text-[11px] font-semibold text-gray-400 tracking-wide">ยางนอก(80/90-16)</p>
                                                </td>
                                                <td className="px-6 py-6 text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <input type="text" defaultValue="1.00" className="w-20 px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-center font-bold text-orange-600 outline-none focus:bg-white tracking-normal" />
                                                        <span className="text-[10px] font-bold text-gray-400 tracking-widest">PCS</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-6 text-right font-semibold text-gray-400 tracking-wide">542.03</td>
                                                <td className="px-6 py-6 text-right font-bold text-gray-900 tracking-normal">542.03</td>
                                                <td className="px-6 py-6 text-center">
                                                    <button className="p-2 text-gray-300 hover:text-rose-500 transition-all">
                                                        <TbTrash size={20} />
                                                    </button>
                                                </td>
                                            </tr>
                                            {[...Array(5)].map((_, i) => (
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

                                {/* Summary Section */}
                                <div className="bg-gray-50 p-6 rounded-[32px] border border-gray-100 flex flex-wrap items-center justify-between gap-6">
                                    <div className="flex items-center gap-8">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">รายการที่ปรับ</span>
                                            <span className="text-2xl font-bold text-gray-800 tracking-normal">1 รายการ</span>
                                        </div>
                                        <div className="w-px h-10 bg-gray-200"></div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">มูลค่าสินค้ารวม</span>
                                            <span className="text-2xl font-bold text-gray-800 tracking-normal">฿542.03</span>
                                        </div>
                                    </div>
                                    <div className="bg-gray-900 px-8 py-4 rounded-3xl text-right">
                                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">มูลค่าการปรับปรุงสุทธิ</span>
                                        <p className="text-3xl font-bold text-emerald-500 tracking-normal mt-1">฿542.03</p>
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
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Stock Adjustment Engine • Sunshine System</p>
            </div>
        </div>
    );
};

export default PremiumsAdjustmentPage;
