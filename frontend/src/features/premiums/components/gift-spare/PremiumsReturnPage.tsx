/**
 * หน้า "บันทึกคืนสินค้า / เปลี่ยนสินค้า" (Premiums Return & Exchange)
 * ทำหน้าที่:
 * 1. บันทึกการคืนสินค้าจากลูกค้า หรือการคืนสินค้ากลับเข้าสต๊อกกลาง
 * 2. จัดการการเปลี่ยนรายการสินค้า (Exchange) ในกรณีที่สินค้าเดิมชำรุดหรือต้องการเปลี่ยนแบบ
 * 3. ติดตามสถานะการคืนเงินหรือการหักลบยอดตามประเภทการคืน
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbArrowBackUp, 
    TbExchange, 
    TbTrendingDown, 
    TbPlus, 
    TbSearch, 
    TbFileText, 
    TbHistory,
    TbArrowLeft,
    TbCheck,
    TbTrash,
    TbPrinter,
    TbDownload,
    TbCalendar,
    TbUser,
    TbReceipt,
    TbSettings,
    TbChevronDown,
    TbInfoCircle,
    TbBox
} from 'react-icons/tb';
import { FaTimes, FaArrowUp } from 'react-icons/fa';
import * as XLSX from 'xlsx';

const PremiumsReturnPage = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [entryType, setEntryType] = useState<'return' | 'exchange' | 'depreciation' | 'customer-return'>('return');
    
    const [records, setRecords] = useState<any[]>([
        { id: 1, docNo: 'RT-26040001', date: '24/04/2026', itemCode: '61100-K2J-TH0ZB', itemName: 'บังโคลนหน้า แดง', invoiceNo: 'INV-9714853N', invoiceQty: 10.00, returnQty: 1.00, amount: 1200.00, recordedBy: 'SP137', status: 'เรียบร้อย' },
        { id: 2, docNo: 'RT-26040002', date: '23/04/2026', itemCode: '64330-K58-TC0ZD', itemName: 'ฝาครอบข้าง ซ้าย', invoiceNo: 'INV-9714854N', invoiceQty: 50.00, returnQty: 2.00, amount: 251.50, recordedBy: 'SP042', status: 'เรียบร้อย' },
    ]);
    const [search, setSearch] = useState('');
    const [tab, setTab] = useState<'info' | 'items'>('info');

    const submitRecord = () => {
        void Swal.fire({
            title: 'บันทึกสำเร็จ!',
            text: 'รายการส่งคืน/เปลี่ยนสินค้าถูกบันทึกเรียบร้อยแล้ว',
            icon: 'success',
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ตกลง'
        });
        setView('list');
    };

    const handleActionClick = (type: 'return' | 'exchange' | 'depreciation' | 'customer-return') => {
        setEntryType(type);
        setView('entry');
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
                        <div className="p-4 bg-primary-600 text-white rounded-[24px] shadow-xl shadow-primary-600/20 rotate-3">
                            <TbArrowBackUp size={36} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-gray-800 tracking-tight">คืนสินค้า / เปลี่ยนสินค้า</h1>
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mt-1">Returns & Exchanges Center</p>
                        </div>
                    </div>
                </div>

                {/* Quick Actions Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { type: 'customer-return', label: 'รับคืนจากลูกค้า', icon: TbArrowBackUp, desc: 'อุปกรณ์/ของแถม (ลูกค้าคืน)', color: 'border-orange-100 bg-orange-50/50 text-orange-600' },
                        { type: 'return', label: 'ส่งคืนสต็อก', icon: FaArrowUp, desc: 'ส่งคืนผู้จำหน่าย/คลังกลาง', color: 'border-blue-100 bg-blue-50/50 text-blue-600' },
                        { type: 'exchange', label: 'เปลี่ยนสินค้า', icon: TbExchange, desc: 'เปลี่ยนตัวใหม่ทดแทน', color: 'border-emerald-100 bg-emerald-50/50 text-emerald-600' },
                        { type: 'depreciation', label: 'บันทึกเสื่อมสภาพ', icon: TbTrendingDown, desc: 'ปรับมูลค่าตามสภาพสินค้า', color: 'border-amber-100 bg-amber-50/50 text-amber-600' },
                    ].map((act, i) => (
                        <button 
                            key={i}
                            onClick={() => handleActionClick(act.type as any)}
                            className={`text-left rounded-[32px] border ${act.color} p-6 hover:shadow-xl hover:-translate-y-1 transition-all active:scale-95 group relative overflow-hidden`}
                        >
                            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                                <act.icon size={100} />
                            </div>
                            <div className="flex items-center gap-4 mb-3">
                                <div className="p-3 bg-white rounded-2xl shadow-sm">
                                    <act.icon size={22} />
                                </div>
                                <h4 className="font-black text-lg text-gray-800">{act.label}</h4>
                            </div>
                            <p className="text-xs font-bold opacity-70 leading-relaxed text-gray-500">{act.desc}</p>
                        </button>
                    ))}
                </div>

                {/* Main Table Card */}
                <section className="bg-white rounded-[40px] border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-8 bg-orange-500 rounded-full" />
                            <h3 className="text-xl font-black text-gray-800">ประวัติการทำรายการ</h3>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            <div className="relative group">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-orange-500 transition-colors" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหาเลขที่เอกสาร / รหัสสินค้า..."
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
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">เลขที่ใบรับคืน</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">รายการสินค้า</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">เลขที่ Invoice</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">จน.ส่งคืน</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">รวมราคา</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">จัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-sm">
                                {records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.itemCode.toLowerCase().includes(search.toLowerCase())).map((record) => (
                                    <tr key={record.id} className="hover:bg-primary-50/30 transition-colors group">
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-black text-orange-600">{record.docNo}</span>
                                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">{record.date}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 group-hover:bg-white group-hover:text-orange-500 transition-all">
                                                    <TbBox size={20} />
                                                </div>
                                                <div>
                                                    <p className="font-black text-gray-800">{record.itemCode}</p>
                                                    <p className="text-[11px] font-bold text-gray-400">{record.itemName}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-sm font-black text-blue-600">{record.invoiceNo}</td>
                                        <td className="px-8 py-6 text-right font-black text-gray-900 text-lg">{record.returnQty}</td>
                                        <td className="px-8 py-6 text-right font-black text-gray-900">
                                            {record.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button className="p-2.5 hover:bg-white hover:shadow-md rounded-xl text-gray-300 hover:text-primary-600 transition-all">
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
                        <h2 className="text-2xl font-black text-gray-800">
                            {entryType === 'customer-return' ? 'รับคืนสินค้าจากลูกค้า' : 'บันทึกส่งของคืน / เปลี่ยนสินค้า'}
                        </h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em]">Transaction Entry</span>
                            <div className="w-1 h-1 rounded-full bg-gray-300" />
                            <span className="text-xs font-bold text-gray-400">ระบุรายละเอียดการส่งคืนสินค้า</span>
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
                        onClick={submitRecord}
                        className="flex items-center gap-3 px-10 py-3.5 bg-primary-600 text-white rounded-2xl text-sm font-black shadow-lg shadow-primary-600/20 hover:bg-primary-700 transition-all active:scale-95 group"
                    >
                        <TbCheck size={20} className="group-hover:scale-125 transition-transform" />
                        บันทึกรายการ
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
                            className={`flex-1 py-6 flex items-center justify-center gap-3 text-sm font-black transition-all border-b-4 ${tab === 'info' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                        >
                            <TbFileText size={22} /> รายละเอียดเอกสาร
                        </button>
                        <button 
                            onClick={() => setTab('items')}
                            className={`flex-1 py-6 flex items-center justify-center gap-3 text-sm font-black transition-all border-b-4 ${tab === 'items' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                        >
                            <TbBox size={22} /> รายการคืนสินค้า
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
                                            <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest">ข้อมูลพื้นฐาน</h4>
                                        </div>
                                        <div className="space-y-5">
                                            <FormInput label="สาขาที่รับคืน" defaultValue="01 (สำนักงานใหญ่)" icon={TbSearch} />
                                            <FormInput label="วันที่บันทึก" defaultValue="25/04/2026" icon={TbCalendar} />
                                            <FormInput label="เลขที่ใบรับคืน (Auto)" defaultValue="01CG-240400002" readOnly />
                                        </div>
                                    </div>

                                    {/* Column 2 */}
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-1.5 h-5 bg-blue-500 rounded-full" />
                                            <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest">การอ้างอิง</h4>
                                        </div>
                                        <div className="space-y-5">
                                            <FormInput label="อ้างถึงเลขที่ใบเบิก/สัญญา" defaultValue="01SC-240400028" icon={TbSearch} />
                                            <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                                                <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">ชื่อลูกค้า</p>
                                                <p className="text-sm font-black text-blue-700">นางสาว สุดารัตน์ จำปารา</p>
                                            </div>
                                            <FormInput label="พนักงานรับคืน" defaultValue="SP130" icon={TbUser} />
                                        </div>
                                    </div>

                                    {/* Column 3 */}
                                    <div className="space-y-8">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-1.5 h-5 bg-emerald-500 rounded-full" />
                                            <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest">การเงิน</h4>
                                        </div>
                                        <div className="space-y-6">
                                            <div className="bg-gray-50/80 p-5 rounded-3xl border border-gray-100 space-y-4">
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-200 pb-2">การป้อนจำนวนเงิน</p>
                                                <div className="flex items-center gap-8">
                                                    {['รวม VAT', 'แยก VAT'].map((type) => (
                                                        <label key={type} className="flex items-center gap-3 cursor-pointer group">
                                                            <input type="radio" name="vatType" defaultChecked={type === 'แยก VAT'} className="w-5 h-5 text-orange-600" />
                                                            <span className="text-sm font-bold text-gray-600 group-hover:text-orange-600 transition-colors">{type}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                            <FormInput label="อัตราภาษี (%)" defaultValue="7.00" />
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-10 border-t border-gray-50">
                                    <div className="flex items-start gap-5">
                                        <div className="p-3 bg-gray-100 rounded-2xl text-gray-400">
                                            <TbInfoCircle size={24} />
                                        </div>
                                        <div className="flex-1 space-y-3">
                                            <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">สาเหตุการรับคืน / หมายเหตุ</label>
                                            <textarea className="w-full h-32 px-6 py-4 bg-gray-50/50 border border-gray-100 rounded-[32px] text-sm font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all resize-none shadow-inner" placeholder="ระบุเหตุผลในการรับคืนหรือเปลี่ยนสินค้า..."></textarea>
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
                                            <h4 className="text-xl font-black text-white">รายการสินค้าที่รับคืน</h4>
                                            <p className="text-gray-500 text-xs font-bold mt-1">ระบุจำนวนสินค้าที่ต้องการรับคืนหรือส่งคืนสต็อก</p>
                                        </div>
                                    </div>
                                    <button className="flex items-center gap-2 px-6 py-3 bg-white/10 text-white border border-white/10 rounded-2xl font-black text-sm hover:bg-white/20 transition-all active:scale-95">
                                        <TbPlus /> ดึงรายการจากใบเบิก
                                    </button>
                                </div>

                                <div className="bg-white rounded-[40px] border border-gray-100 shadow-inner overflow-hidden flex-1 min-h-[400px]">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="bg-gray-50 border-b border-gray-100">
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center w-16">#</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">รหัสอุปกรณ์ / ชื่อรายการ</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">แถม</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">จำนวนเบิก</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">จำนวนคืน</th>
                                                <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center w-24">จัดการ</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr className="border-b border-gray-50/50">
                                                <td className="px-6 py-6 text-center text-sm font-black text-gray-300">1</td>
                                                <td className="px-6 py-6">
                                                    <p className="text-sm font-black text-gray-800">907911FAZZIO</p>
                                                    <p className="text-[11px] font-bold text-gray-400">หมวกกันน็อก FAZZIO</p>
                                                </td>
                                                <td className="px-6 py-6 text-center">
                                                    <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase border border-emerald-100">YES</span>
                                                </td>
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
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">รวมจำนวนคืน</span>
                                            <span className="text-2xl font-black text-gray-800 tracking-tighter">1.00</span>
                                        </div>
                                        <div className="w-px h-10 bg-gray-200"></div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">มูลค่ารวม</span>
                                            <span className="text-2xl font-black text-gray-800 tracking-tighter">฿1,200.00</span>
                                        </div>
                                    </div>
                                    <div className="bg-gray-900 px-8 py-4 rounded-3xl text-right">
                                        <span className="text-[10px] font-black text-orange-400 uppercase tracking-widest">ยอดสุทธิรวมภาษี</span>
                                        <p className="text-3xl font-black text-orange-500 tracking-tighter mt-1">฿1,284.00</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Footer Tag */}
            <div className="max-w-7xl mx-auto mt-8 flex items-center justify-center gap-3 opacity-30">
                <TbSettings className="text-gray-400 animate-spin-slow" />
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Returns & Exchange Module • Sunshine System</p>
            </div>
        </div>
    );
};

export default PremiumsReturnPage;
