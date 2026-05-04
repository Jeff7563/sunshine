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
    TbReceipt, TbInfoCircle
} from 'react-icons/tb';
import * as XLSX from 'xlsx';

const PremiumsWithdrawalPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [tab, setTab] = useState<'info' | 'items'>('info');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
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
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest transition-colors group-focus-within:text-orange-500">{label}</span>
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
                    {/* Header Section */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center gap-5">
                            <div className="w-12 h-12 bg-orange-600 flex items-center justify-center rounded-2xl shadow-lg shadow-orange-200">
                                <TbClipboardList className="text-white" size={28} />
                            </div>
                            <div className="flex flex-col">
                                <h1 className="text-2xl font-black text-slate-800 tracking-tight">บันทึกใบเบิกสินค้า (Picking Slip)</h1>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Manage Premiums & Spare Parts Withdrawal</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <button onClick={() => setView('entry')} className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl font-black text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-200 active:scale-95">
                                <TbPlus size={20} /> เบิกสินค้าใหม่
                            </button>
                            <button onClick={exportToExcel} className="p-3.5 bg-white border border-slate-200 text-slate-400 hover:text-emerald-600 hover:border-emerald-200 rounded-2xl transition-all shadow-sm hover:shadow-emerald-50 active:scale-95">
                                <TbDownload size={22} />
                            </button>
                        </div>
                    </div>

                    {/* Table Section */}
                    <div className="bg-white border border-slate-200 rounded-[32px] shadow-sm overflow-hidden flex flex-col">
                        <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-6 bg-slate-50/30">
                            <h3 className="text-xl font-black text-slate-800 tracking-tight">รายการใบเบิกล่าสุด</h3>
                            <div className="relative w-full md:w-96 group">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-orange-500 transition-colors" size={20} />
                                <input 
                                    className="w-full pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 placeholder:text-slate-300 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all"
                                    placeholder="ค้นหาเลขที่ใบเบิก..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                                    <tr>
                                        <th className="px-8 py-5">เลขที่ใบเบิก</th>
                                        <th className="px-8 py-5">วันที่เบิก</th>
                                        <th className="px-8 py-5">ชื่อลูกค้า</th>
                                        <th className="px-8 py-5 text-right">ยอดรวม</th>
                                        <th className="px-8 py-5 text-center">สถานะ</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 text-sm font-bold">
                                    {records.map(r => (
                                        <tr key={r.id} className="hover:bg-orange-50/30 transition-colors cursor-pointer group" onClick={() => setView('entry')}>
                                            <td className="px-8 py-6 text-orange-600 font-black tracking-tight">{r.docNo}</td>
                                            <td className="px-8 py-6 text-slate-500">{r.date}</td>
                                            <td className="px-8 py-6 text-slate-800">{r.customer}</td>
                                            <td className="px-8 py-6 text-right font-black text-slate-900">{r.total.toLocaleString()}</td>
                                            <td className="px-8 py-6 text-center">
                                                <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100 shadow-sm">
                                                    {r.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // --- VIEW: ENTRY ---
    return (
        <div className="p-8 bg-[#f8fafc] min-h-screen font-sans">
            <div className="max-w-[1600px] mx-auto space-y-8 flex flex-col">
                
                {/* Header Actions */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-5">
                        <div className="w-12 h-12 bg-orange-100 text-orange-600 flex items-center justify-center rounded-2xl shadow-sm border border-orange-200">
                            <TbClipboardList size={28} />
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-2xl font-black text-slate-800 tracking-tight">บันทึกใบเบิกสินค้า</h1>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1 tracking-[0.2em]">Create New Picking Slip</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <button onClick={() => setView('list')} className="p-3.5 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 rounded-2xl transition-all shadow-sm active:scale-95">
                            <TbX size={22} />
                        </button>
                        <div className="w-px h-10 bg-slate-100 mx-2" />
                        <button onClick={() => {}} className="px-8 py-3.5 bg-white border border-slate-200 text-slate-700 rounded-2xl font-black text-sm hover:bg-slate-50 transition-all shadow-sm active:scale-95 flex items-center gap-3">
                            <TbPlus size={20} className="text-orange-500" /> เริ่มรายการใหม่
                        </button>
                        <button onClick={submitWithdrawal} className="px-10 py-3.5 bg-orange-600 text-white rounded-2xl font-black text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-200 active:scale-95 flex items-center gap-3">
                            <TbCheck size={20} /> บันทึกข้อมูล
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex bg-white p-1.5 rounded-3xl border border-slate-200 shadow-sm w-fit">
                    <button 
                        onClick={() => setTab('info')}
                        className={`px-10 py-3 rounded-[20px] text-xs font-black uppercase tracking-widest transition-all ${tab === 'info' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        ข้อมูลการเบิกสินค้า
                    </button>
                    <button 
                        onClick={() => setTab('items')}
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
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">เกณฑ์การให้ส่วนลด</span>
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
                                            className={`px-4 py-4 rounded-2xl text-xs font-black transition-all border ${form.discountRule === rule.id ? 'bg-orange-600 border-orange-500 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400 hover:border-orange-200'}`}
                                        >
                                            {rule.id}). {rule.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column (Card Summary) */}
                    <div className="lg:col-span-4 flex flex-col gap-8">
                        <div className="bg-orange-600 border border-orange-500 shadow-xl shadow-orange-200/50 rounded-[32px] p-10 flex flex-col space-y-10 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-6 text-white/10 pointer-events-none">
                                <TbReceipt size={100} />
                            </div>

                            <div className="space-y-2 pb-6 border-b border-orange-500/30 relative z-10">
                                <p className="text-[10px] font-black text-orange-100 uppercase tracking-widest">เลขที่ใบเบิกสินค้า</p>
                                <p className="text-3xl font-black text-white tracking-tight leading-none">{form.docNo}</p>
                            </div>

                            <div className="space-y-6 relative z-10">
                                <div className="flex items-center justify-between">
                                    <p className="text-[10px] font-black text-orange-100 uppercase tracking-widest block flex items-center gap-2">
                                        <TbCheck size={14} /> ออกใบกำกับอัตโนมัติ
                                    </p>
                                    <div 
                                        onClick={() => setForm({...form, autoInvoice: !form.autoInvoice})}
                                        className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-all ${form.autoInvoice ? 'bg-white' : 'bg-orange-700'}`}
                                    >
                                        <div className={`w-4 h-4 rounded-full transition-all ${form.autoInvoice ? 'bg-orange-600 ml-6' : 'bg-orange-400'}`} />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <p className="text-[10px] font-black text-orange-100 uppercase tracking-widest block flex items-center gap-2">
                                        <TbLayoutGrid size={14} /> ป้อนจำนวนเงินแบบ
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-md">
                                        <button 
                                            onClick={() => setForm({...form, vatType: 'include'})}
                                            className={`py-3 rounded-xl text-xs font-black transition-all ${form.vatType === 'include' ? 'bg-white text-orange-600 shadow-lg' : 'text-orange-100 hover:text-white'}`}
                                        >
                                            รวม VAT
                                        </button>
                                        <button 
                                            onClick={() => setForm({...form, vatType: 'exclude'})}
                                            className={`py-3 rounded-xl text-xs font-black transition-all ${form.vatType === 'exclude' ? 'bg-white text-orange-600 shadow-lg' : 'text-orange-100 hover:text-white'}`}
                                        >
                                            แยก VAT
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-orange-500/30">
                                    <div className="flex justify-between items-center text-orange-100">
                                        <span className="text-[10px] font-black uppercase tracking-widest">อัตราภาษี</span>
                                        <span className="text-sm font-black">{form.vatRate.toFixed(2)} %</span>
                                    </div>
                                    <div className="flex justify-between items-center text-orange-100">
                                        <span className="text-[10px] font-black uppercase tracking-widest">ส่วนลด</span>
                                        <span className="text-sm font-black">{form.discountRate.toFixed(2)} %</span>
                                    </div>
                                    <div className="flex justify-between items-center text-orange-100">
                                        <span className="text-[10px] font-black uppercase tracking-widest">ระดับการขาย</span>
                                        <span className="text-sm font-black">{form.saleLevel}</span>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-6">
                                    <p className="text-[10px] font-black text-orange-100 uppercase tracking-widest block flex items-center gap-2">
                                        <TbFileText size={14} /> หมายเหตุ (Remarks)
                                    </p>
                                    <textarea 
                                        className="w-full h-32 px-6 py-5 bg-white/10 border border-white/20 rounded-[24px] text-sm font-bold text-white placeholder:text-orange-200/50 outline-none focus:bg-white/20 focus:border-white/40 transition-all resize-none shadow-inner"
                                        placeholder="ระบุข้อความ..."
                                        value={form.remark}
                                        onChange={(e) => setForm({...form, remark: e.target.value})}
                                    />
                                </div>

                                <div className="pt-6">
                                    <button 
                                        onClick={() => setShowInquiryModal(true)}
                                        className="w-full py-5 bg-white text-orange-600 rounded-[24px] text-sm font-black uppercase tracking-widest hover:bg-orange-50 transition-all shadow-xl shadow-orange-900/20 flex items-center justify-center gap-3"
                                    >
                                        <TbSearch size={20} /> ค้นหาประวัติ / ใบกำกับ
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Invoice Ref Label */}
                        <div className="bg-slate-900 rounded-3xl p-8 text-white flex items-center justify-between shadow-lg">
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ใบส่งของ / ใบกำกับเดิม</span>
                                <span className="text-lg font-black text-orange-400">{form.invoiceRef}</span>
                            </div>
                            <button className="p-4 bg-slate-800 text-slate-400 hover:text-white rounded-2xl transition-all shadow-inner border border-slate-700">
                                <TbPrinter size={24} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Items Tab View (Rendered inside main body conditionally) */}
                {tab === 'items' && (
                    <div className="bg-white border border-slate-200 shadow-sm rounded-[40px] overflow-hidden animate-in fade-in duration-500 relative z-50">
                        <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                            <h3 className="text-xl font-black text-slate-800 tracking-tight">รายการสินค้าที่เบิก</h3>
                            <div className="flex gap-4">
                                <button className="px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-black text-xs hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2">
                                    <TbPlus size={16} className="text-orange-500" /> เพิ่มรายการ
                                </button>
                                <button className="px-6 py-3 bg-slate-900 text-white rounded-xl font-black text-xs hover:bg-slate-800 transition-all shadow-lg flex items-center gap-2">
                                    <TbCheck size={16} /> ตรวจสอบสต๊อก
                                </button>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                                    <tr>
                                        <th className="px-8 py-5">รหัสสินค้า / รายการ</th>
                                        <th className="px-8 py-5 text-right">ยอดสั่ง</th>
                                        <th className="px-8 py-5 text-right">ยอดรับ</th>
                                        <th className="px-8 py-5 text-center">Net</th>
                                        <th className="px-8 py-5 text-center">B/O</th>
                                        <th className="px-8 py-5 text-center">ฟรี</th>
                                        <th className="px-8 py-5 text-right">ราคา/หน่วย</th>
                                        <th className="px-8 py-5 text-right">ราคาสุทธิ</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 text-sm font-bold">
                                    {withdrawalItems.map((item, i) => (
                                        <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-orange-600 font-black">{item.code}</span>
                                                    <span className="text-slate-400 text-xs">{item.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-right text-slate-700">{item.orderQty}</td>
                                            <td className="px-8 py-6 text-right text-slate-700">{item.receiveQty}</td>
                                            <td className="px-8 py-6 text-center text-slate-400 font-black">{item.net}</td>
                                            <td className="px-8 py-6 text-center text-rose-500 font-black">{item.bo}</td>
                                            <td className="px-8 py-6 text-center text-rose-500 font-black">{item.free}</td>
                                            <td className="px-8 py-6 text-right text-slate-500">{item.unitPrice.toLocaleString()}</td>
                                            <td className="px-8 py-6 text-right font-black text-slate-900">{item.total.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {/* Summary Bar for Items */}
                        <div className="bg-[#0f172a] p-10 flex flex-col md:flex-row items-center justify-between text-white border-t border-slate-800">
                            <div className="flex items-center gap-10">
                                <div className="flex flex-col gap-1">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ยอดรวมก่อนลด</span>
                                    <span className="text-2xl font-black text-white">2,050.00 <span className="text-xs text-slate-600">THB</span></span>
                                </div>
                                <div className="w-px h-10 bg-slate-800" />
                                <div className="flex flex-col gap-1">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ส่วนลดรวม</span>
                                    <span className="text-2xl font-black text-rose-500">205.00 <span className="text-xs text-slate-600">THB</span></span>
                                </div>
                            </div>
                            <div className="flex items-end flex-col">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">ราคาสุทธิ (รวมภาษี)</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-5xl font-black text-orange-500 leading-none tracking-tight">1,845.00</span>
                                    <span className="text-2xl font-black text-orange-600 uppercase">THB</span>
                                </div>
                            </div>
                        </div>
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
        </div>
    );
};

export default PremiumsWithdrawalPage;
