/**
 * หน้า "บันทึกใบกำกับภาษีย้อนหลัง" (Premiums Retroactive Tax Invoice)
 * ระบบสำหรับจัดการบันทึกข้อมูลใบกำกับภาษีซื้อย้อนหลังสำหรับรายการสินค้าพรีเมียม
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbFileInvoice, TbPlus, TbFileText, 
    TbDownload, TbUser, TbFolder 
} from 'react-icons/tb';
import * as XLSX from 'xlsx';
import { PageHeader, DashboardMainTable, ScrollToTop, SearchBar, StickyFormHeader } from '../../../stock/components';

const PremiumsRetroactiveTaxPage = () => {
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [records] = useState<any[]>([
        { id: 1, taxInvoiceNo: 'TAX-7714-SS', issueDate: '2026-04-09', sellerBuyer: 'บริษัท ไทยฮอนด้า จำกัด', taxId: '0105536071049', detail: 'หมวกกันน็อกเต็มใบ (LOT-A)', amount: 10500.00, vat: 735.00, total: 11235.00, status: 'เรียบร้อย' },
        { id: 2, taxInvoiceNo: 'TAX-8820-AP', issueDate: '2026-04-10', sellerBuyer: 'บริษัท เอ.พี. ฮอนด้า จำกัด', taxId: '0105523000556', detail: 'ชุดเสื้อกันฝนพรีเมียม', amount: 4500.00, vat: 315.00, total: 4815.00, status: 'เรียบร้อย' },
    ]);

    const [form, setForm] = useState({
        taxInvoiceNo: '',
        issueDate: new Date().toISOString().split('T')[0],
        sellerBuyer: '',
        taxId: '',
        detail: '',
        amount: 0,
        vat: 0,
        reason: '',
        authorizedSignature: 'Z6'
    });

    const exportToExcel = () => {
        const rows = records.map(r => ({
            'เลขที่ใบกำกับภาษี': r.taxInvoiceNo,
            'วันที่ออกเอกสาร': r.issueDate,
            'ชื่อผู้ขาย/ผู้ซื้อ': r.sellerBuyer,
            'เลขประจำตัวผู้เสียภาษี': r.taxId,
            'รายละเอียด': r.detail,
            'มูลค่าสินค้า': r.amount,
            'VAT': r.vat,
            'ยอดรวมทั้งสิ้น': r.total,
            'สถานะ': r.status
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, `retroactive-tax-history.xlsx`);
    };

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกข้อมูล',
            text: 'คุณต้องการบันทึกใบกำกับภาษีย้อนหลังใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                        <PageHeader 
                            icon={TbFileInvoice} 
                            title="บันทึกใบกำกับภาษีย้อนหลัง" 
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'จัดการภาษีซื้อ', active: true }
                            ]} 
                        />
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <button 
                                onClick={() => setView('entry')} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3.5 bg-orange-600 text-white rounded-2xl text-sm font-bold hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95"
                            >
                                <TbPlus size={20} /> บันทึกใหม่
                            </button>
                            <button 
                                onClick={exportToExcel} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3.5 bg-white border border-slate-200 text-slate-600 rounded-2xl text-sm font-bold hover:bg-slate-50 transition-all shadow-sm active:scale-95"
                            >
                                <TbDownload size={20} /> Export
                            </button>
                        </div>
                    </div>

                    <DashboardMainTable 
                        title="รายการประวัติใบกำกับภาษีย้อนหลัง"
                        subtitle="History of Retroactive Tax Invoices"
                        icon={TbFileText}
                        data={records.filter(r => r.taxInvoiceNo.toLowerCase().includes(search.toLowerCase()) || r.sellerBuyer.toLowerCase().includes(search.toLowerCase()))}
                        columns={[
                            { header: 'เลขที่ใบกำกับภาษี', key: 'taxInvoiceNo', className: 'text-orange-600 font-bold', width: '180px' },
                            { header: 'วันที่ออกเอกสาร', key: 'issueDate', width: '140px' },
                            { header: 'ชื่อผู้ขาย/ผู้ซื้อ', key: 'sellerBuyer' },
                            { header: 'มูลค่าสินค้า', key: 'amount', align: 'right', className: 'font-bold' },
                            { header: 'VAT', key: 'vat', align: 'right', className: 'text-slate-500' },
                            { header: 'ยอดรวมทั้งสิ้น', key: 'total', align: 'right', className: 'text-orange-600 font-bold' },
                            { 
                                header: 'สถานะ', 
                                render: (_: any) => (
                                    <span className="px-4 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-bold border border-emerald-100">
                                        เรียบร้อย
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
                                    placeholder="ค้นหาเลขที่ใบกำกับ, ชื่อคู่ค้า..."
                                />
                            </div>
                        }
                    />
                </div>
                <ScrollToTop />
            </div>
        );
    }

    return (
        <div className="bg-[#f8fafc] min-h-screen pb-20 font-sans">
            <StickyFormHeader 
                title="บันทึกใบกำกับภาษีย้อนหลัง"
                icon={TbFileInvoice}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'จัดการภาษีซื้อ', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={handleSave}
                onExit={() => setView('list')}
                docNo={form.taxInvoiceNo || '---'}
                docLabel="เลขที่ใบกำกับภาษี"
                recorderName={form.authorizedSignature}
                recordDate={form.issueDate}
                topOffset="top-[64px]"
            />

            <div className="max-w-[1400px] mx-auto p-10 space-y-8">
                <div className="bg-white border border-slate-200 shadow-sm rounded-[32px] p-12 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                        <TbFileInvoice size={140} />
                    </div>

                    <div className="flex items-start gap-5 mb-10 pb-6 border-b border-slate-50 relative z-10">
                        <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0">
                            <TbFileInvoice size={32} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">ข้อมูลใบกำกับภาษี</h2>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1 italic leading-none">TAX INVOICE DETAILS & FINANCIAL INFORMATION</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-10 relative z-10">
                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">เลขที่ใบกำกับภาษี</label>
                            <input 
                                type="text"
                                value={form.taxInvoiceNo}
                                onChange={(e) => setForm({...form, taxInvoiceNo: e.target.value})}
                                className="w-full px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all"
                                placeholder="ระบุเลขที่ใบกำกับ..."
                            />
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">วันที่ออกเอกสาร</label>
                            <input 
                                type="date"
                                value={form.issueDate}
                                onChange={(e) => setForm({...form, issueDate: e.target.value})}
                                className="w-full px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all"
                            />
                        </div>

                        <div className="lg:col-span-1 flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">เลขประจำตัวผู้เสียภาษี</label>
                            <input 
                                type="text"
                                value={form.taxId}
                                onChange={(e) => setForm({...form, taxId: e.target.value})}
                                className="w-full px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all"
                                placeholder="เลขประจำตัว 13 หลัก..."
                            />
                        </div>

                        <div className="md:col-span-2 flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">ชื่อผู้ขาย/ผู้ซื้อ</label>
                            <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500 transition-all bg-white shadow-sm">
                                <input 
                                    type="text"
                                    value={form.sellerBuyer}
                                    onChange={(e) => setForm({...form, sellerBuyer: e.target.value})}
                                    className="flex-1 px-6 py-3.5 text-sm font-bold border-none outline-none bg-transparent text-slate-800 placeholder:text-slate-300"
                                    placeholder="ระบุชื่อบริษัทหรือชื่อบุคคล..."
                                />
                                <button className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0">
                                    <TbFolder size={22} />
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1 font-italic underline decoration-orange-300">มูลค่าสินค้า/บริการ</label>
                            <input 
                                type="number"
                                value={form.amount}
                                onChange={(e) => setForm({...form, amount: parseFloat(e.target.value) || 0})}
                                className="w-full px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden"
                            />
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">ภาษีมูลค่าเพิ่ม (VAT 7%)</label>
                            <input 
                                type="number"
                                value={form.vat}
                                onChange={(e) => setForm({...form, vat: parseFloat(e.target.value) || 0})}
                                className="w-full px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden"
                            />
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">ยอดรวมทั้งสิ้น</label>
                            <div className="w-full px-6 py-3.5 text-sm font-bold border border-slate-50 rounded-2xl bg-slate-50/50 text-orange-600 flex items-center">
                                {form.amount + form.vat}
                            </div>
                        </div>

                        <div className="md:col-span-2 flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">รายละเอียดสินค้า/บริการ</label>
                            <input 
                                type="text"
                                value={form.detail}
                                onChange={(e) => setForm({...form, detail: e.target.value})}
                                className="w-full px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all"
                                placeholder="ระบุรายละเอียดรายการ..."
                            />
                        </div>

                        <div className="md:col-span-3 flex flex-col gap-2">
                            <label className="text-sm font-bold text-slate-600 ml-1">เหตุผลที่ออกย้อนหลัง (เช่น เอกสารตกหล่น, แก้ไขข้อมูล)</label>
                            <textarea 
                                value={form.reason}
                                onChange={(e) => setForm({...form, reason: e.target.value})}
                                className="w-full px-6 py-4 bg-white border border-slate-200 rounded-[2rem] text-sm font-bold text-slate-800 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-400 transition-all resize-none h-24 shadow-inner"
                                placeholder="ระบุเหตุผล..."
                            />
                        </div>

                        <div className="md:col-span-3 flex flex-col gap-2">
                            <label className="text-sm font-bold text-slate-600 ml-1">ลายเซ็นผู้มีอำนาจ</label>
                            <div className="p-6 bg-slate-50 border border-slate-100 rounded-[2rem] border-dashed flex items-center gap-4">
                                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-300">
                                    <TbUser size={24} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-700">{form.authorizedSignature}</p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 italic">Authorized Personnel Signature</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PremiumsRetroactiveTaxPage;
