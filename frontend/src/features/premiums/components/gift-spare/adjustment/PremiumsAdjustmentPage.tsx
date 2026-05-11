/**
 * หน้า "บันทึกปรับปรุงยอดสินค้า" (Premiums Stock Adjustment Page)
 * ทำหน้าที่จัดการการปรับปรุงจำนวนสต๊อกสินค้าพรีเมียมและอะไหล่ให้ตรงกับความเป็นจริง (Manual Adjustment)
 * คุณสมบัติหลัก:
 * 1. บันทึกการปรับยอดสินค้าเพิ่ม/ลด (Add/Deduct Stock) พร้อมระบุเหตุผลในการปรับปรุง
 * 2. ระบบจัดการแท็บข้อมูล (Tab-based Form) แยกข้อมูลส่วนหัวและรายการสินค้าที่ปรับยอด
 * 3. ตรวจสอบมูลค่าการปรับปรุงสุทธิ (Net Adjustment Value) และพนักงานที่ทำรายการ
 * 4. ระบบค้นหาประวัติการปรับปรุงย้อนหลัง (Adjustment History) และสอบถามข้อมูล (Inquiry)
 * 5. ฟังก์ชันแสดงสถิติสรุป (Summary Cards) การปรับปรุงยอดในรอบเดือน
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
    TbInfoCircle,
    TbCalendar,
    TbUser,
    TbPackage,
    TbSettings,
    TbX
} from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop, SearchBar, StickyFormHeader, SummaryCard } from '../../../../stock/components';

const PremiumsAdjustmentPage = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    
    const [tab, setTab] = useState<'info' | 'items'>('info');
    const [search, setSearch] = useState('');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');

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
            <label className="text-base font-semibold text-gray-400 ml-1">{label}</label>
            <div className="relative group">
                <input 
                    type={type} 
                    value={value}
                    defaultValue={defaultValue}
                    readOnly={readOnly}
                    className={`text-base font-semibold w-full pl-4 ${Icon ? 'pr-10' : 'pr-4'} py-3 ${readOnly ? 'bg-gray-50/50 text-gray-500' : 'bg-white text-gray-800'} border border-gray-100 rounded-2xl shadow-sm focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all`}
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
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans">
                <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
                    
                    {/* Header Standard V4 */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                        <PageHeader 
                            icon={TbAdjustments} 
                            title="ปรับปรุงสต๊อกสินค้า" 
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'ปรับปรุงสต๊อกสินค้า', active: true }
                            ]} 
                        />
                        <button 
                            onClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                            className="flex items-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95"
                        >
                            <TbPlus size={22} /> สร้างใบปรับปรุงยอดใหม่
                        </button>
                    </div>

                    {/* Stats Grid Standard V4 */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <SummaryCard 
                            icon={TbHistory} 
                            label="ปรับปรุงเดือนนี้" 
                            value="14" 
                            unit="ครั้ง" 
                            color="blue" 
                        />
                        <SummaryCard 
                            icon={TbPackage} 
                            label="มูลค่าการปรับปรุง" 
                            value="12,450" 
                            unit="บาท" 
                            color="orange" 
                        />
                        <SummaryCard 
                            icon={TbUser} 
                            label="พนักงานที่ทำรายการ" 
                            value="4" 
                            unit="ท่าน" 
                            color="emerald" 
                        />
                    </div>

                    {/* History Table Standard V4 */}
                    <DashboardMainTable 
                        title="ประวัติการปรับปรุงสินค้า"
                        subtitle="Manual Stock Adjustment History"
                        icon={TbFileText}
                        data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()))}
                        columns={[
                            { 
                                header: 'เลขที่ใบปรับปรุง', 
                                key: 'docNo', 
                                className: 'text-orange-600 font-bold tracking-tight group-hover:underline',
                                width: '180px'
                            },
                            { header: 'วันที่', key: 'date', width: '140px' },
                            { header: 'พนักงาน', key: 'staff', width: '120px' },
                            { header: 'เหตุผลการปรับปรุง', key: 'reason' },
                            { 
                                header: 'มูลค่ารวม', 
                                render: (item: any) => item.totalValue.toLocaleString('th-TH', { minimumFractionDigits: 2 }),
                                align: 'right',
                                className: 'font-bold text-slate-900'
                            },
                            { 
                                header: 'สถานะ', 
                                render: (item: any) => (
                                    <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-bold uppercase tracking-wider border border-emerald-100 shadow-sm">
                                        {item.status}
                                    </span>
                                ),
                                align: 'center'
                            }
                        ]}
                        headerActions={
                            <div className="relative w-full md:w-96">
                                <SearchBar 
                                    value={search}
                                    onChange={(val) => setSearch(val)}
                                    placeholder="ค้นหาเลขที่เอกสาร..."
                                />
                            </div>
                        }
                        onRowClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    />
                </div>
                <ScrollToTop />
            </div>
        );
    }
    // --- VIEW: ENTRY (FORM) ---
    return (
        <>
        <div className="bg-[#f8fafc] min-h-screen font-sans">
            {/* 📍 Sticky Header Standard V4 */}
            <StickyFormHeader 
                title="บันทึกการปรับปรุงสินค้า (Stock Adjustment)"
                icon={TbAdjustments}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ปรับปรุงสต๊อกสินค้า', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={submitAdjustment}
                onInquiry={() => setShowInquiryModal(true)}
                onExit={() => setView('list')}
                onNew={() => {}} 
                recorderName="SP137 (แอดมิน)"
                recordDate="24 เม.ย. 2569"
                docNo="AJ-2404XXXX"
                docLabel="เลขที่ใบปรับปรุง"
                topOffset="top-[64px]"
            />

            <div className="max-w-[1600px] mx-auto p-10 space-y-10 flex flex-col">

            {/* Centered Main Form Card */}
            <div className="max-w-7xl mx-auto">
                <div className="bg-white rounded-[48px] border border-gray-100 shadow-2xl shadow-primary-900/5 overflow-hidden">
                    {/* View Selector Tabs */}
                    <div className="flex border-b border-gray-100 bg-gray-50/30">
                        <button 
                            onClick={() => {
                                setTab('info');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`flex-1 py-6 flex items-center justify-center gap-3 text-base font-semibold transition-all border-b-4 ${tab === 'info' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                        >
                            <TbFileText size={22} /> ข้อมูลหัวเอกสาร
                        </button>
                        <button 
                            onClick={() => {
                                setTab('items');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`flex-1 py-6 flex items-center justify-center gap-3 text-base font-semibold transition-all border-b-4 ${tab === 'items' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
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
                                            <h4 className="text-xl font-semibold text-gray-800">ข้อมูลสาขา</h4>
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
                                            <h4 className="text-xl font-semibold text-gray-800">รายละเอียดเวลา</h4>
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
                                            <h4 className="text-xl font-semibold text-gray-800">เลขที่เอกสาร</h4>
                                        </div>
                                        <div className="space-y-5">
                                            <FormInput label="เลขที่ใบปรับปรุง (Auto)" defaultValue="01AJ-151100008" readOnly />
                                            <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 flex items-center gap-3">
                                                <TbAlertCircle className="text-rose-500" size={24} />
                                                <p className="text-sm font-semibold text-rose-700 leading-tight">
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
                                            <label className="text-base font-semibold text-gray-400 ml-1">สาเหตุการปรับปรุง (Reason)</label>
                                            <textarea className="text-base font-semibold w-full h-32 px-6 py-4 bg-gray-50/50 border border-gray-100 rounded-[32px] text-gray-700 outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all resize-none shadow-inner" placeholder="ระบุเหตุผลในการปรับสต๊อกครั้งนี้..."></textarea>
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
                                            <h4 className="text-xl font-semibold text-white">รายการสินค้าที่ปรับยอด</h4>
                                            <div className="flex items-center gap-3">
                                                <div className="relative">
                                                    <input type="text" placeholder="ค้นหารหัสสินค้า / Partno..." className="pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-base font-semibold outline-none focus:border-orange-500 w-64" />
                                                    <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <button className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-2xl text-base font-semibold hover:bg-orange-700 transition-all active:scale-95 shadow-lg shadow-orange-600/20">
                                        <TbPlus /> เพิ่มรายการใหม่
                                    </button>
                                </div>

                                <div className="bg-white rounded-[40px] border border-gray-100 shadow-inner overflow-hidden flex-1 min-h-[400px]">
                                    <table className="w-full">
                                        <thead className="text-sm font-semibold">
                                            <tr className="bg-gray-50 border-b border-gray-100">
                                                <th className="px-6 py-5 text-gray-400 text-center w-16">#</th>
                                                <th className="px-6 py-5 text-gray-400">รหัสสินค้า / รายการ</th>
                                                <th className="px-6 py-5 text-gray-400 text-center">จำนวนปรับ (+/-)</th>
                                                <th className="px-6 py-5 text-gray-400 text-right">ต้นทุน/หน่วย</th>
                                                <th className="px-6 py-5 text-gray-400 text-right">มูลค่ารวม</th>
                                                <th className="px-6 py-5 text-gray-400 text-center w-24">จัดการ</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm font-semibold">
                                            <tr className="border-b border-gray-50/50">
                                                <td className="px-6 py-6 text-center text-gray-300">1</td>
                                                <td className="px-6 py-6">
                                                    <p className="text-gray-800">941081681400</p>
                                                    <p className="text-gray-400">ยางนอก(80/90-16)</p>
                                                </td>
                                                <td className="px-6 py-6 text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <input type="text" defaultValue="1.00" className="w-20 px-3 py-2 bg-gray-50 border border-gray-100 rounded-xl text-center text-orange-600 outline-none focus:bg-white" />
                                                        <span className="text-gray-400">PCS</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-6 text-right text-gray-400">542.03</td>
                                                <td className="px-6 py-6 text-right text-gray-900">542.03</td>
                                                <td className="px-6 py-6 text-center">
                                                    <button className="p-2 text-gray-300 hover:text-rose-500 transition-all">
                                                        <TbTrash size={20} />
                                                    </button>
                                                </td>
                                            </tr>
                                            {[...Array(5)].map((_, i) => (
                                                <tr key={i} className="border-b border-gray-50/50">
                                                    <td className="px-6 py-6 text-center text-gray-100">{i + 2}</td>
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
                                            <span className="text-sm font-semibold text-gray-400">รายการที่ปรับ</span>
                                            <span className="text-2xl font-bold text-gray-800">1 รายการ</span>
                                        </div>
                                        <div className="w-px h-10 bg-gray-200"></div>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-semibold text-gray-400">มูลค่าสินค้ารวม</span>
                                            <span className="text-2xl font-bold text-gray-800">฿542.03</span>
                                        </div>
                                    </div>
                                    <div className="bg-gray-900 px-8 py-4 rounded-3xl text-right">
                                        <span className="text-sm font-semibold text-emerald-400">มูลค่าการปรับปรุงสุทธิ</span>
                                        <p className="text-2xl font-bold text-emerald-500 mt-1">฿542.03</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>

            {/* Footer Tag */}
            <div className="max-w-7xl mx-auto mt-8 flex items-center justify-center gap-3 opacity-30">
                <TbSettings className="text-gray-400" />
                <p className="text-sm font-semibold text-gray-400">Stock Adjustment Engine • Sunshine System</p>
            </div>
        </div>

        {/* Inquiry Modal */}
        {showInquiryModal && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-8">
                <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                    {/* Dark Header */}
                    <div className="flex items-center justify-between px-8 py-6 bg-[#1a1a1a]">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-orange-500/40">
                                <TbSearch size={22} className="text-orange-500" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white tracking-tight">สอบถามใบปรับปรุงยอดสต๊อก</h3>
                                <p className="text-[11px] text-slate-400 mt-0.5">กรอกเงื่อนไข ค้นหา แล้วเลือกข้อมูลที่ต้องการ</p>
                            </div>
                        </div>
                        <button onClick={() => setShowInquiryModal(false)} className="text-slate-400 hover:text-white transition-colors p-1">
                            <TbX size={22} />
                        </button>
                    </div>
                    {/* Orange top-border line */}
                    <div className="h-[3px] bg-orange-500" />

                    <div className="p-0 bg-white text-left">
                        {/* Search Row */}
                        <div className="flex items-center gap-4 px-8 py-6 border-b border-slate-100">
                            <span className="text-sm font-bold text-slate-500 shrink-0">ค้นหาตาม</span>
                            <select 
                                className="h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm min-w-[200px]"
                                value={inquirySearchType}
                                onChange={(e) => setInquirySearchType(e.target.value)}
                            >
                                <option value="docNo">เลขที่เอกสาร</option>
                                <option value="date">วันที่ทำรายการ</option>
                                <option value="staff">พนักงาน</option>
                                <option value="reason">เหตุผล</option>
                            </select>
                            <div className="flex-1 relative">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                <input 
                                    autoFocus
                                    className="w-full h-11 pl-12 pr-4 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" 
                                    placeholder="พิมพ์คำค้นหา..." 
                                    value={inquirySearch}
                                    onChange={(e) => setInquirySearch(e.target.value)}
                                />
                            </div>
                            <button className="h-11 px-10 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all flex items-center gap-3">
                                <TbSearch size={20} /> ค้นหา
                            </button>
                        </div>

                        <div className="overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-white text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                                    <tr className="divide-x divide-slate-50">
                                        <th className="px-6 py-6 w-20 text-center">ลำดับ</th>
                                        <th className={`px-6 py-6 ${inquirySearchType === 'docNo' ? 'bg-orange-50/60 text-orange-600' : ''}`}>เลขที่เอกสาร</th>
                                        <th className={`px-6 py-6 ${inquirySearchType === 'date' ? 'bg-orange-50/60 text-orange-600' : ''}`}>วันที่ทำรายการ</th>
                                        <th className={`px-6 py-6 ${inquirySearchType === 'staff' ? 'bg-orange-50/60 text-orange-600' : ''}`}>พนักงาน</th>
                                        <th className={`px-6 py-6 ${inquirySearchType === 'reason' ? 'bg-orange-50/60 text-orange-600' : ''}`}>เหตุผล</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                    {records.filter(r => 
                                        r.docNo.toLowerCase().includes(inquirySearch.toLowerCase()) || 
                                        r.staff.toLowerCase().includes(inquirySearch.toLowerCase()) ||
                                        r.reason.toLowerCase().includes(inquirySearch.toLowerCase())
                                    ).map((p, index) => (
                                        <tr 
                                            key={index} 
                                            className="hover:bg-slate-50 transition-colors cursor-pointer group divide-x divide-slate-50" 
                                            onDoubleClick={() => {
                                                setShowInquiryModal(false);
                                            }}
                                        >
                                            <td className="px-6 py-5 text-center text-slate-400">{index + 1}</td>
                                            <td className={`px-6 py-5 font-bold ${inquirySearchType === 'docNo' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{p.docNo}</td>
                                            <td className={`px-6 py-5 font-medium ${inquirySearchType === 'date' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-500'}`}>{p.date}</td>
                                            <td className={`px-6 py-5 font-bold ${inquirySearchType === 'staff' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{p.staff}</td>
                                            <td className={`px-6 py-5 font-bold ${inquirySearchType === 'reason' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{p.reason}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex justify-between items-center px-10 py-6 border-t border-slate-100 bg-white">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em]">
                                {records.length} รายการ — <span className="text-slate-500 italic">ดับเบิลคลิกเพื่อเลือก</span>
                            </span>
                            <div className="flex gap-4">
                                <button onClick={() => setShowInquiryModal(false)} className="px-8 py-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest">ยกเลิก</button>
                                <button 
                                    onClick={() => setShowInquiryModal(false)}
                                    className="px-12 py-4 bg-orange-100 text-orange-600 rounded-[20px] text-xs font-bold uppercase tracking-[0.2em] hover:bg-orange-200 transition-all active:scale-95 shadow-sm"
                                >
                                    ตกลง
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}
        </>
    );
};

export default PremiumsAdjustmentPage;
