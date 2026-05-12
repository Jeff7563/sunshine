/**
 * หน้า "บันทึกคืนสินค้า / เปลี่ยนสินค้า" (Premiums Return & Exchange Page) - V4 Standard
 * ทำหน้าที่จัดการการรับคืนสินค้าพรีเมียมจากลูกค้า หรือการเปลี่ยนสินค้าในกรณีชำรุดหรือผิดพลาด
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbArrowBackUp, 
    TbPlus, 
    TbSearch, 
    TbClock,
    TbTag,
    TbRefresh,
    TbFileText,
    TbNote,
    TbLayoutGrid,
    TbX
} from 'react-icons/tb';

// Standard Components
import { 
    PageHeader, 
    DashboardMainTable, 
    ScrollToTop, 
    SearchBar, 
    StickyFormHeader,
    SummaryCard
} from '../../../../stock/components';

// Shared Components
import { FormRow } from '../shared/components/FormRow';

const PremiumsReturnPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');
    const [search, setSearch] = useState('');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');
    
    // Mock Data for History
    const [records] = useState<any[]>([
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
            text: 'คุณต้องการบันทึกใบรับคืน/เปลี่ยนสินค้าเลขที่ ' + form.docNo + ' ใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#f97316',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'ยืนยันการบันทึก',
            cancelButtonText: 'ยกเลิก',
            customClass: {
                popup: 'rounded-3xl',
                confirmButton: 'rounded-xl px-8 py-3 font-bold',
                cancelButton: 'rounded-xl px-8 py-3 font-bold'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    // --- VIEW: LIST (DASHBOARD) ---
    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans space-y-8">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    {/* Header Section Standard V4 */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                        <PageHeader 
                            icon={TbArrowBackUp} 
                            title="บันทึกรับคืน / เปลี่ยนสินค้า" 
                            onBack={() => window.history.back()}
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'คืน/เปลี่ยนสินค้า', active: true }
                            ]} 
                        />
                        <div className="flex items-center gap-3 w-full md:w-auto">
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
                                className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95 group"
                            >
                                <TbPlus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                                สร้างใบรับคืนใหม่
                            </button>
                        </div>
                    </div>

                    {/* Statistics Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <SummaryCard label="รับคืนทั้งหมด" value="24" unit="รายการ" icon={TbArrowBackUp} color="orange" />
                        <SummaryCard label="มูลค่ารับคืนเดือนนี้" value="฿12,450" unit="บาท" icon={TbTag} color="indigo" />
                        <SummaryCard label="รอดำเนินการ" value="3" unit="รายการ" icon={TbClock} color="amber" />
                        <SummaryCard label="สถิติการเปลี่ยน" value="15%" unit="เปอร์เซ็นต์" icon={TbRefresh} color="emerald" />
                    </div>

                    {/* History Table Standard V4 */}
                    <DashboardMainTable 
                        title="รายการรับคืนและเปลี่ยนสินค้าล่าสุด"
                        subtitle="Recent Returns & Exchange Records"
                        icon={TbArrowBackUp}
                        data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.itemCode.toLowerCase().includes(search.toLowerCase()))}
                        columns={[
                            { 
                                header: 'เลขที่เอกสาร', 
                                key: 'docNo', 
                                className: 'text-orange-600 font-black tracking-tight group-hover:underline',
                                width: '180px'
                            },
                            { 
                                header: 'วันที่และเวลา', 
                                render: (r) => (
                                    <div className="flex flex-col">
                                        <span className="font-bold">{r.date}</span>
                                        <span className="text-[10px] text-slate-400 font-black">{r.time}</span>
                                    </div>
                                ),
                                align: 'center',
                                width: '160px'
                            },
                            { 
                                header: 'รหัส / รายการสินค้า', 
                                render: (r) => (
                                    <div className="flex flex-col">
                                        <span className="font-bold text-slate-700">{r.itemCode}</span>
                                        <span className="text-xs text-slate-400 font-semibold">{r.itemName}</span>
                                    </div>
                                )
                            },
                            { 
                                header: 'ใบกำกับภาษี', 
                                render: (r) => (
                                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-black border border-blue-100">
                                        {r.invoiceNo}
                                    </span>
                                ),
                                align: 'center'
                            },
                            { 
                                header: 'มูลค่ารวม', 
                                render: (r) => r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 }), 
                                align: 'right', 
                                className: 'font-black text-slate-900' 
                            },
                            { 
                                header: 'สถานะ', 
                                render: (r) => (
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                                        r.status === 'สำเร็จ' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                                    }`}>
                                        {r.status}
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
                                    placeholder="ค้นหาเลขที่เอกสาร, รหัสสินค้า..."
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
                {[
                    { id: 'info', label: 'ข้อมูลเอกสาร', icon: TbFileText },
                    { id: 'items', label: 'รายการสินค้าคืน', icon: TbLayoutGrid }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => {
                            setEntryTab(tab.id as any);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`flex items-center gap-3 px-4 py-5 text-sm font-black border-b-[3px] transition-all uppercase tracking-widest ${entryTab === tab.id ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                    >
                        <tab.icon size={20} />
                        {tab.label}
                    </button>
                ))}
            </div>

            <main className="max-w-[1600px] mx-auto p-10 space-y-10">
                {entryTab === 'info' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        {/* Main Form Area */}
                        <div className="lg:col-span-8">
                            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-12 shadow-sm space-y-10 relative overflow-hidden">
                                <div className="flex items-center gap-4 mb-2">
                                    <div className="w-1.5 h-6 bg-orange-600 rounded-full" />
                                    <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">บันทึกข้อมูลส่วนหัว</h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                                    <FormRow label="คลังสินค้า" icon={TbSearch}>
                                        <input className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:border-orange-500 transition-all" value={form.warehouse} readOnly />
                                    </FormRow>
                                    <FormRow label="วันที่รับคืน">
                                        <input type="date" className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" value={form.date} />
                                    </FormRow>
                                    <FormRow label="ชื่อลูกค้า" icon={TbSearch}>
                                        <input className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" placeholder="พิมพ์ชื่อลูกค้าเพื่อค้นหา..." value={form.customerName} onChange={(e) => setForm({...form, customerName: e.target.value})} />
                                    </FormRow>
                                    <FormRow label="อ้างอิงใบกำกับ" icon={TbSearch}>
                                        <input className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" placeholder="พิมพ์เลขที่ใบกำกับ..." value={form.invoiceRef} onChange={(e) => setForm({...form, invoiceRef: e.target.value})} />
                                    </FormRow>
                                    <FormRow label="ประเภทการคืน">
                                        <select className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" value={form.returnType} onChange={(e) => setForm({...form, returnType: e.target.value})}>
                                            <option value="normal">รับคืนปกติ (สินค้าสมบูรณ์)</option>
                                            <option value="defect">รับคืนเนื่องจากชำรุด</option>
                                            <option value="wrong">ส่งสินค้าผิดรายการ</option>
                                        </select>
                                    </FormRow>
                                </div>
                            </div>
                        </div>

                        {/* Sidebar Area */}
                        <div className="lg:col-span-4 space-y-8">
                            <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-slate-200 relative overflow-hidden group">
                                <TbArrowBackUp className="absolute -right-4 -bottom-4 text-white/5 group-hover:scale-110 transition-transform duration-700" size={200} />
                                <div className="relative z-10 space-y-6">
                                    <div className="flex items-center gap-3">
                                        <TbNote className="text-orange-500" size={24} />
                                        <h4 className="text-lg font-black tracking-tight uppercase">เหตุผลการคืน</h4>
                                    </div>
                                    <textarea 
                                        value={form.reason}
                                        onChange={(e) => setForm({...form, reason: e.target.value})}
                                        className="w-full h-40 px-6 py-5 bg-white/10 border border-white/10 rounded-3xl text-sm font-bold text-white placeholder:text-orange-200/50 outline-none focus:ring-4 focus:ring-orange-500/20 focus:border-orange-500/40 transition-all resize-none shadow-inner"
                                        placeholder="ระบุรายละเอียดหรือเหตุผลในการขอเปลี่ยน/คืนสินค้า..."
                                    />
                                    <div className="flex items-center justify-between p-5 bg-white/5 rounded-2xl border border-white/5">
                                        <span className="text-[10px] font-black text-orange-200 uppercase tracking-widest leading-none">สถานะปัจจุบัน</span>
                                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${form.status === 'สำเร็จ' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400 animate-pulse'}`}>
                                            {form.status}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-blue-50 border border-blue-100 rounded-[2.5rem] p-8 relative overflow-hidden">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="p-3 bg-white rounded-xl text-blue-500 shadow-sm border border-blue-100">
                                        <TbNote size={24} />
                                    </div>
                                    <h4 className="text-sm font-black text-blue-600 uppercase tracking-widest">หมายเหตุระบบ</h4>
                                </div>
                                <p className="text-xs text-blue-700/80 font-bold leading-relaxed relative z-10">
                                    กรุณาตรวจสอบสภาพสินค้าที่รับคืนให้ละเอียด <br/>
                                    หากชำรุดจากการใช้งานจริงให้ระบุประเภทการคืนเป็น "ชำรุด" เพื่อแยกสต็อกออกจากรายการขายปกติ
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-[3rem] border border-slate-100 p-24 text-center shadow-sm space-y-8 animate-in fade-in duration-700">
                        <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200 mx-auto border border-slate-100 shadow-inner">
                            <TbLayoutGrid size={48} />
                        </div>
                        <div className="space-y-3">
                            <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">รายการสินค้าคืน / สินค้าเปลี่ยน</h3>
                            <p className="text-sm font-bold text-slate-400 max-w-sm mx-auto italic leading-relaxed">ระบบจัดการรายการสินค้าอะไหล่และของแถมที่รับคืนหรือขอเปลี่ยนจากลูกค้า</p>
                        </div>
                        <div className="pt-4">
                            <button className="flex items-center gap-3 px-10 py-4 bg-orange-600 text-white rounded-2xl font-black text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95 mx-auto">
                                <TbPlus size={22} /> เพิ่มรายการสินค้า
                            </button>
                        </div>
                    </div>
                )}
            </main>

            {/* Inquiry Modal */}
            {showInquiryModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setShowInquiryModal(false)} />
                    <div className="relative w-full max-w-6xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        {/* Dark Header */}
                        <div className="flex items-center justify-between px-10 py-8 bg-slate-900">
                            <div className="flex items-center gap-5">
                                <div className="w-14 h-14 flex items-center justify-center bg-slate-800 rounded-2xl border border-orange-500/30 shadow-inner">
                                    <TbArrowBackUp size={28} className="text-orange-500" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-white tracking-tight uppercase">สอบถามรายการใบรับคืน</h3>
                                    <p className="text-[10px] text-slate-500 mt-1 font-black uppercase tracking-widest">Inquiry Return & Exchange Documents</p>
                                </div>
                            </div>
                            <button onClick={() => setShowInquiryModal(false)} className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all">
                                <TbX size={24} />
                            </button>
                        </div>
                        
                        <div className="h-1.5 bg-orange-500" />

                        <div className="p-0 bg-white">
                            {/* Search Row */}
                            <div className="flex flex-col md:flex-row items-center gap-6 px-10 py-8 border-b border-slate-50 bg-slate-50/30">
                                <div className="flex items-center gap-4 shrink-0">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ค้นหาตาม</span>
                                    <select 
                                        className="h-12 px-6 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm min-w-[200px] transition-all"
                                        value={inquirySearchType}
                                        onChange={(e) => setInquirySearchType(e.target.value)}
                                    >
                                        <option value="docNo">เลขที่ใบรับคืน</option>
                                        <option value="date">วันที่และเวลา</option>
                                        <option value="customer">ชื่อลูกค้า</option>
                                    </select>
                                </div>
                                <div className="flex-1 relative group w-full">
                                    <TbSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-orange-500 transition-colors" size={22} />
                                    <input 
                                        autoFocus
                                        className="w-full h-12 pl-14 pr-6 bg-white border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" 
                                        placeholder="ระบุคำค้นหาที่ต้องการ..." 
                                        value={inquirySearch}
                                        onChange={(e) => setInquirySearch(e.target.value)}
                                    />
                                </div>
                                <button className="h-12 px-10 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all flex items-center gap-3 shadow-xl shadow-slate-100 active:scale-95 shrink-0">
                                    <TbSearch size={20} /> ค้นหา
                                </button>
                            </div>

                            <div className="overflow-hidden">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-white text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50">
                                        <tr className="divide-x divide-slate-50">
                                            <th className="px-8 py-6 w-24 text-center">ลำดับ</th>
                                            <th className={`px-8 py-6 ${inquirySearchType === 'docNo' ? 'bg-orange-50/40 text-orange-600' : ''}`}>เลขที่ใบรับคืน</th>
                                            <th className={`px-8 py-6 ${inquirySearchType === 'date' ? 'bg-orange-50/40 text-orange-600' : ''}`}>วันที่และเวลา</th>
                                            <th className={`px-8 py-6 ${inquirySearchType === 'customer' ? 'bg-orange-50/40 text-orange-600' : ''}`}>รายชื่อลูกค้า</th>
                                            <th className="px-8 py-6 text-right">ยอดเงินรวม</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                        {records.filter(r => 
                                            r.docNo.toLowerCase().includes(inquirySearch.toLowerCase()) || 
                                            (r.customerName && r.customerName.toLowerCase().includes(inquirySearch.toLowerCase()))
                                        ).map((p, index) => (
                                            <tr 
                                                key={index} 
                                                className="hover:bg-orange-50/30 transition-all cursor-pointer group divide-x divide-slate-50" 
                                                onDoubleClick={() => setShowInquiryModal(false)}
                                            >
                                                <td className="px-8 py-6 text-center text-slate-300 font-black">{index + 1}</td>
                                                <td className={`px-8 py-6 font-black ${inquirySearchType === 'docNo' ? 'text-orange-600 underline' : 'text-slate-800'}`}>{p.docNo}</td>
                                                <td className={`px-8 py-6 ${inquirySearchType === 'date' ? 'text-orange-600' : 'text-slate-500'}`}>
                                                    <div className="flex flex-col">
                                                        <span>{p.date}</span>
                                                        <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{p.time}</span>
                                                    </div>
                                                </td>
                                                <td className={`px-8 py-6 font-bold ${inquirySearchType === 'customer' ? 'text-orange-600' : 'text-slate-800'}`}>สาวมข. ผมททอง</td>
                                                <td className="px-8 py-6 text-right font-black text-slate-900 text-lg tracking-tight">฿{p.amount.toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex flex-col sm:flex-row justify-between items-center px-10 py-8 border-t border-slate-50 bg-slate-50/20 gap-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                        {records.length} รายการที่พบ — <span className="text-orange-400 italic">Double-click to select</span>
                                    </span>
                                </div>
                                <div className="flex gap-4 w-full sm:w-auto">
                                    <button onClick={() => setShowInquiryModal(false)} className="flex-1 sm:flex-none px-8 py-4 text-xs font-black text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest">ยกเลิก</button>
                                    <button 
                                        onClick={() => setShowInquiryModal(false)}
                                        className="flex-1 sm:flex-none px-12 py-4 bg-orange-600 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:bg-orange-700 transition-all active:scale-95 shadow-xl shadow-orange-100"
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
