/**
 * หน้า "บันทึกใบเบิกสินค้าของแถม" (Premiums Withdrawal / Picking Slip)
 * ปรับปรุงดีไซน์ให้เป็นแบบ Enterprise High-Density (Premium Orange)
 * ตามรูปแบบของหน้าบันทึกรับสินค้า (Sunshine Design System)
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbClipboardList, TbSearch, TbPlus, TbX, TbPrinter, 
    TbDownload, TbFileText,
    TbLayoutGrid, TbCheck,
    TbInfoCircle
} from 'react-icons/tb';
import * as XLSX from 'xlsx';
import { PageHeader, DashboardMainTable, ScrollToTop, SearchBar, StickyFormHeader } from '../../../stock/components';

const PremiumsWithdrawalPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [tab, setTab] = useState<'info' | 'items'>('info');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [showAddItem, setShowAddItem] = useState(false);
    const [search, setSearch] = useState('');

    // Data State (ข้อมูลเดิมห้ามเปลี่ยน)
    const [records] = useState<any[]>([
        { id: 1, docNo: '01PK-260400265', date: '22/04/2026', customer: 'นางสาว สินาภรณ์ วงค์เจริญ', total: 1845.00, status: 'เบิกแล้ว' },
        { id: 2, docNo: '01PK-260400264', date: '21/04/2026', customer: 'นาย มานะ ขยันเรียน', total: 1250.00, status: 'เบิกแล้ว' },
    ]);

    const [form, setForm] = useState({
        saleType: 'retail', // retail | wholesale
        saleTypeCode: '02',
        docNo: '01PK-260400265',
        date: '2026-04-22',
        branch: '01',
        salePerson: 'SP137',
        customerCode: '01ARS0010716',
        customerName: 'นางสาว สินาภรณ์ วงค์เจริญ',
        campaignCode: '',
        tankNo: '',
        fromHistory: false,
        discountRule: 'A',
        shippingLocation: '',
        vatType: 'exclude', // include | exclude
        discountItemBaht: false,
        remark: '',
        invoiceRef: '01CS-260400243',
        vatRate: 0.00,
        discountRate: 0.00,
        saleLevel: '2',
        autoInvoice: false
    });

    const [withdrawalItems] = useState([
        { code: '16700-KWW-641', orderQty: 1, receiveQty: 1, net: 1, bo: 'N', free: 'N', unitPrice: 2000, disc1: 10, disc2: 0, disc3: 0, total: 1800, name: 'ชุดปั๊มน้ำมันเชื้อเพลิง110รุ่นกลาง' },
        { code: '17572-KWB-600', orderQty: 1, receiveQty: 1, net: 1, bo: 'N', free: 'N', unitPrice: 50, disc1: 10, disc2: 0, disc3: 0, total: 45, name: 'โอริงปั๊มน้ำมัน' },
    ]);

    // Logic Functions
    const exportToExcel = () => {
        const rows = records.map(r => ({
            'เลขที่ใบเบิก': r.docNo,
            'วันที่': r.date,
            'ลูกค้า': r.customer,
            'ยอดรวม': r.total,
            'สถานะ': r.status
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, `withdrawal-history.xlsx`);
    };

    const submitWithdrawal = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกข้อมูล',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกใบเบิกสินค้าเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    // Helper Component for Form Layout
    const FormRow = ({ label, icon: Icon, children }: any) => (
        <div className="flex items-center gap-6 group">
            <div className="w-40 flex flex-col items-end gap-0.5 shrink-0">
                <span className="text-sm font-semibold text-slate-700 transition-colors group-focus-within:text-orange-500">{label}</span>
            </div>
            <div className="flex-1 relative">
                {children}
                {Icon && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-orange-500 transition-colors pointer-events-none">
                        <Icon size={16} />
                    </div>
                )}
            </div>
        </div>
    );

    // --- VIEW: LIST ---
    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    {/* Header Section Standard V4 */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                        <PageHeader 
                            icon={TbClipboardList} 
                            title="บันทึกใบเบิกสินค้า (Picking Slip)" 
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'ใบเบิกสินค้า', active: true }
                            ]} 
                        />
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <button 
                                onClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95"
                            >
                                <TbPlus size={20} /> เบิกสินค้าใหม่
                            </button>
                            <button 
                                onClick={exportToExcel} 
                                className="p-3.5 bg-white border border-slate-200 text-slate-400 hover:text-emerald-600 hover:border-emerald-200 rounded-2xl transition-all shadow-sm hover:shadow-emerald-50 active:scale-95"
                                title="Export History"
                            >
                                <TbDownload size={22} />
                            </button>
                        </div>
                    </div>

                    {/* History Table Standard V4 */}
                    <DashboardMainTable 
                        title="รายการใบเบิกล่าสุด"
                        subtitle="Recent Picking Slips History"
                        icon={TbClipboardList}
                        data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.customer.toLowerCase().includes(search.toLowerCase()))}
                        columns={[
                            { 
                                header: 'เลขที่ใบเบิก', 
                                key: 'docNo', 
                                className: 'text-orange-600 font-black tracking-tight group-hover:underline',
                                width: '180px'
                            },
                            { header: 'วันที่เบิก', key: 'date', width: '140px' },
                            { header: 'ชื่อลูกค้า', key: 'customer' },
                            { 
                                header: 'ยอดรวม', 
                                render: (item: any) => item.total.toLocaleString(), 
                                align: 'right', 
                                className: 'font-black text-slate-900' 
                            },
                            { 
                                header: 'สถานะ', 
                                render: (item: any) => (
                                    <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100 shadow-sm">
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
                                    placeholder="ค้นหาเลขที่ใบเบิก, ชื่อลูกค้า..."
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

    // --- VIEW: ENTRY ---
    return (
        <div className="bg-[#f8fafc] min-h-screen font-sans">
            {/* 📍 Sticky Header Standard V4 */}
            <StickyFormHeader 
                title="บันทึกใบเบิกสินค้า (Picking Slip)"
                icon={TbClipboardList}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ใบเบิกสินค้า', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={submitWithdrawal}
                onExit={() => setView('list')}
                onNew={() => {}} // Reset logic if needed
                recorderName="SP137 (แอดมิน)"
                recordDate="22 เม.ย. 2569"
                docNo={form.docNo}
                docLabel="เลขที่เอกสารเบิก"
                topOffset="top-[64px]"
            />

            <div className="max-w-[1600px] mx-auto p-10 space-y-10 flex flex-col">

                {/* Tabs */}
                <div className="flex bg-white p-1.5 rounded-3xl border border-slate-200 shadow-sm w-fit">
                    <button 
                        onClick={() => {
                            setTab('info');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`px-10 py-3 rounded-[20px] text-xs font-black uppercase tracking-widest transition-all ${tab === 'info' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        ข้อมูลการเบิกสินค้า
                    </button>
                    <button 
                        onClick={() => {
                            setTab('items');
                            setTimeout(() => {
                                document.getElementById('items-table-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }, 100);
                        }}
                        className={`px-10 py-3 rounded-[20px] text-xs font-black uppercase tracking-widest transition-all ${tab === 'items' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        รายการสินค้า ({withdrawalItems.length})
                    </button>
                </div>

                {/* Body Content */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    
                    {/* Left Column (Main Form) */}
                    <div className="lg:col-span-8 space-y-10">
                        <div className="bg-white border border-slate-200 shadow-sm rounded-[32px] p-12 flex flex-col space-y-10 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-32 h-32 bg-orange-50 rounded-full blur-3xl -ml-16 -mt-16 opacity-50" />
                            
                            <div className="flex items-center gap-5 relative z-10">
                                <div className="w-10 h-10 bg-orange-50 text-orange-600 flex items-center justify-center rounded-xl border border-orange-100 shadow-sm">
                                    <TbFileText size={20} />
                                </div>
                                <h3 className="text-xl font-black text-slate-800 tracking-tight">บันทึกข้อมูลเอกสารใบเบิก</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8 relative z-10">
                                <FormRow label="ประเภทการขาย">
                                    <div className="flex gap-2 p-1 bg-slate-50 border border-slate-100 rounded-xl">
                                        <button 
                                            onClick={() => setForm({...form, saleType: 'retail'})}
                                            className={`flex-1 py-2.5 rounded-lg text-xs font-black transition-all ${form.saleType === 'retail' ? 'bg-white text-orange-600 shadow-sm ring-1 ring-slate-100' : 'text-slate-400'}`}
                                        >
                                            ขายปลีก
                                        </button>
                                        <button 
                                            onClick={() => setForm({...form, saleType: 'wholesale'})}
                                            className={`flex-1 py-2.5 rounded-lg text-xs font-black transition-all ${form.saleType === 'wholesale' ? 'bg-white text-orange-600 shadow-sm ring-1 ring-slate-100' : 'text-slate-400'}`}
                                        >
                                            ขายส่ง
                                        </button>
                                    </div>
                                </FormRow>

                                <FormRow label="ประเภทการขาย" icon={TbSearch}>
                                    <input className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.saleTypeCode} />
                                </FormRow>

                                <FormRow label="สาขาที่เบิก" icon={TbSearch}>
                                    <input className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.branch} />
                                </FormRow>

                                <FormRow label="พนักงานขาย" icon={TbSearch}>
                                    <input className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.salePerson} />
                                </FormRow>

                                <FormRow label="รหัสลูกค้า" icon={TbSearch}>
                                    <input className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.customerCode} />
                                </FormRow>

                                <FormRow label="ชื่อลูกค้า">
                                    <input className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-400 outline-none cursor-not-allowed" value={form.customerName} readOnly />
                                </FormRow>

                                <FormRow label="เลขถังรถ" icon={TbSearch}>
                                    <input className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.tankNo} />
                                </FormRow>

                                <FormRow label="วันที่เบิก">
                                    <input type="date" className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.date} />
                                </FormRow>

                                <FormRow label="รหัสแคมเปญ" icon={TbSearch}>
                                    <input className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.campaignCode} />
                                </FormRow>

                                <FormRow label="สถานที่ส่งสินค้า" icon={TbSearch}>
                                    <input className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.shippingLocation} />
                                </FormRow>
                            </div>

                            <div className="bg-slate-50/50 rounded-3xl p-8 border border-slate-100 space-y-6 relative z-10">
                                <div className="flex items-center gap-3 mb-2">
                                    <TbInfoCircle className="text-orange-500" size={18} />
                                    <span className="text-sm font-semibold text-slate-700">เกณฑ์การให้ส่วนลด</span>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {[
                                        { id: 'A', label: 'ยึดตามรหัสลูกค้า' },
                                        { id: 'C', label: 'ยึดตามกลุ่มลูกค้า' },
                                        { id: 'B', label: 'ยึดตามประเภทขาย' },
                                        { id: 'D', label: 'D).B+C+กลุ่มสินค้า' },
                                    ].map((rule) => (
                                        <button 
                                            key={rule.id}
                                            onClick={() => setForm({...form, discountRule: rule.id})}
                                            className={`px-4 py-4 rounded-2xl text-sm font-semibold transition-all border ${form.discountRule === rule.id ? 'bg-orange-600 border-orange-500 text-white shadow-lg' : 'bg-white border-slate-200 text-slate-700 hover:border-orange-300'}`}
                                        >
                                            {rule.id}). {rule.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column (Card Summary) - Cream Theme */}
                    <div className="lg:col-span-4 flex flex-col gap-8">
                        <div className="bg-[#fffdfa] border border-orange-100 shadow-xl shadow-orange-100/50 rounded-[40px] p-10 flex flex-col space-y-10 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-6 text-orange-50 pointer-events-none">
                                <TbFileText size={120} />
                            </div>

                            <div className="space-y-2 pb-6 border-b border-orange-100 relative z-10">
                                <p className="text-[11px] font-black text-orange-400 uppercase tracking-widest">เลขที่ใบเบิกสินค้า</p>
                                <p className="text-3xl font-black text-orange-600 tracking-tight leading-none">{form.docNo}</p>
                            </div>

                            <div className="space-y-6 relative z-10">
                                <div className="flex items-center justify-between">
                                    <p className="text-[11px] font-black text-orange-500 uppercase tracking-widest block flex items-center gap-2">
                                        <TbCheck size={16} /> ออกใบกำกับอัตโนมัติ
                                    </p>
                                    <div 
                                        onClick={() => setForm({...form, autoInvoice: !form.autoInvoice})}
                                        className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-all ${form.autoInvoice ? 'bg-orange-100' : 'bg-slate-200'}`}
                                    >
                                        <div className={`w-4 h-4 rounded-full transition-all ${form.autoInvoice ? 'bg-orange-500 ml-6' : 'bg-white'}`} />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <p className="text-[11px] font-black text-orange-500 uppercase tracking-widest block flex items-center gap-2">
                                        <TbLayoutGrid size={16} /> ป้อนจำนวนเงินแบบ
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-orange-50 rounded-2xl border border-orange-100">
                                        <button 
                                            onClick={() => setForm({...form, vatType: 'include'})}
                                            className={`py-3 rounded-xl text-xs font-black transition-all ${form.vatType === 'include' ? 'bg-orange-600 text-white shadow-md' : 'text-orange-600 hover:text-orange-800'}`}
                                        >
                                            รวม VAT
                                        </button>
                                        <button 
                                            onClick={() => setForm({...form, vatType: 'exclude'})}
                                            className={`py-3 rounded-xl text-xs font-black transition-all ${form.vatType === 'exclude' ? 'bg-orange-600 text-white shadow-md' : 'text-orange-600 hover:text-orange-800'}`}
                                        >
                                            แยก VAT
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-orange-100">
                                    <div className="flex justify-between items-center text-orange-600">
                                        <span className="text-[11px] font-black uppercase tracking-widest text-orange-400">อัตราภาษี</span>
                                        <span className="text-sm font-black">{form.vatRate.toFixed(2)} %</span>
                                    </div>
                                    <div className="flex justify-between items-center text-orange-600">
                                        <span className="text-[11px] font-black uppercase tracking-widest text-orange-400">ส่วนลด</span>
                                        <span className="text-sm font-black">{form.discountRate.toFixed(2)} %</span>
                                    </div>
                                    <div className="flex justify-between items-center text-orange-600">
                                        <span className="text-[11px] font-black uppercase tracking-widest text-orange-400">ระดับการขาย</span>
                                        <span className="text-sm font-black">{form.saleLevel}</span>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-6">
                                    <p className="text-[11px] font-black text-orange-500 uppercase tracking-widest block flex items-center gap-2">
                                        <TbFileText size={16} /> หมายเหตุเพิ่มเติม
                                    </p>
                                    <textarea
                                        className="w-full h-32 px-6 py-5 bg-white border border-orange-200 rounded-[24px] text-sm font-bold text-slate-600 placeholder:text-slate-300 outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-50 transition-all resize-none shadow-sm"
                                        placeholder="ระบุข้อความ..."
                                        value={form.remark}
                                        onChange={(e) => setForm({...form, remark: e.target.value})}
                                    />
                                </div>

                                <div className="pt-6">
                                    <button
                                        onClick={() => setShowInquiryModal(true)}
                                        className="w-full py-5 bg-white text-orange-600 rounded-[24px] text-sm font-black uppercase tracking-widest hover:bg-orange-50 border border-orange-200 transition-all shadow-sm flex items-center justify-center gap-3"
                                    >
                                        <TbSearch size={20} /> ค้นหาประวัติ / ใบกำกับ
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Invoice Ref Label */}
                        <div className="bg-white border border-slate-200 rounded-3xl p-8 flex items-center justify-between shadow-sm">
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ใบส่งของ / ใบกำกับเดิม</span>
                                <span className="text-lg font-black text-slate-800">{form.invoiceRef || '-'}</span>
                            </div>
                            <button className="p-4 bg-slate-50 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-2xl transition-all border border-slate-100">
                                <TbPrinter size={24} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Items Tab View (Rendered inside main body conditionally) */}
                {tab === 'items' && (
                    <div id="items-table-section" className="space-y-6 animate-in fade-in duration-500 relative z-50">
                        {/* Add Item Form (Inline) */}
                        {showAddItem && (
                            <div className="bg-white border border-slate-200 shadow-sm rounded-[2.5rem] p-8 animate-in slide-in-from-top-4 duration-300">
                                <h4 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
                                    <TbPlus className="text-orange-500" size={24} /> เพิ่มรายการสินค้าที่เบิกใหม่
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                                    <div className="md:col-span-5">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">ค้นหาสินค้า (รหัส / ชื่อ)</label>
                                        <div className="relative">
                                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input type="text" className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-50 outline-none transition-all" placeholder="พิมพ์เพื่อค้นหาสินค้า..." autoFocus />
                                        </div>
                                    </div>
                                    <div className="md:col-span-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">จำนวน (ชิ้น)</label>
                                        <input type="number" min="1" className="w-full h-12 px-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-50 outline-none transition-all" placeholder="1" defaultValue="1" />
                                    </div>
                                    <div className="md:col-span-4 flex items-end gap-3">
                                        <button 
                                            onClick={() => setShowAddItem(false)}
                                            className="h-12 px-6 bg-slate-100 text-slate-500 rounded-2xl text-sm font-black hover:bg-slate-200 transition-all flex-1"
                                        >
                                            ยกเลิก
                                        </button>
                                        <button 
                                            onClick={() => setShowAddItem(false)}
                                            className="h-12 px-6 bg-orange-600 text-white rounded-2xl text-sm font-black hover:bg-orange-700 shadow-lg shadow-orange-200 transition-all flex-1 flex items-center justify-center gap-2"
                                        >
                                            <TbCheck size={18} /> บันทึก
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        <DashboardMainTable
                            title="รายการสินค้าที่เบิก"
                            subtitle={`จำนวนทั้งหมด ${withdrawalItems.length} รายการ`}
                            icon={TbLayoutGrid}
                            isWhiteHeader={true}
                            data={withdrawalItems}
                            headerActions={
                                <div className="flex gap-3">
                                    <button 
                                        onClick={() => setShowAddItem(!showAddItem)}
                                        className={`px-6 py-3 border rounded-xl font-black text-xs transition-all shadow-sm flex items-center gap-2 ${showAddItem ? 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-orange-600'}`}
                                    >
                                        {showAddItem ? <TbX size={16} /> : <TbPlus size={16} className="text-orange-500" />} 
                                        {showAddItem ? 'ปิดหน้าต่าง' : 'เพิ่มรายการ'}
                                    </button>
                                    <button className="px-6 py-3 bg-slate-900 text-white rounded-xl font-black text-xs hover:bg-slate-800 transition-all shadow-lg flex items-center gap-2">
                                        <TbCheck size={16} /> ตรวจสอบสต๊อก
                                    </button>
                                </div>
                            }
                            columns={[
                                {
                                    header: 'รหัสสินค้า / รายการ',
                                    render: (item: any) => (
                                        <div className="flex flex-col gap-1">
                                            <span className="text-orange-600 font-black text-sm">{item.code}</span>
                                            <span className="text-slate-400 text-xs font-semibold">{item.name}</span>
                                        </div>
                                    )
                                },
                                { header: 'ยอดสั่ง', key: 'orderQty', align: 'right', className: 'text-slate-700' },
                                { header: 'ยอดรับ', key: 'receiveQty', align: 'right', className: 'text-slate-700' },
                                { header: 'Net', key: 'net', align: 'center', className: 'text-slate-400 font-black bg-slate-50/50' },
                                { header: 'B/O', key: 'bo', align: 'center', className: 'text-rose-500 font-black' },
                                { header: 'ฟรี', key: 'free', align: 'center', className: 'text-rose-500 font-black' },
                                { header: 'ราคา/หน่วย', render: (item: any) => item.unitPrice.toLocaleString(), align: 'right', className: 'text-slate-500' },
                                { header: 'ราคาสุทธิ', render: (item: any) => item.total.toLocaleString(), align: 'right', className: 'font-black text-slate-900 bg-orange-50/30' }
                            ]}
                            footer={
                                <div className="bg-[#0f172a] p-8 md:p-12 flex flex-col md:flex-row items-center justify-between text-white">
                                    <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16 w-full md:w-auto">
                                        <div className="flex flex-col gap-2 text-center md:text-left">
                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ยอดรวมก่อนลด</span>
                                            <span className="text-2xl font-black text-white">2,050.00 <span className="text-sm text-slate-600 ml-1">THB</span></span>
                                        </div>
                                        <div className="hidden md:block w-px h-12 bg-slate-800" />
                                        <div className="flex flex-col gap-2 text-center md:text-left">
                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ส่วนลดรวม</span>
                                            <span className="text-2xl font-black text-rose-500">205.00 <span className="text-sm text-slate-600 ml-1">THB</span></span>
                                        </div>
                                    </div>
                                    <div className="flex items-center md:items-end flex-col mt-8 md:mt-0 w-full md:w-auto p-6 md:p-0 bg-slate-800/50 md:bg-transparent rounded-3xl">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">ราคาสุทธิ (รวมภาษี)</span>
                                        <div className="flex items-baseline gap-3">
                                            <span className="text-5xl md:text-6xl font-black text-orange-500 leading-none tracking-tight">1,845.00</span>
                                            <span className="text-2xl font-black text-orange-600 uppercase">THB</span>
                                        </div>
                                    </div>
                                </div>
                            }
                        />
                    </div>
                )}
            </div>

            {/* Inquiry Modal (Modernized) */}
            {showInquiryModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                    <div className="relative w-full max-w-5xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h3 className="text-2xl font-black text-slate-800 tracking-tight">สอบถามใบรับสินค้าเข้าสต็อก</h3>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Search Historical Receiving Logs</p>
                            </div>
                            <button onClick={() => setShowInquiryModal(false)} className="p-3 bg-white text-slate-400 hover:text-rose-500 rounded-2xl transition-all shadow-sm border border-slate-200">
                                <TbX size={24} />
                            </button>
                        </div>
                        <div className="p-10 space-y-8">
                            <div className="flex flex-col md:flex-row items-center gap-6 bg-slate-50/50 p-6 rounded-3xl border border-slate-100">
                                <select className="h-12 px-5 bg-white border border-slate-200 rounded-2xl text-sm font-black text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm min-w-[180px]">
                                    <option>เลขที่ใบรับ</option>
                                    <option>วันที่รับ</option>
                                    <option>ผู้จำหน่าย</option>
                                    <option>เลขตัวถัง</option>
                                </select>
                                <div className="flex-1 relative">
                                    <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input className="w-full h-12 pl-12 pr-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" placeholder="พิมพ์คำค้นหา..." />
                                </div>
                                <button className="h-12 px-10 bg-slate-900 text-white rounded-2xl text-sm font-black hover:bg-slate-800 transition-all shadow-xl shadow-slate-200">ค้นหา</button>
                            </div>
                            <div className="border border-slate-100 rounded-[32px] overflow-hidden shadow-sm h-64 flex items-center justify-center bg-slate-50/50">
                                <div className="flex flex-col items-center gap-4 text-slate-300">
                                    <TbSearch size={64} className="opacity-10" />
                                    <p className="text-sm font-black uppercase tracking-widest">กรุณาพิมพ์เพื่อค้นหา</p>
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <button onClick={() => setShowInquiryModal(false)} className="px-10 py-3 bg-slate-100 text-slate-400 rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-slate-200 transition-all">ปิดหน้าต่าง</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Scroll to Top button for Entry view */}
            <ScrollToTop />
        </div>
    );
};

export default PremiumsWithdrawalPage;
