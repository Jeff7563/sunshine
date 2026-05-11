/**
 * หน้า "บันทึกคืนสินค้า / เปลี่ยนสินค้า" (Premiums Return & Exchange Page)
 * ทำหน้าที่จัดการการรับคืนสินค้าพรีเมียมจากลูกค้า หรือการเปลี่ยนสินค้าในกรณีชำรุดหรือผิดพลาด
 * คุณสมบัติหลัก:
 * 1. บันทึกการรับคืนสินค้า (Customer Return) พร้อมระบุสาเหตุและสภาพสินค้า
 * 2. ระบบค้นหาและอ้างอิงใบกำกับภาษี/ใบเบิก (Reference Lookup) เพื่อดึงรายการสินค้า
 * 3. จัดการรายการคืนสินค้า (Return Items) พร้อมระบุคลังสินค้าที่จะนำเข้าสต็อก
 * 4. ระบบจัดการแท็บข้อมูล (Tab-based Form) แยกข้อมูลส่วนหัวและรายละเอียดรายการคืน
 * 5. ฟังก์ชันสอบถามประวัติการคืน (Inquiry) และสรุปยอดจำนวนสินค้าที่รับคืนในรอบเดือน
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbArrowBackUp, 
    TbPlus, 
    TbSearch, 
    TbDownload,
    TbCalendar,
    TbClock,
    TbUser,
    TbBox,
    TbX,
    TbTag,
    TbRefresh,
    TbFileText,
    TbNote,
    TbLayoutGrid
} from 'react-icons/tb';
import { StickyFormHeader } from '../../../../stock/components';

const PremiumsReturnPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');
    const [search, setSearch] = useState('');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');
    
    // Mock Data for History
    const [records, setRecords] = useState<any[]>([
        { id: 1, docNo: 'RTN-26040001', date: '2026-04-24', time: '10:30', itemCode: '61100-K2J-TH0ZB', itemName: 'บังโคลนหน้า แดง', invoiceNo: 'INV-00123', returnQty: 1, amount: 280.15, status: 'สำเร็จ' },
        { id: 2, docNo: 'RTN-26040002', date: '2026-04-23', time: '14:45', itemCode: '64330-K58-TC0ZD', itemName: 'ฝาครอบข้างขวา', invoiceNo: 'INV-00124', returnQty: 2, amount: 251.50, status: 'สำเร็จ' },
    ]);

    const [form, setForm] = useState({
        docNo: 'RTN-26040003',
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
        customerName: '',
        invoiceRef: '',
        reason: '',
        warehouse: '01 (สำนักงานใหญ่)',
        returnType: 'normal',
        status: 'รอดำเนินการ'
    });

    const submitRecord = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกรายการ?',
            text: 'ระบบจะทำการอัปเดตสต็อกและสถานะการคืนทันที',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยันบันทึก',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                setRecords(prev => [{ id: Date.now(), ...form, itemCode: 'GF-NEW', itemName: 'สินค้าใหม่', returnQty: 1, amount: 0, status: 'สำเร็จ' }, ...prev]);
                void Swal.fire('สำเร็จ', 'บันทึกรายการคืนสินค้าเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    // Helper Components Standard V4
    const FormRow = ({ label, children, icon: Icon }: any) => (
        <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 group">
            <label className="text-sm font-bold text-slate-600 md:w-36 lg:w-44 shrink-0">{label}</label>
            <div className="flex-1 relative">
                {children}
                {Icon && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-300 group-focus-within:text-orange-500 transition-colors pointer-events-none">
                        <Icon size={16} />
                    </div>
                )}
            </div>
        </div>
    );

    const InputNew = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
        <input 
            {...props}
            className={`w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm ${props.readOnly ? 'bg-slate-50 text-slate-500 cursor-not-allowed border-dashed' : ''} ${props.className || ''}`}
        />
    );

    // --- VIEW: LIST (HISTORY) ---
    if (view === 'list') {
        return (
            <div className="min-h-screen bg-gray-50/50 -mt-6 -mx-6 px-8 py-8 animate-in fade-in duration-500 space-y-8">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                        <div className="p-4 bg-orange-600 text-white rounded-lg shadow-xl shadow-orange-600/10">
                            <TbArrowBackUp size={32} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">บันทึกรับคืน / เปลี่ยนสินค้า</h1>
                            <p className="text-sm font-semibold text-gray-400 mt-0.5">Returns & Exchange Records</p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => {
                                setForm({
                                    ...form,
                                    docNo: `RTN-${Date.now().toString().slice(-8)}`,
                                    date: new Date().toISOString().split('T')[0],
                                    time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
                                });
                                setView('entry');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="flex items-center gap-3 px-8 py-3 bg-orange-600 text-white rounded text-base font-semibold shadow-lg shadow-orange-600/20 hover:bg-orange-700 transition-all active:scale-95 group"
                        >
                            <TbPlus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                            สร้างใบรับคืนใหม่
                        </button>
                    </div>
                </div>

                {/* Statistics Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {[
                        { label: 'รับคืนทั้งหมด', value: '24', icon: TbArrowBackUp, color: 'text-orange-600', bg: 'bg-orange-50' },
                        { label: 'มูลค่ารับคืนเดือนนี้', value: '฿12,450', icon: TbTag, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                        { label: 'รอดำเนินการ', value: '3', icon: TbClock, color: 'text-amber-600', bg: 'bg-amber-50' },
                        { label: 'สถิติการเปลี่ยน', value: '15%', icon: TbRefresh, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
                            <div className={`p-3 ${stat.bg} ${stat.color} rounded-lg`}>
                                <stat.icon size={24} />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-400">{stat.label}</p>
                                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* History Table */}
                <section className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                             <div className="w-1 h-5 bg-orange-500 rounded-full" />
                             รายการรับคืนและเปลี่ยนสินค้าล่าสุด
                        </h3>
                        <div className="flex items-center gap-3">
                            <div className="relative group w-80">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหาเลขที่เอกสาร หรือ ชื่อลูกค้า..."
                                    className="text-base font-semibold w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all"
                                />
                            </div>
                            <button className="p-2.5 bg-white border border-gray-300 text-gray-400 hover:text-emerald-600 rounded transition-all shadow-sm">
                                <TbDownload size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-sm font-semibold text-gray-500">
                                <tr>
                                    <th className="px-6 py-4">เลขที่เอกสาร</th>
                                    <th className="px-6 py-4 text-center">วันที่และเวลาที่ขอเปลี่ยน</th>
                                    <th className="px-6 py-4">รหัส / รายการสินค้า</th>
                                    <th className="px-6 py-4 text-center">ใบกำกับภาษี</th>
                                    <th className="px-6 py-4 text-right">มูลค่ารวม</th>
                                    <th className="px-6 py-4 text-center">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm font-semibold">
                                {records.map((r) => (
                                    <tr key={r.id} className="hover:bg-orange-50/20 transition-colors group cursor-pointer" onClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                                        <td className="px-6 py-4 font-semibold text-orange-600 group-hover:underline">{r.docNo}</td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="font-semibold text-gray-700">{r.date}</div>
                                            <div className="text-xs text-gray-400 font-semibold flex items-center justify-center gap-1">
                                                <TbClock size={12} /> {r.time}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-gray-800">{r.itemCode}</div>
                                            <div className="text-sm text-gray-400 font-semibold">{r.itemName}</div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="px-2.5 py-1 bg-blue-50 text-blue-600 rounded text-sm font-semibold border border-blue-100">
                                                {r.invoiceNo}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right font-semibold text-gray-800">
                                            ฿{r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${r.status === 'สำเร็จ' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                                                {r.status}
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
        <div className="bg-[#f8fafc] min-h-screen font-sans">
            <StickyFormHeader 
                title="บันทึกรับคืน / เปลี่ยนสินค้า"
                icon={TbArrowBackUp}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'คืน/เปลี่ยนสินค้า', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={submitRecord}
                onExit={() => setView('list')}
                onNew={() => {}}
                onInquiry={() => setShowInquiryModal(true)}
                recorderName="SP137 (แอดมิน)"
                recordDate={form.date + ' ' + form.time}
                docNo={form.docNo}
                docLabel="เลขที่เอกสารคืน"
                topOffset="top-[64px]"
            />

            {/* Navigation Tabs */}
            <div className="flex gap-8 px-14 border-b border-slate-200 bg-white shadow-sm">
                <button 
                    onClick={() => {
                        setEntryTab('info');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${entryTab === 'info' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbArrowBackUp size={20} /> ข้อมูลการคืนสินค้า
                </button>
                <button 
                    onClick={() => {
                        setEntryTab('items');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${entryTab === 'items' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbLayoutGrid size={20} /> รายการสินค้าคืน/เปลี่ยน
                </button>
            </div>

            <main className="max-w-[1600px] mx-auto p-10">
                {entryTab === 'info' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        
                        {/* Left Card: Primary Information (8/12) */}
                        <div className="lg:col-span-8 bg-white border border-slate-200 shadow-sm rounded-[40px] p-12 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                                <TbArrowBackUp size={160} />
                            </div>

                            <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                                <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                                    <TbFileText size={32} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">บันทึกข้อมูลเอกสารคืนสินค้า</h2>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">Header Information & Customer Data</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                                <FormRow label="วันที่มาขอเปลี่ยน" icon={TbCalendar}>
                                    <InputNew type="date" value={form.date} onChange={(v:any) => setForm({...form, date: v})} />
                                </FormRow>
                                <FormRow label="เวลาที่ขอเปลี่ยน" icon={TbClock}>
                                    <InputNew type="time" value={form.time} onChange={(v:any) => setForm({...form, time: v})} />
                                </FormRow>
                                <FormRow label="ชื่อลูกค้า" icon={TbUser}>
                                    <InputNew value={form.customerName} onChange={(e) => setForm({...form, customerName: e.target.value})} placeholder="ระบุชื่อลูกค้า..." />
                                </FormRow>
                                <FormRow label="อ้างอิงใบเสร็จ" icon={TbSearch}>
                                    <InputNew value={form.invoiceRef} onChange={(e) => setForm({...form, invoiceRef: e.target.value})} placeholder="INV-XXXXX" />
                                </FormRow>
                                <FormRow label="คลังที่รับเข้า" icon={TbBox}>
                                    <InputNew value={form.warehouse} readOnly />
                                </FormRow>
                            </div>
                        </div>

                        {/* Right Column (4/12) */}
                        <div className="lg:col-span-4 flex flex-col gap-8">
                            {/* Summary Orange Card */}
                            <div className="bg-orange-600 border border-orange-500 shadow-xl shadow-orange-200/50 rounded-[40px] p-10 flex flex-col space-y-10 relative overflow-hidden text-white">
                                <div className="absolute top-0 right-0 p-6 text-white/10 pointer-events-none">
                                    <TbArrowBackUp size={120} />
                                </div>

                                <div className="space-y-2 pb-6 border-b border-orange-500/30 relative z-10">
                                    <p className="text-[10px] font-bold text-orange-100 uppercase tracking-wider">เลขที่เอกสารคืน</p>
                                    <p className="text-3xl font-bold tracking-tight leading-none">{form.docNo}</p>
                                </div>

                                <div className="space-y-4 relative z-10">
                                    <p className="text-[10px] font-bold text-orange-100 uppercase tracking-wider block flex items-center gap-2">
                                        <TbNote size={14} /> สาเหตุการเปลี่ยน
                                    </p>
                                    <div className="grid grid-cols-1 gap-2 p-1.5 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-md">
                                        {[
                                            { id: 'normal', label: 'ชำรุด/เสียหาย' },
                                            { id: 'exchange', label: 'เปลี่ยนแบบสินค้า' }
                                        ].map(type => (
                                            <button 
                                                key={type.id}
                                                onClick={() => setForm({...form, returnType: type.id})}
                                                className={`py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-3 ${form.returnType === type.id ? 'bg-white text-orange-600 shadow-lg' : 'text-orange-100 hover:text-white hover:bg-white/5'}`}
                                            >
                                                <div className={`w-2 h-2 rounded-full ${form.returnType === type.id ? 'bg-orange-500' : 'bg-orange-300/50'}`} />
                                                {type.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-4 relative z-10">
                                    <label className="text-[10px] font-bold text-orange-100 uppercase tracking-wider block flex items-center gap-2">
                                        <TbNote size={14} /> รายละเอียดเพิ่มเติม
                                    </label>
                                    <textarea 
                                        value={form.reason} 
                                        onChange={(e) => setForm({...form, reason: e.target.value})} 
                                        className="w-full h-32 px-5 py-4 bg-white/10 border border-white/10 rounded-3xl text-sm font-bold text-white placeholder:text-orange-200 outline-none focus:ring-4 focus:ring-white/10 focus:border-white/30 transition-all resize-none shadow-inner"
                                        placeholder="ระบุเหตุผลการขอเปลี่ยนสินค้า..."
                                    />
                                </div>

                                <div className="pt-4 relative z-10">
                                    <div className="flex items-center justify-between p-4 bg-white rounded-2xl shadow-lg">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">สถานะเอกสาร</span>
                                        <span className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase ${form.status === 'สำเร็จ' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600 animate-pulse'}`}>
                                            {form.status}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Help Card */}
                            <div className="p-8 bg-blue-50 border border-blue-100 rounded-[32px] relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 text-blue-100/50">
                                    <TbNote size={40} />
                                </div>
                                <h4 className="text-sm font-bold text-blue-600 mb-2">หมายเหตุระบบ</h4>
                                <p className="text-xs text-blue-700/80 font-bold leading-relaxed relative z-10">
                                    กรุณาตรวจสอบสภาพสินค้าที่รับคืนให้ละเอียด หากชำรุดจากการใช้งานจริงให้ระบุประเภทการคืนเป็น "ชำรุด" เพื่อแยกสต็อก
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-[40px] border border-slate-200 p-24 text-center shadow-sm">
                        <TbLayoutGrid size={100} className="mx-auto text-slate-100 mb-6" />
                        <h3 className="text-2xl font-bold text-slate-800 mb-2 tracking-tight">รายการสินค้าคืน / สินค้าเปลี่ยน</h3>
                        <p className="text-sm font-bold text-slate-400 max-w-sm mx-auto italic">ระบบจัดการรายการสินค้าอะไหล่และของแถมที่รับคืนหรือขอเปลี่ยนจากลูกค้า</p>
                        <div className="mt-10 flex justify-center">
                            <button className="flex items-center gap-3 px-8 py-4 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95">
                                <TbPlus size={20} /> เพิ่มรายการสินค้า
                            </button>
                        </div>
                    </div>
                )}
            </main>

            {/* Inquiry Modal */}
            {showInquiryModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                    <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        {/* Dark Header */}
                        <div className="flex items-center justify-between px-8 py-6 bg-[#1a1a1a]">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-orange-500/40">
                                    <TbArrowBackUp size={22} className="text-orange-500" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white tracking-tight">สอบถามรายการใบรับคืน</h3>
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
                                    <option value="docNo">เลขที่ใบรับคืน</option>
                                    <option value="date">วันที่และเวลา</option>
                                    <option value="customer">ชื่อลูกค้า</option>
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
                                            <th className={`px-6 py-6 ${inquirySearchType === 'docNo' ? 'bg-orange-50/60 text-orange-600' : ''}`}>เลขที่ใบรับคืน</th>
                                            <th className={`px-6 py-6 ${inquirySearchType === 'date' ? 'bg-orange-50/60 text-orange-600' : ''}`}>วันที่และเวลา</th>
                                            <th className={`px-6 py-6 ${inquirySearchType === 'customer' ? 'bg-orange-50/60 text-orange-600' : ''}`}>รายชื่อลูกค้า</th>
                                            <th className="px-6 py-6 text-right">ยอดเงินรวม</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                        {records.filter(r => 
                                            r.docNo.toLowerCase().includes(inquirySearch.toLowerCase()) || 
                                            (r.customerName && r.customerName.toLowerCase().includes(inquirySearch.toLowerCase()))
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
                                                <td className={`px-6 py-5 font-medium ${inquirySearchType === 'date' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-500'}`}>
                                                    {p.date} <span className="text-xs text-slate-400 ml-1">{p.time}</span>
                                                </td>
                                                <td className={`px-6 py-5 font-bold ${inquirySearchType === 'customer' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>สาวมข. ผมททอง</td>
                                                <td className="px-6 py-5 text-right font-black text-slate-900">฿{p.amount.toLocaleString()}</td>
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
        </div>
    );
};

export default PremiumsReturnPage;
