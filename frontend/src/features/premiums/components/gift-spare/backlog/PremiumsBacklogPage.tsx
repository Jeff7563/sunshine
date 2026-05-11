/**
 * หน้า "บันทึกจ่ายค้างของแถม" (Backlog Gift Distribution Page)
 * ทำหน้าที่จัดการการส่งมอบสินค้าพรีเมียมหรือของแถมที่ลูกค้ายังไม่ได้รับในวันออกรถ (รายการค้างจ่าย)
 * คุณสมบัติหลัก:
 * 1. บันทึกการจ่ายของแถมค้างรับ (Backlog Distribution) พร้อมระบุพนักงานผู้ส่งมอบ
 * 2. ระบบค้นหาและอ้างอิงเลขตัวถัง/เลขที่สัญญา (Customer Reference Lookup) เพื่อตรวจสอบรายการค้าง
 * 3. จัดการรายการอุปกรณ์ที่ส่งมอบ (Item List) พร้อมระบบจัดการแท็บข้อมูล (Tab-based Form)
 * 4. ฟังก์ชันสอบถามประวัติการจ่ายค้าง (Inquiry) และแสดงสถิติสรุปรายการค้างจ่ายสะสม
 * 5. ระบบแจ้งเตือนและตรวจสอบสถานะการส่งมอบเพื่อให้มั่นใจว่าลูกค้าได้รับของครบถ้วน
 */
import React, { useState } from 'react';
import { 
    TbSearch, TbPlus, TbTrash, 
    TbTruckDelivery, TbUser,
    TbCheck, TbX, TbInfoCircle, TbCalendar,
    TbFileText,
    TbClipboardCheck,
    TbHistory,
    TbBox,
    TbFolder
} from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop, SearchBar, StickyFormHeader, SummaryCard } from '../../../../stock/components';
import Swal from 'sweetalert2';

const PremiumsBacklogPage: React.FC = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');
    const [showEmployeeSelect, setShowEmployeeSelect] = useState(false);
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');
    const [selectedEmployee, setSelectedEmployee] = useState('SP137 - สมพร ใจดี');

    const MOCK_INQUIRY_RECORDS = [
        { id: 1, docNo: 'BL-26040001', date: '2024-04-22', customer: 'สมชาย ใจดี', chassis: 'TH-1234567890', total: 0 },
        { id: 2, docNo: 'BL-26040002', date: '2024-04-22', customer: 'สมหญิง รักดี', chassis: 'TH-0987654321', total: 0 },
    ];
    
    // Form State
    const [form, setForm] = useState({
        docNo: 'BL-26040042',
        date: new Date().toISOString().split('T')[0],
        chassis: '',
        contractNo: '---',
        branch: '01 - สำนักงานใหญ่',
        recorder: 'Z6',
        remarks: ''
    });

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
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans">
                <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700">
                    
                    {/* Header Standard V4 */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                        <PageHeader 
                            icon={TbTruckDelivery} 
                            title="บันทึกจ่ายค้างของแถม" 
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'จ่ายค้างของแถม', active: true }
                            ]} 
                        />
                        <button 
                            onClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                            className="flex items-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95"
                        >
                            <TbPlus size={22} /> บันทึกจ่ายค้างใหม่
                        </button>
                    </div>

                    {/* Stats Grid Standard V4 */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <SummaryCard 
                            icon={TbHistory} 
                            label="ค้างจ่ายสะสม" 
                            value="42" 
                            unit="รายการ" 
                            color="orange" 
                        />
                        <SummaryCard 
                            icon={TbClipboardCheck} 
                            label="จ่ายแล้ววันนี้" 
                            value="5" 
                            unit="รายการ" 
                            color="emerald" 
                        />
                        <SummaryCard 
                            icon={TbUser} 
                            label="ลูกค้าที่รอของ" 
                            value="18" 
                            unit="คน" 
                            color="blue" 
                        />
                    </div>

                    {/* History Table Standard V4 */}
                    <DashboardMainTable 
                        title="รายการใบจ่ายค้างล่าสุด"
                        subtitle="Recent Backlog Distribution History"
                        icon={TbFileText}
                        data={[
                            { id: 1, docNo: 'BL-26040001', date: '22/04/2026', customer: 'สมชาย ใจดี', chassis: 'TH-1234567890', itemsCount: 2, status: 'จ่ายแล้ว' },
                            { id: 2, docNo: 'BL-26040002', date: '22/04/2026', customer: 'สมหญิง รักดี', chassis: 'TH-0987654321', itemsCount: 3, status: 'จ่ายแล้ว' },
                            { id: 3, docNo: 'BL-26040003', date: '22/04/2026', customer: 'วิชัย กล้าหาญ', chassis: 'TH-1122334455', itemsCount: 2, status: 'จ่ายแล้ว' },
                        ].filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.customer.toLowerCase().includes(search.toLowerCase()))}
                        columns={[
                            { 
                                header: 'เลขที่เอกสาร', 
                                render: (item: any) => (
                                    <div className="flex flex-col">
                                        <span className="text-orange-600 font-bold tracking-tight group-hover:underline">{item.docNo}</span>
                                        <div className="flex items-center gap-2 text-slate-400 text-[10px] mt-0.5">
                                            <TbCalendar size={12} />
                                            <span>{item.date}</span>
                                        </div>
                                    </div>
                                ),
                                width: '180px'
                            },
                            { 
                                header: 'ข้อมูลลูกค้า / เลขตัวถัง', 
                                render: (item: any) => (
                                    <div className="flex flex-col">
                                        <span className="text-slate-800 font-bold">{item.customer}</span>
                                        <span className="text-blue-500 text-xs font-bold tracking-tighter mt-0.5 uppercase">{item.chassis}</span>
                                    </div>
                                )
                            },
                            { 
                                header: 'จำนวนรายการ', 
                                render: (item: any) => `${item.itemsCount} รายการ`,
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
                                    placeholder="ค้นหาเลขที่เอกสาร, ชื่อลูกค้า..."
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
        <div className="bg-[#f8fafc] min-h-screen pb-20 font-sans">
            {/* 📍 Sticky Header Standard V4 */}
            <StickyFormHeader 
                title="บันทึกจ่ายค้างของแถม"
                icon={TbTruckDelivery}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'จ่ายค้างของแถม', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={submitBacklog}
                onInquiry={() => setShowInquiryModal(true)}
                onExit={() => setView('list')}
                recorderName={form.recorder}
                recordDate={form.date}
                docNo={form.docNo}
                docLabel="เลขที่ใบจ่ายค้าง"
                topOffset="top-[64px]"
            />

            <div className="max-w-[1400px] mx-auto p-10 space-y-10">
                {/* Tabs Area */}
                <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-2xl w-fit shadow-sm">
                    {[
                        { id: 'info', label: 'ข้อมูลการจ่ายของ', icon: TbInfoCircle },
                        { id: 'items', label: 'รายการอุปกรณ์', icon: TbBox }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`flex items-center gap-2 px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="bg-white border border-slate-200 shadow-sm rounded-[32px] p-12 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                        <TbTruckDelivery size={140} />
                    </div>

                    {activeTab === 'info' ? (
                        <>
                            <div className="flex items-start gap-5 mb-10 pb-6 border-b border-slate-50 relative z-10">
                                <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0">
                                    <TbInfoCircle size={32} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">ข้อมูลการจ่ายของแถม</h2>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1 italic leading-none">BACKLOG DISTRIBUTION & CUSTOMER REFERENCE</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-10 relative z-10">
                                <div className="flex flex-col gap-2.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">เลขตัวถัง</label>
                                    <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500 transition-all bg-white shadow-sm group">
                                        <input 
                                            type="text"
                                            value={form.chassis}
                                            onChange={(e) => setForm({...form, chassis: e.target.value})}
                                            className="flex-1 px-6 py-3.5 text-sm font-bold border-none outline-none bg-transparent text-slate-800 placeholder:text-slate-300"
                                            placeholder="ใส่เลขตัวถัง..."
                                        />
                                        <button className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0 shadow-sm">
                                            <TbFolder size={22} />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">วันที่</label>
                                    <input 
                                        type="date"
                                        value={form.date}
                                        onChange={(e) => setForm({...form, date: e.target.value})}
                                        className="w-full px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all"
                                    />
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">เลขที่สัญญา</label>
                                    <div className="w-full px-6 py-3.5 text-sm font-bold border border-slate-50 rounded-2xl bg-slate-50/50 text-slate-400 flex items-center">
                                        {form.contractNo}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">พนักงานผู้ทำรายการ</label>
                                    <div className="flex border border-slate-100 rounded-2xl overflow-hidden bg-slate-50/50 shadow-sm group">
                                        <div 
                                            className="flex-1 px-6 py-3.5 text-sm font-bold text-slate-400 flex items-center cursor-pointer"
                                            onClick={() => setShowEmployeeSelect(true)}
                                        >
                                            {selectedEmployee}
                                        </div>
                                        <button onClick={() => setShowEmployeeSelect(true)} className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0">
                                            <TbFolder size={22} />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">สาขาที่เบิกของแถม</label>
                                    <div className="w-full px-6 py-3.5 text-sm font-bold border border-slate-50 rounded-2xl bg-slate-50/50 text-slate-400 flex items-center">
                                        {form.branch}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1 italic underline decoration-orange-300">ผู้บันทึก</label>
                                    <div className="w-64 px-6 py-3.5 text-sm font-bold border border-slate-50 rounded-2xl bg-slate-50/50 text-orange-600 flex items-center">
                                        {form.recorder}
                                    </div>
                                </div>

                                <div className="md:col-span-3 flex flex-col gap-2">
                                    <label className="text-sm font-bold text-slate-600 ml-1">หมายเหตุ (Remarks)</label>
                                    <textarea 
                                        value={form.remarks}
                                        onChange={(e) => setForm({...form, remarks: e.target.value})}
                                        className="w-full px-6 py-5 bg-white border border-slate-200 rounded-[2rem] text-sm font-bold text-slate-800 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-400 transition-all resize-none h-36 shadow-inner"
                                        placeholder="ระบุรายละเอียดเพิ่มเติม..."
                                    />
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="flex items-start gap-5 mb-10 pb-6 border-b border-slate-50 relative z-10">
                                <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0">
                                    <TbBox size={32} />
                                </div>
                                <div className="flex-1 flex flex-col md:flex-row justify-between items-center gap-6">
                                    <div>
                                        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">รายการอุปกรณ์ที่จ่ายค้าง</h2>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">Gift Item Distribution List</p>
                                    </div>
                                    <div className="flex items-center gap-3 w-full md:w-auto">
                                        <div className="relative group w-full md:w-64">
                                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
                                            <input className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-inner" placeholder="ค้นหารหัส/ชื่อ..." />
                                        </div>
                                        <button className="px-6 py-3 bg-orange-600 text-white rounded-2xl text-sm font-bold hover:bg-orange-700 transition-all active:scale-95 shadow-lg shadow-orange-100 flex items-center gap-2 shrink-0">
                                            <TbPlus size={18} /> เพิ่มรายการ
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="border border-slate-100 rounded-[2.5rem] overflow-hidden shadow-inner bg-slate-50/20">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-white border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                            <th className="px-10 py-6 text-center w-20">#</th>
                                            <th className="px-10 py-6">รหัสอุปกรณ์ / ชื่ออุปกรณ์</th>
                                            <th className="px-10 py-6 text-center">แถม</th>
                                            <th className="px-10 py-6 text-center">จำนวนเบิก</th>
                                            <th className="px-10 py-6 text-right">ราคา/หน่วย</th>
                                            <th className="px-10 py-6 text-center w-24">จัดการ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        <tr className="hover:bg-orange-50/30 transition-all">
                                            <td className="px-10 py-8 text-center text-slate-300 font-bold">1</td>
                                            <td className="px-10 py-8">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-slate-800 font-bold">ACC-001</span>
                                                    <span className="text-slate-400 text-xs font-bold">พรมปูพื้นรถยนต์ (Premium Mat)</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-8 text-center">
                                                <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-bold border border-emerald-100">Y</span>
                                            </td>
                                            <td className="px-10 py-8 text-center">
                                                <div className="inline-block px-4 py-2 bg-orange-50 rounded-xl text-orange-600 font-bold">1.00</div>
                                            </td>
                                            <td className="px-10 py-8 text-right text-slate-800 font-bold">550.00</td>
                                            <td className="px-10 py-8 text-center">
                                                <button className="p-3 text-slate-300 hover:text-rose-600 transition-all rounded-2xl hover:bg-rose-50">
                                                    <TbTrash size={20} />
                                                </button>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>
            </div>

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
                                    <h3 className="text-lg font-bold text-white tracking-tight">สอบถามใบจ่ายค้างของแถม</h3>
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
                                    <option value="customer">ชื่อลูกค้า</option>
                                    <option value="chassis">เลขตัวถัง</option>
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
                                            <th className={`px-6 py-6 ${inquirySearchType === 'customer' ? 'bg-orange-50/60 text-orange-600' : ''}`}>รายชื่อลูกค้า</th>
                                            <th className={`px-6 py-6 ${inquirySearchType === 'chassis' ? 'bg-orange-50/60 text-orange-600' : ''}`}>เลขตัวถัง</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                        {MOCK_INQUIRY_RECORDS.filter(r => 
                                            r.docNo.toLowerCase().includes(inquirySearch.toLowerCase()) || 
                                            r.customer.toLowerCase().includes(inquirySearch.toLowerCase()) ||
                                            r.chassis.toLowerCase().includes(inquirySearch.toLowerCase())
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
                                                <td className={`px-6 py-5 font-bold ${inquirySearchType === 'customer' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{p.customer}</td>
                                                <td className={`px-6 py-5 font-bold ${inquirySearchType === 'chassis' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{p.chassis}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex justify-between items-center px-10 py-6 border-t border-slate-100 bg-white">
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em]">
                                    {MOCK_INQUIRY_RECORDS.length} รายการ — <span className="text-slate-500 italic">ดับเบิลคลิกเพื่อเลือก</span>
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

            {showEmployeeSelect && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-[#0f172a]/60 backdrop-blur-md" onClick={() => setShowEmployeeSelect(false)} />
                    <div className="relative w-full max-w-lg bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/20">
                        <div className="p-10 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
                            <div className="flex items-center gap-5">
                                <div className="w-14 h-14 bg-orange-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-orange-100">
                                    <TbUser size={28} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-gray-800 tracking-tight">เลือกพนักงาน</h3>
                                    <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mt-1 italic">Authorized Personnel Selection</p>
                                </div>
                            </div>
                            <button onClick={() => setShowEmployeeSelect(false)} className="p-3 bg-white text-gray-400 hover:text-rose-500 rounded-2xl transition-all shadow-sm border border-gray-100 active:scale-95">
                                <TbX size={24} />
                            </button>
                        </div>
                        <div className="p-10 space-y-6">
                            <div className="relative group">
                                <TbSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                                <input className="w-full pl-13 pr-6 py-4 bg-slate-50 border border-gray-100 rounded-[2rem] text-sm font-bold outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-inner" placeholder="ค้นหาชื่อหรือรหัสพนักงาน..." />
                            </div>
                            <div className="space-y-3 max-h-[450px] overflow-y-auto pr-3 custom-scrollbar">
                                {['SP137 - สมพร ใจดี', 'SP138 - มานะ มั่นคง', 'SP139 - วิไล สวยงาม'].map((emp) => (
                                    <button 
                                        key={emp}
                                        onClick={() => { setSelectedEmployee(emp); setShowEmployeeSelect(false); }}
                                        className={`w-full p-6 text-left rounded-[2rem] border transition-all flex items-center gap-5 group relative overflow-hidden ${selectedEmployee === emp ? 'bg-orange-600 border-orange-600 text-white shadow-xl shadow-orange-100' : 'bg-white border-gray-100 text-gray-600 hover:bg-orange-50 hover:border-orange-200'}`}
                                    >
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${selectedEmployee === emp ? 'bg-white/20 text-white' : 'bg-gray-50 text-gray-400 group-hover:text-orange-500'}`}>
                                            <TbUser size={22} />
                                        </div>
                                        <div className="flex flex-col gap-0.5">
                                            <span className="text-sm font-bold">{emp}</span>
                                            <span className={`text-[10px] font-bold uppercase tracking-wider ${selectedEmployee === emp ? 'text-white/60' : 'text-gray-300 group-hover:text-orange-300'}`}>Sales Personnel</span>
                                        </div>
                                        {selectedEmployee === emp && (
                                            <div className="ml-auto w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                                                <TbCheck className="text-white" size={18} />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <ScrollToTop />
        </div>
    );
};

export default PremiumsBacklogPage;
