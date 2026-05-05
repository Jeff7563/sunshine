/**
 * หน้า "บันทึกของแถมค้างรับ" (Backlog Gift Distribution)
 * ทำหน้าที่:
 * 1. จัดการและบันทึกการจ่ายของแถมที่ลูกค้ายังไม่ได้รับในวันออกรถ (ค้างจ่าย)
 * 2. ค้นหาเลขที่สัญญาที่ยังติดค้างของแถม
 * 3. ติดตามสถานะการส่งมอบของแถมย้อนหลังให้ครบถ้วน
 */
import React, { useState } from 'react';
import { 
    TbSearch, TbPlus, TbTrash, 
    TbTruckDelivery, TbUser,
    TbCheck, TbX, TbInfoCircle, TbCalendar,
    TbSettings, TbFileText,
    TbClipboardCheck,
    TbHistory,
    TbBox
} from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop, SearchBar, StickyFormHeader, SummaryCard } from '../../../stock/components';
import Swal from 'sweetalert2';

const PremiumsBacklogPage: React.FC = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');
    const [showEmployeeSelect, setShowEmployeeSelect] = useState(false);
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState('SP137 - สมพร ใจดี');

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
        <div className="bg-[#f8fafc] min-h-screen font-sans">
            {/* 📍 Sticky Header Standard V4 */}
            <StickyFormHeader 
                title="บันทึกจ่ายค้างของแถม (Backlog Distribution)"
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
                onNew={() => {}} 
                recorderName="SP137 (แอดมิน)"
                recordDate="25 เม.ย. 2569"
                docNo="BL-2604XXXX"
                docLabel="เลขที่ใบจ่ายค้าง"
                topOffset="top-[64px]"
            />

            <div className="max-w-[1600px] mx-auto p-10 space-y-10 flex flex-col">
                {/* Tabs Section Standard V4 */}
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden flex">
                    <button 
                        onClick={() => {
                            setActiveTab('info');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`px-10 py-3 text-base font-semibold transition-all border-r border-gray-50 ${activeTab === 'info' ? 'bg-white text-orange-600 border-t-2 border-t-orange-500' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        ข้อมูลการจ่ายของ
                    </button>
                    <button 
                        onClick={() => {
                            setActiveTab('items');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`px-10 py-3 text-base font-semibold transition-all border-r border-gray-50 ${activeTab === 'items' ? 'bg-white text-orange-600 border-t-2 border-t-orange-500' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        รายการอุปกรณ์
                    </button>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 p-8 overflow-y-auto bg-slate-50/30">
                    {activeTab === 'info' ? (
                        <div className="grid grid-cols-12 gap-8">
                            {/* Left & Middle Columns (Form Fields) */}
                            <div className="col-span-8 bg-white border border-gray-200 rounded-lg p-10 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                                
                                <div className="flex items-center gap-4">
                                    <label className="w-36 text-base font-semibold text-gray-500 text-right shrink-0">เลขตัวถัง</label>
                                    <div className="relative flex-1 group">
                                        <input className="text-base font-semibold w-full px-4 py-2 bg-white border border-gray-300 rounded text-gray-700 outline-none focus:border-orange-500 transition-all" placeholder="ใส่เลขตัวถัง..." />
                                        <TbSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <label className="w-36 text-base font-semibold text-gray-500 text-right shrink-0">วันที่</label>
                                    <div className="relative flex-1">
                                        <input defaultValue="25/04/2026" className="text-base font-semibold w-full px-4 py-2 bg-white border border-gray-300 rounded text-gray-700 outline-none focus:border-orange-500 transition-all" />
                                        <TbCalendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <label className="w-36 text-base font-semibold text-gray-500 text-right shrink-0">เลขที่สัญญา</label>
                                    <input readOnly placeholder="---" className="text-base font-semibold flex-1 px-4 py-2 bg-slate-50 border border-gray-200 rounded text-gray-400 outline-none" />
                                </div>

                                <div className="flex items-center gap-4">
                                    <label className="w-36 text-base font-semibold text-gray-500 text-right shrink-0">พนักงานผู้ทำรายการ</label>
                                    <div onClick={() => setShowEmployeeSelect(true)} className="relative flex-1 cursor-pointer">
                                        <div className="text-base font-semibold w-full px-4 py-2 bg-white border border-gray-300 rounded text-gray-700 hover:border-orange-500 transition-all">
                                            {selectedEmployee}
                                        </div>
                                        <TbSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <label className="w-36 text-base font-semibold text-gray-500 text-right shrink-0">สาขาที่เบิกของแถม</label>
                                    <div className="relative flex-1">
                                        <div className="text-base font-semibold w-full px-4 py-2 bg-slate-50 border border-gray-200 rounded text-gray-400">
                                            01 - สำนักงานใหญ่
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Side Panel (Status & Remarks) */}
                            <div className="col-span-4 space-y-4">
                                <div className="bg-white border-2 border-rose-500 rounded-lg p-6 flex flex-col items-center gap-1 shadow-sm">
                                    <span className="text-sm font-semibold text-gray-400">เลขที่เอกสาร (ฉบับร่าง)</span>
                                    <span className="text-2xl font-bold text-rose-600">BL-2604000042</span>
                                </div>

                                <div className="bg-white rounded-lg border border-gray-200 p-8 space-y-6 shadow-sm">
                                    <div className="flex items-center gap-4 py-2 border-b border-gray-50">
                                        <input type="checkbox" id="urgent" className="w-4 h-4 text-orange-600 border-gray-400 rounded focus:ring-orange-500" />
                                        <label htmlFor="urgent" className="text-base font-semibold text-gray-600">รายการเร่งด่วน (Urgent)</label>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-sm font-semibold text-gray-400 ml-1">หมายเหตุ (Remarks)</label>
                                        <textarea 
                                            className="w-full h-32 px-4 py-3 bg-white border border-gray-200 rounded-xl text-base font-semibold text-gray-700 outline-none focus:border-orange-500 transition-all resize-none shadow-sm"
                                            placeholder="ระบุรายละเอียดเพิ่มเติม..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-8">
                            <div className="bg-slate-900 rounded-[32px] p-8 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl relative overflow-hidden group">
                                <div className="flex flex-col md:flex-row items-center gap-8 w-full md:w-auto relative z-10">
                                    <div className="p-4 bg-white/5 border border-white/10 text-orange-500 rounded-2xl shadow-inner backdrop-blur-sm">
                                        <TbBox size={28} />
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        <h3 className="text-xl font-semibold text-white">รายการของแถมที่จ่าย</h3>
                                        <div className="relative group/search w-full md:w-80">
                                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                            <input className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-base font-semibold text-white placeholder:text-slate-600 outline-none focus:bg-white/10 focus:border-orange-500 transition-all shadow-inner" placeholder="ค้นหารหัสสินค้า / Partno..." />
                                        </div>
                                    </div>
                                </div>
                                <button className="flex items-center gap-2 px-8 py-4 bg-orange-600 text-white rounded-xl text-base font-semibold hover:bg-orange-700 transition-all active:scale-95 shadow-lg relative z-10">
                                    <TbPlus size={20} /> เพิ่มรายการใหม่
                                </button>
                            </div>

                            <div className="bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden flex flex-col">
                                <table className="w-full text-left border-collapse">
                                    <thead className="text-sm font-semibold">
                                        <tr className="bg-slate-50 text-slate-500 border-b border-gray-200">
                                            <th className="px-8 py-4 text-center w-20">#</th>
                                            <th className="px-8 py-4">รหัสอุปกรณ์ / ชื่ออุปกรณ์</th>
                                            <th className="px-8 py-4 text-center">แถม (Y/N)</th>
                                            <th className="px-8 py-4 text-center">จำนวนสั่ง</th>
                                            <th className="px-8 py-4 text-center">จำนวนเบิก</th>
                                            <th className="px-8 py-4 text-right">ราคา/หน่วย</th>
                                            <th className="px-8 py-4 text-center w-24">จัดการ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50 text-sm font-semibold">
                                        <tr className="hover:bg-gray-50/30 transition-all">
                                            <td className="px-8 py-8 text-center text-gray-300">1</td>
                                            <td className="px-8 py-8">
                                                <div className="flex flex-col">
                                                    <span className="text-gray-800">ACC-001</span>
                                                    <span className="text-gray-400">พรมปูพื้นรถยนต์ (Premium Mat)</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-8 text-center text-orange-500">Y</td>
                                            <td className="px-8 py-8 text-center text-gray-400">1.00</td>
                                            <td className="px-8 py-8 text-center">
                                                <div className="inline-block px-3 py-1.5 bg-orange-50 rounded-lg text-orange-600">1.00</div>
                                            </td>
                                            <td className="px-8 py-8 text-right text-gray-800">550.00</td>
                                            <td className="px-8 py-8 text-center">
                                                <button className="p-3 text-gray-300 hover:text-rose-600 transition-all rounded-xl hover:bg-rose-50">
                                                    <TbTrash size={20} />
                                                </button>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

            {/* Modals styling... (Inquiry & Employee Select) */}

            {/* Modals styling... (Inquiry & Employee Select) */}
            {showInquiryModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-[#0f172a]/60 backdrop-blur-md" onClick={() => setShowInquiryModal(false)} />
                    <div className="relative w-full max-w-5xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <div>
                                <h3 className="text-2xl font-bold text-gray-800">สอบถามใบรับรถเข้าสต็อก</h3>
                                <p className="text-sm font-semibold text-orange-500 mt-1">ค้นหาข้อมูลการรับรถเข้าคลัง (Stock Receipt Inquiry)</p>
                            </div>
                            <button onClick={() => setShowInquiryModal(false)} className="p-3 bg-white text-gray-400 hover:text-rose-500 rounded-2xl transition-all shadow-sm border border-gray-100">
                                <TbX size={24} />
                            </button>
                        </div>

                        <div className="p-8 space-y-8">
                            <div className="flex flex-wrap items-center gap-6 bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
                                <div className="flex flex-col gap-2 min-w-[200px]">
                                    <span className="text-sm font-semibold text-gray-400 ml-1">ค้นหาตาม</span>
                                    <select className="px-6 py-3 bg-gray-50 border border-gray-100 rounded-xl text-base font-semibold outline-none focus:bg-white focus:border-orange-500 transition-all appearance-none shadow-inner">
                                        <option>เลขที่ใบรับ</option>
                                        <option>วันที่รับ</option>
                                        <option>ผู้จำหน่าย</option>
                                        <option>เลขตัวถัง</option>
                                    </select>
                                </div>
                                <div className="flex-1 flex flex-col gap-2">
                                    <span className="text-sm font-semibold text-gray-400 ml-1">คำค้นหา</span>
                                    <div className="relative group">
                                        <TbSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500" />
                                        <input 
                                            className="w-full pl-12 pr-6 py-3 bg-gray-50 border border-gray-100 rounded-xl text-base font-semibold outline-none focus:bg-white focus:border-orange-500 transition-all shadow-inner" 
                                            placeholder="พิมพ์คำค้นหา..." 
                                        />
                                    </div>
                                </div>
                                <button className="mt-6 flex items-center gap-2 px-10 py-3.5 bg-orange-600 text-white rounded-xl text-base font-semibold hover:bg-orange-700 transition-all shadow-lg active:scale-95">
                                    <TbSearch size={18} /> ค้นหาข้อมูล
                                </button>
                            </div>

                            <div className="border border-gray-100 rounded-[32px] overflow-hidden min-h-[350px] shadow-inner bg-gray-50/30">
                                <table className="w-full text-left">
                                    <thead className="bg-white border-b border-gray-100 text-sm font-semibold text-gray-400">
                                        <tr>
                                            <th className="px-8 py-5">เลขที่ใบรับ</th>
                                            <th className="px-8 py-5">วันที่รับ</th>
                                            <th className="px-8 py-5">ผู้จำหน่าย</th>
                                            <th className="px-8 py-5">เลขตัวถัง</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-semibold">
                                        <tr>
                                            <td colSpan={4} className="px-8 py-24 text-center">
                                                <div className="flex flex-col items-center gap-4 text-gray-300">
                                                    <div className="p-6 bg-white rounded-full shadow-sm border border-gray-50">
                                                        <TbInfoCircle size={48} className="opacity-50" />
                                                    </div>
                                                    <p className="text-sm font-semibold">กรุณาพิมพ์คำค้นหาเพื่อแสดงข้อมูล</p>
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex justify-between items-center pt-4">
                                <span className="text-sm font-semibold text-gray-400">0 รายการ — ดับเบิลคลิกเพื่อเลือก</span>
                                <div className="flex gap-4">
                                    <button 
                                        onClick={() => setShowInquiryModal(false)}
                                        className="px-8 py-3 text-base font-semibold text-gray-500 hover:text-gray-800 transition-all"
                                    >
                                        ยกเลิก
                                    </button>
                                    <button 
                                        disabled
                                        className="px-12 py-3 bg-gray-200 text-white rounded-xl text-base font-semibold cursor-not-allowed shadow-sm"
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
                    <div className="relative w-full max-w-md bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <div>
                                <h3 className="text-2xl font-bold text-gray-800">เลือกพนักงาน</h3>
                                <p className="text-sm font-semibold text-orange-500 mt-1">เลือกพนักงานผู้ทำรายการ (Select Employee)</p>
                            </div>
                            <button onClick={() => setShowEmployeeSelect(false)} className="p-2 bg-white text-gray-400 hover:text-rose-500 rounded-xl transition-all shadow-sm border border-gray-100">
                                <TbX size={20} />
                            </button>
                        </div>
                        <div className="p-6 space-y-3">
                            <div className="relative mb-6">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-base font-semibold outline-none focus:bg-white focus:border-orange-500 transition-all shadow-inner" placeholder="ค้นหาพนักงาน..." />
                            </div>
                            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                {['SP137 - สมพร ใจดี', 'SP138 - มานะ มั่นคง', 'SP139 - วิไล สวยงาม'].map((emp) => (
                                    <button 
                                        key={emp}
                                        onClick={() => { setSelectedEmployee(emp); setShowEmployeeSelect(false); }}
                                        className={`w-full p-5 text-left rounded-2xl border transition-all flex items-center gap-4 group ${selectedEmployee === emp ? 'bg-orange-600 border-orange-600 text-white shadow-lg' : 'bg-white border-gray-100 text-gray-600 hover:bg-gray-50 hover:border-orange-200'}`}
                                    >
                                        <div className={`p-3 rounded-xl transition-colors ${selectedEmployee === emp ? 'bg-white/20 text-white' : 'bg-gray-50 text-gray-300 group-hover:text-orange-500'}`}>
                                            <TbUser size={20} />
                                        </div>
                                        <span className="text-base font-semibold">{emp}</span>
                                        {selectedEmployee === emp && <TbCheck className="ml-auto text-white" size={20} />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Footer Tag */}
            <div className="max-w-7xl mx-auto mt-8 flex items-center justify-center gap-3 opacity-30">
                <TbSettings className="text-gray-400" />
                <p className="text-sm font-semibold text-gray-400">Backlog Gift Control Module • Sunshine System</p>
            </div>
        </div>
    </div>
    );
};

export default PremiumsBacklogPage;
