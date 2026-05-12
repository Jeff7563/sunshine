/**
 * หน้า "บันทึกใบเบิกสินค้าพรีเมียม / อะไหล่" (Premiums Withdrawal Page)
 * ทำหน้าที่จัดการการเบิกสินค้าพรีเมียมออกจากสต็อกเพื่อส่งมอบให้ลูกค้า (ของแถม) หรือใช้งานภายในหน่วยงาน
 * คุณสมบัติหลัก:
 * 1. ระบบบันทึกการเบิกสินค้า (Withdrawal) พร้อมระบุประเภทการเบิกและพนักงานผู้เบิก
 * 2. ค้นหาและดึงข้อมูลสัญญาซื้อขายรถ (Contract Lookup) เพื่อตรวจสอบสิทธิ์การรับของแถม
 * 3. จัดการรายการสินค้าที่เบิก (Withdrawal Items) พร้อมตรวจสอบยอดคงเหลือ (Stock Check) ทันที
 * 4. ระบบจัดการแท็บข้อมูล (Tab-based Form) แยกข้อมูลการเบิกและรายการสินค้าที่เลือก
 * 5. ฟังก์ชันสอบถามประวัติการเบิก (Inquiry) และการพิมพ์ใบเบิกสินค้า (Picking Slip)
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { TbClipboardList, TbSearch, TbPlus, TbX, TbPrinter, 
    TbDownload, TbFileText,
    TbLayoutGrid, TbCheck,
    TbInfoCircle
} from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop, SearchBar, StickyFormHeader } from '../../../../stock/components';
import * as XLSX from 'xlsx';
import { MOCK_CONTRACTS } from './withdrawalConstants';
import { FormRow } from '../shared/components/FormRow';

interface WithdrawalItem {
    code: string;
    name: string;
    orderQty: number;
    receiveQty: number;
    net: number;
    bo: string;
    free: string;
    unitPrice: number;
    disc1: number;
    disc2: number;
    disc3: number;
    total: number;
    stock?: number;
}
const processContract = (contractNo: string) => {
  const contract = MOCK_CONTRACTS.find(c => c.contractNo === contractNo);
  if (!contract) return { status: 'error' as const, message: 'ไม่พบเลขที่สัญญาที่ระบุ' };

  const items = contract.freebies.map(f => {
    const mockStock = Math.floor(Math.random() * 5); // Random stock for demo
    const isOutOfStock = mockStock < f.qty;
    
    return {
      code: f.code,
      name: f.name,
      orderQty: f.qty,
      receiveQty: isOutOfStock ? 0 : f.qty,
      net: 1,
      bo: isOutOfStock ? 'Y' : 'N',
      free: 'Y',
      unitPrice: 0,
      total: 0,
      stock: mockStock
    };
  });

  const outOfStockItems = items.filter(i => i.bo === 'Y');
  if (outOfStockItems.length > 0) {
    return { 
        status: 'pending' as const, 
        message: 'สินค้าบางรายการไม่มีในสต็อก (ค้างจ่าย B/O)', 
        items 
    };
  }

  return { status: 'completed' as const, message: 'ดึงข้อมูลของแถมสำเร็จ', items };
};


const PremiumsWithdrawalPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [tab, setTab] = useState<'info' | 'items'>('info');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');
    const [showAddItem, setShowAddItem] = useState(false);
    const [search, setSearch] = useState('');

    const MOCK_INQUIRY_RECORDS = [
        { id: 1, docNo: '01PK-260400265', date: '2024-04-22', customer: 'นางสาว ดวงดาว ดาวค้างฟ้า', total: 1845, status: 'เบิกแล้ว' },
        { id: 2, docNo: '01PK-260400264', date: '2024-04-21', customer: 'นาย ดาวอังคาร อยู่ดาวนาแม็ก', total: 1250, status: 'เบิกแล้ว' },
    ];

    // Data State (ข้อมูลเดิมห้ามเปลี่ยน)
    const [records] = useState<any[]>([
        { id: 1, docNo: '01PK-260400265', date: '22/04/2026', customer: 'นางสาว ดวงดาว ดาวค้างฟ้า', total: 1845.00, status: 'เบิกแล้ว' },
        { id: 2, docNo: '01PK-260400264', date: '21/04/2026', customer: 'นาย ดาวอังคาร อยู่ดาวนาแม็ก', total: 1250.00, status: 'เบิกแล้ว' },
    ]);

    const [form, setForm] = useState({
        saleType: 'retail', // retail | wholesale
        saleTypeCode: '02',
        docNo: '01PK-260400265',
        date: '2026-04-22',
        branch: '01',
        salePerson: 'SP137',
        customerCode: '01ARS0010716',
        customerName: 'นางสาว ดวงดาว ดาวค้างฟ้า',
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
        autoInvoice: false,
        contractNo: ''
    });

    const [withdrawalItems, setWithdrawalItems] = useState<WithdrawalItem[]>([
        { code: '16700-KWW-641', orderQty: 1, receiveQty: 1, net: 1, bo: 'N', free: 'N', unitPrice: 2000, disc1: 10, disc2: 0, disc3: 0, total: 1800, name: 'ชุดปั๊มน้ำมันเชื้อเพลิง110รุ่นกลาง', stock: 10 },
        { code: '17572-KWB-600', orderQty: 1, receiveQty: 1, net: 1, bo: 'N', free: 'N', unitPrice: 50, disc1: 10, disc2: 0, disc3: 0, total: 45, name: 'โอริงปั๊มน้ำมัน', stock: 5 },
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
                void Swal.fire('สำเร็จ', 'บันทึกใบเบิกสินค้าและตัดสต็อกเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    const handleContractLookup = () => {
        if (!form.contractNo) {
            void Swal.fire('คำเตือน', 'กรุณาระบุเลขที่สัญญา', 'warning');
            return;
        }

        const result = processContract(form.contractNo);
        
        if (result.status === 'error') {
            void Swal.fire('ไม่พบข้อมูล', result.message, 'error');
        } else {
            setWithdrawalItems(result.items as WithdrawalItem[]);
            void Swal.fire({
                title: result.status === 'completed' ? 'สำเร็จ' : 'แจ้งเตือนสต็อก',
                text: result.message,
                icon: result.status === 'completed' ? 'success' : 'info',
                confirmButtonColor: '#ea580c',
            });
        }
    };

    const handleSwapItem = (index: number) => {
        void Swal.fire({
            title: 'เปลี่ยนรายการสินค้า',
            text: 'กรุณาเลือกว่าจะเปลี่ยนเป็นสินค้าใด หรือจะรอกดรับสินค้าเดิมเมื่อมีของ',
            icon: 'question',
            input: 'select',
            inputOptions: {
                'GF-9999': 'ของแถมทดแทน (Premium A)',
                'GF-8888': 'ของแถมทดแทน (Premium B)',
            },
            inputPlaceholder: 'เลือกสินค้าทดแทน',
            showCancelButton: true,
            confirmButtonText: 'ยืนยันการเปลี่ยน',
            cancelButtonText: 'รอกดรับของเดิม',
            confirmButtonColor: '#ea580c',
        }).then((res) => {
            if (res.isConfirmed && res.value) {
                const newItems = [...withdrawalItems];
                const targetItem = newItems[index];
                
                if (targetItem) {
                    newItems[index] = {
                        ...targetItem,
                        code: res.value,
                        name: res.value === 'GF-9999' ? 'ของแถมทดแทน (Premium A)' : 'ของแถมทดแทน (Premium B)',
                        bo: 'N',
                        receiveQty: targetItem.orderQty,
                        stock: 99 // Assume replacement is in stock
                    };
                    setWithdrawalItems(newItems);
                    void Swal.fire('สำเร็จ', 'เปลี่ยนรายการสินค้าเรียบร้อยแล้ว', 'success');
                }
            } else if (res.dismiss === Swal.DismissReason.cancel) {
                void Swal.fire('บันทึก', 'รอกดรับสินค้าเดิม (Back-Order)', 'info');
            }
        });
    };

    // FormRow imported from shared component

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
                            onBack={() => window.history.back()}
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

                                <FormRow label="เลขที่สัญญา" icon={TbSearch}>
                                    <div className="relative">
                                        <input 
                                            className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all pr-14" 
                                            placeholder="CN-XXXX-XXXX"
                                            value={form.contractNo}
                                            onChange={(e) => setForm({...form, contractNo: e.target.value})}
                                        />
                                        <button 
                                            onClick={handleContractLookup}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-orange-100 text-orange-600 rounded-xl hover:bg-orange-200 transition-all"
                                        >
                                            <TbSearch size={18} />
                                        </button>
                                    </div>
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
                                { header: 'สต็อก', render: (item: any) => (
                                    <span className={`font-black ${item.stock === 0 ? 'text-rose-500' : 'text-emerald-600'}`}>
                                        {item.stock}
                                    </span>
                                ), align: 'right' },
                                { header: 'ยอดสั่ง', key: 'orderQty', align: 'right', className: 'text-slate-700' },
                                { header: 'ยอดรับ', key: 'receiveQty', align: 'right', className: 'text-slate-700' },
                                { header: 'Net', key: 'net', align: 'center', className: 'text-slate-400 font-black bg-slate-50/50' },
                                { header: 'B/O', key: 'bo', render: (item: any) => (
                                    <span className={`font-black ${item.bo === 'Y' ? 'text-rose-500 animate-pulse' : 'text-slate-300'}`}>
                                        {item.bo}
                                    </span>
                                ), align: 'center' },
                                { header: 'ฟรี', key: 'free', align: 'center', className: 'text-rose-500 font-black' },
                                { 
                                    header: 'จัดการ',
                                    render: (_item: any, index: number) => (
                                        <button 
                                            onClick={() => handleSwapItem(index)}
                                            className="p-2 bg-slate-50 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all border border-slate-100"
                                            title="เปลี่ยนสินค้า / จัดการ B/O"
                                        >
                                            <TbLayoutGrid size={16} />
                                        </button>
                                    ),
                                    align: 'center'
                                }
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

            {showInquiryModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                    <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        {/* Dark Header */}
                        <div className="flex items-center justify-between px-8 py-6 bg-[#1a1a1a]">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-orange-500/40">
                                    <TbClipboardList size={22} className="text-orange-500" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white tracking-tight">สอบถามใบเบิกสินค้า (Picking Slip)</h3>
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
                                    <option value="docNo">เลขที่ใบเบิก</option>
                                    <option value="date">วันที่เบิก</option>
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
                                            <th className={`px-6 py-6 ${inquirySearchType === 'docNo' ? 'bg-orange-50/60 text-orange-600' : ''}`}>เลขที่ใบเบิก</th>
                                            <th className={`px-6 py-6 ${inquirySearchType === 'date' ? 'bg-orange-50/60 text-orange-600' : ''}`}>วันที่เบิก</th>
                                            <th className={`px-6 py-6 ${inquirySearchType === 'customer' ? 'bg-orange-50/60 text-orange-600' : ''}`}>รายชื่อลูกค้า</th>
                                            <th className="px-6 py-6 text-right">ยอดเงินรวม</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                        {MOCK_INQUIRY_RECORDS.filter(r => 
                                            r.docNo.toLowerCase().includes(inquirySearch.toLowerCase()) || 
                                            r.customer.toLowerCase().includes(inquirySearch.toLowerCase())
                                        ).map((r, index) => (
                                            <tr 
                                                key={index} 
                                                className="hover:bg-slate-50 transition-colors cursor-pointer group divide-x divide-slate-50" 
                                                onDoubleClick={() => {
                                                    setShowInquiryModal(false);
                                                }}
                                            >
                                                <td className="px-6 py-5 text-center text-slate-400">{index + 1}</td>
                                                <td className={`px-6 py-5 font-bold ${inquirySearchType === 'docNo' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{r.docNo}</td>
                                                <td className={`px-6 py-5 font-medium ${inquirySearchType === 'date' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-500'}`}>{r.date}</td>
                                                <td className={`px-6 py-5 font-bold ${inquirySearchType === 'customer' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{r.customer}</td>
                                                <td className="px-6 py-5 text-right font-black text-slate-900">฿{r.total.toLocaleString()}</td>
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

            {/* Scroll to Top button for Entry view */}
            <ScrollToTop />
        </div>
    );
};

export default PremiumsWithdrawalPage;
