/**
 * หน้า "ปรับปรุงราคาขายสินค้า" (Premiums Price Update Page) - V4 Standard (Combined View)
 * ทำหน้าที่จัดการและอัปเดตราคาขายของสินค้าพรีเมียมและอะไหล่แบบหลายระดับ
 */
import React, { useState } from 'react';
import { 
    TbSearch, TbPlus, TbTrash, 
    TbHistory, TbUser, TbCurrencyDollar, TbCalendar,
    TbInfoCircle, TbTrendingUp,
    TbSettings, TbPackage, TbReceipt, TbClock
} from 'react-icons/tb';
import Swal from 'sweetalert2';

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

const PremiumsPriceUpdatePage: React.FC = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');

    const submitPriceUpdate = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก',
            text: 'คุณต้องการบันทึกการเปลี่ยนแปลงราคาสินค้าใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#f97316',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'ตกลง',
            cancelButtonText: 'ยกเลิก',
            customClass: {
                popup: 'rounded-3xl',
                confirmButton: 'rounded-xl px-8 py-3 font-bold',
                cancelButton: 'rounded-xl px-8 py-3 font-bold'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({
                    title: 'สำเร็จ!',
                    text: 'บันทึกการปรับปรุงราคาเรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: '#f97316',
                    customClass: {
                        popup: 'rounded-3xl',
                        confirmButton: 'rounded-xl px-8 py-3 font-bold'
                    }
                });
                setView('list');
            }
        });
    };

    // --- VIEW: LIST (HISTORY) ---
    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans space-y-8">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    {/* Header Section Standard V4 */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                        <PageHeader 
                            icon={TbCurrencyDollar} 
                            title="ปรับปรุงราคาขาย" 
                            onBack={() => window.history.back()}
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'ปรับปรุงราคาขาย', active: true }
                            ]} 
                        />
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <button 
                                onClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95 group"
                            >
                                <TbPlus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                                บันทึกราคาใหม่
                            </button>
                        </div>
                    </div>

                    {/* Statistics Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <SummaryCard label="รออัปเดตราคา" value="3" unit="รายการ" icon={TbHistory} color="orange" />
                        <SummaryCard label="รายการราคาทั้งหมด" value="1,280" unit="SKU" icon={TbPackage} color="indigo" />
                        <SummaryCard label="การปรับเปลี่ยนล่าสุด" value="10:30" unit="วันนี้" icon={TbTrendingUp} color="emerald" />
                    </div>

                    {/* History Table Standard V4 */}
                    <DashboardMainTable 
                        title="ประวัติการปรับปรุงราคาล่าสุด"
                        subtitle="Multi-Level Pricing History"
                        icon={TbHistory}
                        data={[
                            { id: 1, docNo: 'PRC-26040001', date: '25/04/2026', staff: 'สมพร ใจดี', count: 12, status: 'U' },
                            { id: 2, docNo: 'PRC-26040002', date: '24/04/2026', staff: 'สมพร ใจดี', count: 5, status: 'W' },
                            { id: 3, docNo: 'PRC-26040003', date: '23/04/2026', staff: 'สมชาย รักดี', count: 8, status: 'U' },
                        ].filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.staff.toLowerCase().includes(search.toLowerCase()))}
                        columns={[
                            { 
                                header: 'เลขที่เอกสาร', 
                                key: 'docNo', 
                                className: 'text-orange-600 font-black tracking-tight group-hover:underline',
                                width: '180px'
                            },
                            { header: 'วันที่ปรับปรุง', key: 'date', width: '140px' },
                            { header: 'ผู้บันทึกรายการ', key: 'staff' },
                            { 
                                header: 'จำนวนรายการ', 
                                render: (item: any) => `${item.count} SKU`, 
                                align: 'center', 
                                className: 'font-black text-slate-700' 
                            },
                            { 
                                header: 'สถานะ', 
                                render: (item: any) => (
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                                        item.status === 'U' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100 animate-pulse'
                                    }`}>
                                        {item.status === 'U' ? 'อัปเดตแล้ว' : 'รออัปเดต'}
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
                                    placeholder="ค้นหาเลขที่เอกสาร, พนักงาน..."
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

    // --- VIEW: ENTRY (COMBINED FORM) ---
    return (
        <div className="bg-[#f8fafc] min-h-screen font-sans">
            <StickyFormHeader 
                title="บันทึกราคาขายใหม่ (Pricing Record)"
                icon={TbCurrencyDollar}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ปรับปรุงราคาขาย', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={submitPriceUpdate}
                onExit={() => setView('list')}
                onNew={() => {}}
                recorderName="SP137 (แอดมิน)"
                recordDate="25 เม.ย. 2569"
                docNo="PRC-26040004"
                docLabel="เลขที่เอกสารราคา"
                topOffset="top-[64px]"
            />

            <main className="max-w-[1600px] mx-auto p-10 space-y-10">
                {/* 📍 Upper Section: Info & Stats Combined */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    <div className="lg:col-span-8">
                        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-10 relative overflow-hidden h-full">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-1.5 h-6 bg-orange-600 rounded-full" />
                                <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">ข้อมูลพื้นฐานการปรับปรุงราคา</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                                <FormRow label="วันที่เริ่มมีผล" icon={TbCalendar}>
                                    <input type="date" className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm" defaultValue="2026-04-25" />
                                </FormRow>
                                <FormRow label="พนักงานผู้บันทึก" icon={TbUser}>
                                    <input className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-400 outline-none cursor-not-allowed" value="SP137 - สมพร ใจดี" readOnly />
                                </FormRow>
                                <div className="md:col-span-2">
                                    <div className="p-5 bg-blue-50 border border-blue-100 rounded-[2rem] flex items-center gap-4">
                                        <div className="p-2.5 bg-white rounded-xl text-blue-500 shadow-sm border border-blue-50 shrink-0">
                                            <TbInfoCircle size={22} />
                                        </div>
                                        <p className="text-xs font-bold text-blue-700 leading-relaxed">
                                            ราคาใหม่จะมีผลในการคำนวณเบิกจ่าย และแสดงผลในหน้ารายการสินค้าทันทีนับจากวันที่ที่ระบุเป็นวันที่เริ่มมีผล (Effective Date) กรุณาตรวจสอบความถูกต้องก่อนบันทึก
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-4">
                        <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-slate-200 relative overflow-hidden h-full group">
                            <TbCurrencyDollar className="absolute -right-6 -bottom-6 text-white/5 group-hover:scale-110 transition-transform duration-700" size={240} />
                            <div className="relative z-10 space-y-8">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-orange-500 border border-white/5 shadow-inner">
                                        <TbTrendingUp size={24} />
                                    </div>
                                    <h4 className="text-lg font-black tracking-tight uppercase">สรุปการเปลี่ยนแปลง</h4>
                                </div>
                                <div className="space-y-6">
                                    <div className="flex justify-between items-end border-b border-white/10 pb-4">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">รายการที่ปรับราคา</span>
                                            <span className="text-3xl font-black text-orange-500 tracking-tighter">1 รายการ</span>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">สถานะ</span>
                                            <span className="text-xs font-black text-emerald-400 uppercase tracking-widest bg-emerald-400/10 px-3 py-1 rounded-full">พร้อมบันทึก</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5">
                                        <TbClock className="text-orange-500" size={20} />
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">บันทึกเวลาล่าสุด</span>
                                            <span className="text-sm font-bold">25/04/2026 07:00</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 📍 Lower Section: Items Table */}
                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-slate-900 p-8 flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            <div className="w-14 h-14 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center text-orange-500 shadow-inner">
                                <TbReceipt size={32} />
                            </div>
                            <div>
                                <h4 className="text-xl font-black text-white uppercase tracking-tight">รายการราคาสินค้า (SKU Setup)</h4>
                                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1 italic">Configure Pricing Levels for Selected Items</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="bg-white/5 px-6 py-3 rounded-2xl flex items-center gap-3 border border-white/5 hidden md:flex">
                                <div className="relative">
                                    <TbSettings className="text-orange-500 animate-spin-slow" size={20} />
                                    <div className="absolute inset-0 bg-orange-500 rounded-full blur-lg opacity-20 animate-pulse" />
                                </div>
                                <span className="text-[10px] font-black text-white uppercase tracking-widest">Auto-Calculation Mode</span>
                            </div>
                            <button className="flex items-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl text-sm font-black hover:bg-orange-700 transition-all active:scale-95 shadow-xl shadow-orange-900/20 group">
                                <TbPlus size={20} className="group-hover:rotate-90 transition-transform" /> เพิ่มรายการ (F2)
                            </button>
                        </div>
                    </div>

                    <div className="p-8">
                        <div className="overflow-x-auto border border-slate-100 rounded-[2rem] shadow-inner bg-slate-50/20">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="bg-slate-800 text-white">
                                        <th className="px-6 py-6 w-20 text-center" rowSpan={2}>#</th>
                                        <th className="px-8 py-6 text-left border-r border-white/5" rowSpan={2}>รหัสสินค้า / รายการ</th>
                                        <th className="px-6 py-3 text-center border-b border-white/5" colSpan={3}>ราคาใหม่ (New)</th>
                                        <th className="px-6 py-3 text-center border-b border-white/5 bg-slate-700" colSpan={3}>ราคาเดิม (Old)</th>
                                        <th className="px-6 py-6 w-24 text-center" rowSpan={2}>จัดการ</th>
                                    </tr>
                                    <tr className="bg-slate-900 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                        <th className="px-4 py-3 text-right border-r border-white/5">Level 1</th>
                                        <th className="px-4 py-3 text-right border-r border-white/5">Level 2</th>
                                        <th className="px-4 py-3 text-right border-r border-white/5 text-orange-500">Level 3</th>
                                        <th className="px-4 py-3 text-right border-r border-white/5 bg-slate-800/50">Level 1</th>
                                        <th className="px-4 py-3 text-right border-r border-white/5 bg-slate-800/50">Level 2</th>
                                        <th className="px-4 py-3 text-right bg-slate-800/50">Level 3</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white/50 font-sans">
                                    <tr className="border-b border-slate-100 group hover:bg-orange-50/40 transition-all">
                                        <td className="px-6 py-8 text-center text-slate-300 font-black">1</td>
                                        <td className="px-8 py-8 border-r border-slate-100">
                                            <div className="flex gap-2 items-center">
                                                <span className="text-orange-600 font-black tracking-tight">GIFT-001</span>
                                                <TbSearch className="text-slate-300 group-hover:text-orange-400 cursor-pointer" />
                                            </div>
                                            <p className="text-[11px] font-black text-slate-400 mt-1 uppercase tracking-tight">หมวกกันน็อคเต็มใบ Premium</p>
                                        </td>
                                        <td className="px-3 border-r border-slate-100">
                                            <input type="text" defaultValue="1,250.00" className="w-full px-3 py-3 bg-orange-50/50 border border-orange-100 rounded-xl text-right text-base font-black text-orange-700 outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 transition-all shadow-inner" />
                                        </td>
                                        <td className="px-3 border-r border-slate-100">
                                            <input type="text" defaultValue="1,100.00" className="w-full px-3 py-3 bg-orange-50/50 border border-orange-100 rounded-xl text-right text-base font-black text-orange-700 outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 transition-all shadow-inner" />
                                        </td>
                                        <td className="px-3 border-r border-slate-100">
                                            <input type="text" defaultValue="1,000.00" className="w-full px-3 py-3 bg-orange-50/50 border border-orange-100 rounded-xl text-right text-base font-black text-orange-700 outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 transition-all shadow-inner" />
                                        </td>
                                        <td className="px-6 text-right text-slate-400 border-r border-slate-100 bg-slate-50/50 font-black text-sm">1,100.00</td>
                                        <td className="px-6 text-right text-slate-400 border-r border-slate-100 bg-slate-50/50 font-black text-sm">1,000.00</td>
                                        <td className="px-6 text-right text-slate-400 bg-slate-50/50 font-black text-sm">900.00</td>
                                        <td className="px-6 py-8 text-center">
                                            <button className="w-10 h-10 flex items-center justify-center text-slate-200 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all active:scale-90 mx-auto"><TbTrash size={22} /></button>
                                        </td>
                                    </tr>
                                    {[...Array(2)].map((_, i) => (
                                        <tr key={i} className="border-b border-slate-50 h-24">
                                            <td className="px-6 text-center text-slate-100 font-black">{i + 2}</td>
                                            <td className="px-8 border-r border-slate-50"></td>
                                            <td className="px-3 border-r border-slate-50"></td>
                                            <td className="px-3 border-r border-slate-50"></td>
                                            <td className="px-3 border-r border-slate-50"></td>
                                            <td className="px-6 border-r border-slate-50 bg-slate-50/10"></td>
                                            <td className="px-6 border-r border-slate-50 bg-slate-50/10"></td>
                                            <td className="px-6 bg-slate-50/10"></td>
                                            <td className="px-6 text-center"></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-4 opacity-30 py-4">
                    <TbInfoCircle className="text-slate-400" size={20} />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Premium Multi-Level Pricing Module • Sunshine System V4</p>
                </div>
            </main>
            <ScrollToTop />
        </div>
    );
};

export default PremiumsPriceUpdatePage;
