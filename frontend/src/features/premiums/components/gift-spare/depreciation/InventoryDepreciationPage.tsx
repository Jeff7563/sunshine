/**
 * หน้า "บันทึกตัดค่าเสื่อมสินค้า" (Inventory Depreciation Page)
 * ทำหน้าที่จัดการการบันทึกปรับลดมูลค่าสินค้าพรีเมียมและอะไหล่ตามสภาพการใช้งานหรือระยะเวลาที่ผ่านไป
 * คุณสมบัติหลัก:
 * 1. บันทึกการตัดค่าเสื่อมสภาพ (Depreciation) พร้อมระบุอัตราการลดมูลค่า (%) และสาเหตุ
 * 2. ระบบจัดการแท็บข้อมูล (Tab-based Form) แยกข้อมูลการบันทึกและรายการสินค้าที่เลือก
 * 3. ระบบค้นหาและพรีวิวข้อมูลสินค้า (Product Lookup & Preview) พร้อมตรวจสอบยอดสต็อกและต้นทุนเดิม
 * 4. ฟังก์ชันสรุปยอดมูลค่าที่ลดลง (Net Depreciation Value) และจำนวนรายการที่ทำรายการ
 * 5. ระบบสอบถามประวัติการตัดค่าเสื่อม (Depreciation History) และสถิติสรุปรายเดือน
 */
import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
import { 
    TbTrendingDown, 
    TbSearch, 
    TbPlus, 
    TbHistory,
    TbX,
    TbFileText,
    TbCalendar
} from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop, SearchBar, StickyFormHeader, SummaryCard } from '../../../../stock/components';

const InventoryDepreciationPage = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('code');
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');
    
    // Mock Data for History
    const [records] = useState<any[]>([
        { id: 1, docNo: 'DP-26040001', date: '28/04/2026', staff: 'SP137', branch: 'RT', totalValue: 4520.00, itemsCount: 3, status: 'สำเร็จ' },
        { id: 2, docNo: 'DP-26040002', date: '27/04/2026', staff: 'SP130', branch: 'WH1', totalValue: 1250.00, itemsCount: 1, status: 'สำเร็จ' },
    ]);

    // Mock Data for Products (For Search Preview & Inquiry)
    const mockProducts = [
        { code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ (RED)', category: 'ของแถม', stock: 4, unitPrice: 950, lastMove: '28/04/2026' },
        { code: 'GF-0002', name: 'เสื้อกันฝน (BLUE)', category: 'ของแถม', stock: 30, unitPrice: 180, lastMove: '25/04/2026' },
        { code: 'SP-1201', name: 'ผ้าเบรกหน้า HONDA', category: 'อะไหล่', stock: 10, unitPrice: 420, lastMove: '15/12/2023' },
        { code: 'SP-9999', name: 'โช้คอัพหลัง (ตกรุ่น)', category: 'อะไหล่', stock: 15, unitPrice: 2450, lastMove: '20/05/2023' },
        { code: 'GF-5555', name: 'พวงกุญแจ Sunshine', category: 'ของแถม', stock: 100, unitPrice: 25, lastMove: '29/04/2026' },
        { code: 'SP-7777', name: 'น้ำมันเครื่องกึ่งสังเคราะห์', category: 'อะไหล่', stock: 50, unitPrice: 150, lastMove: '29/04/2026' },
    ];

    const [selectedItemCode, setSelectedItemCode] = useState('');
    const selectedProduct = useMemo(() => {
        return mockProducts.find(p => p.code === selectedItemCode);
    }, [selectedItemCode]);

    const [form, setForm] = useState({
        branch: 'RT',
        employee: 'SP137',
        depDate: '2026-04-29',
        docNo: 'DP-260400042',
        warehouse: '01 (สำนักงานใหญ่)',
        remark: '',
        refDoc: '',
        depType: 'normal'
    });

    const submitDepreciation = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกค่าเสื่อม?',
            text: 'ระบบจะทำการปรับลดมูลค่าสินค้าและบันทึกประวัติทันที',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยันบันทึก',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({ title: 'สำเร็จ!', text: 'บันทึกรายการค่าเสื่อมสภาพเรียบร้อยแล้ว', icon: 'success', confirmButtonColor: '#ea580c' });
                setView('list');
            }
        });
    };

    // Helper for Form Inputs (Matching Screenshot Style)
    const FieldLabel = ({ children }: any) => (
        <label className="text-base font-semibold text-gray-600 min-w-[120px] text-right">
            {children}
        </label>
    );

    const FormInputField = ({ value, onChange, icon: Icon, readOnly = false, type = "text" }: any) => (
        <div className="flex-1 relative">
            <input 
                type={type} 
                value={value}
                onChange={(e) => onChange && onChange(e.target.value)}
                readOnly={readOnly}
                className={`text-base font-semibold w-full px-3 py-2 border ${readOnly ? 'bg-gray-100' : 'bg-white'} border-gray-300 rounded focus:border-orange-500 focus:ring-1 focus:ring-orange-200 outline-none transition-all`}
            />
            {Icon && (
                <div className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">
                    <Icon size={16} />
                </div>
            )}
        </div>
    );

    // --- VIEW: LIST (HISTORY) ---
    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans">
                <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700">
                    
                    {/* Header Standard V4 */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                        <PageHeader 
                            icon={TbTrendingDown} 
                            title="บันทึกตัดค่าเสื่อมสินค้า" 
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'ตัดค่าเสื่อมสินค้า', active: true }
                            ]} 
                        />
                        <button 
                            onClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                            className="flex items-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95"
                        >
                            <TbPlus size={22} /> บันทึกตัดค่าเสื่อมใหม่
                        </button>
                    </div>

                    {/* Stats Grid Standard V4 */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <SummaryCard 
                            icon={TbHistory} 
                            label="ตัดเสื่อมเดือนนี้" 
                            value="12" 
                            unit="ครั้ง" 
                            color="orange" 
                        />
                        <SummaryCard 
                            icon={TbTrendingDown} 
                            label="มูลค่าที่ตัดเสื่อม" 
                            value="5,770" 
                            unit="บาท" 
                            color="red" 
                        />
                        <SummaryCard 
                            icon={TbFileText} 
                            label="รายการรอยืนยัน" 
                            value="2" 
                            unit="รายการ" 
                            color="blue" 
                        />
                    </div>

                    {/* History Table Standard V4 */}
                    <DashboardMainTable 
                        title="รายการตัดค่าเสื่อมล่าสุด"
                        subtitle="Recent Inventory Depreciation History"
                        icon={TbFileText}
                        data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()))}
                        columns={[
                            { 
                                header: 'เลขที่เอกสาร', 
                                render: (item: any) => (
                                    <div className="flex flex-col">
                                        <span className="text-orange-600 font-black tracking-tight group-hover:underline">{item.docNo}</span>
                                        <div className="flex items-center gap-2 text-slate-400 text-[10px] mt-0.5">
                                            <TbCalendar size={12} />
                                            <span>{item.date}</span>
                                        </div>
                                    </div>
                                ),
                                width: '180px'
                            },
                            { header: 'พนักงานบันทึก', key: 'staff', width: '140px' },
                            { header: 'คลัง / สาขา', key: 'branch', align: 'center', width: '120px' },
                            { 
                                header: 'จำนวนรายการ', 
                                render: (item: any) => `${item.itemsCount} รายการ`,
                                align: 'center',
                                width: '140px'
                            },
                            { 
                                header: 'มูลค่ารวมที่ลดลง', 
                                render: (item: any) => item.totalValue.toLocaleString('th-TH', { minimumFractionDigits: 2 }),
                                align: 'right',
                                className: 'font-black text-rose-600'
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
        <div className="bg-[#f8fafc] min-h-screen font-sans">
            {/* 📍 Sticky Header Standard V4 */}
            <StickyFormHeader 
                title="บันทึกค่าเสื่อมสภาพสินค้า (Inventory Depreciation)"
                icon={TbTrendingDown}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ตัดค่าเสื่อมสินค้า', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={submitDepreciation}
                onInquiry={() => setShowInquiryModal(true)}
                onExit={() => setView('list')}
                onNew={() => {}} 
                recorderName="SP137 (แอดมิน)"
                recordDate="29 เม.ย. 2569"
                docNo="DP-2604XXXX"
                docLabel="เลขที่เอกสาร"
                topOffset="top-[64px]"
            />

            <div className="max-w-[1600px] mx-auto p-10 space-y-10 flex flex-col">
                {/* Tabs Section Standard V4 */}
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden flex">
                    <button 
                        onClick={() => {
                            setEntryTab('info');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`flex-1 py-6 flex items-center justify-center gap-3 text-base font-semibold transition-all border-b-4 ${entryTab === 'info' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                    >
                        <TbFileText size={22} /> ข้อมูลการตัดค่าเสื่อม
                    </button>
                    <button 
                        onClick={() => {
                            setEntryTab('items');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`flex-1 py-6 flex items-center justify-center gap-3 text-base font-semibold transition-all border-b-4 ${entryTab === 'items' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                    >
                        <TbTrendingDown size={22} /> รายการสินค้า
                    </button>
                </div>

                {/* Body */}
                <div className="p-8 flex-1 overflow-y-auto min-h-[500px]">
                    {entryTab === 'info' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-16 gap-y-6">
                            {/* Left Column */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <FieldLabel>สาขาที่บันทึก</FieldLabel>
                                    <FormInputField value={form.branch} onChange={(v:any) => setForm({...form, branch: v})} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>พนักงานรับ</FieldLabel>
                                    <FormInputField value={form.employee} readOnly />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>วันที่บันทึก</FieldLabel>
                                    <FormInputField value={form.depDate} type="date" />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>คลัง/โกดัง</FieldLabel>
                                    <FormInputField value={form.warehouse} icon={TbSearch} />
                                </div>
                                <div className="flex items-center gap-3 pt-2">
                                    <FieldLabel>ประเภทรายการ</FieldLabel>
                                    <div className="flex gap-4 items-center">
                                         <label className="flex items-center gap-1.5 text-base font-semibold cursor-pointer text-gray-600"><input type="radio" checked /> ปกติ</label>
                                         <label className="flex items-center gap-1.5 text-base font-semibold cursor-pointer text-gray-400"><input type="radio" /> อื่นๆ</label>
                                    </div>
                                </div>
                            </div>

                            {/* Middle Column */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <FieldLabel>เอกสารอ้างอิง</FieldLabel>
                                    <FormInputField value={form.refDoc} placeholder="ถ้ามี..." />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>รหัสพรีเมียม</FieldLabel>
                                    <FormInputField value={selectedItemCode} onChange={(v:any) => setSelectedItemCode(v)} icon={TbSearch} />
                                </div>
                                {selectedProduct && (
                                    <div className="p-4 bg-orange-50 border border-orange-100 rounded-lg space-y-2 ml-[120px] animate-in fade-in duration-300">
                                        <p className="text-base font-semibold text-orange-600">ข้อมูลพรีวิวสินค้า</p>
                                        <p className="text-base font-semibold text-gray-800">{selectedProduct.name}</p>
                                        <div className="flex justify-between text-sm font-semibold pt-1">
                                            <span className="text-gray-400">คงเหลือ: <span className="text-gray-800">{selectedProduct.stock}</span></span>
                                            <span className="text-gray-400">ต้นทุน: <span className="text-gray-800">฿{selectedProduct.unitPrice}</span></span>
                                        </div>
                                    </div>
                                )}
                                <div className="flex items-center gap-3">
                                    <FieldLabel>จำนวนที่บันทึก</FieldLabel>
                                    <FormInputField type="number" defaultValue="1" />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>อัตราลด (%)</FieldLabel>
                                    <FormInputField type="number" defaultValue="10" />
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <FieldLabel>เลขที่เอกสาร</FieldLabel>
                                    <input value={form.docNo} className="flex-1 px-3 py-2 border border-red-200 bg-red-50 text-red-600 rounded text-base font-semibold outline-none" readOnly />
                                </div>
                                <div className="border border-gray-200 p-4 rounded bg-gray-50 space-y-4">
                                    <div className="space-y-2">
                                        <p className="text-base font-semibold text-gray-400 text-center">สถานะการบันทึก</p>
                                        <div className="flex justify-center gap-4">
                                            <span className="px-6 py-1.5 bg-orange-600 text-white rounded-full text-base font-semibold shadow-sm">รอดำเนินการ</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-2">
                                    <p className="text-base font-semibold text-gray-500 mb-1 ml-1">หมายเหตุ / เหตุผลการบันทึก</p>
                                    <textarea className="text-base font-semibold w-full p-4 border border-gray-300 rounded-lg h-32 outline-none focus:border-orange-500 bg-gray-50/30" placeholder="ระบุเหตุผล เช่น สินค้าชำรุด, ตกรุ่น..." value={form.remark} onChange={(e) => setForm({...form, remark: e.target.value})}></textarea>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6 h-full flex flex-col">
                            <div className="flex-1 border border-gray-200 rounded-lg overflow-hidden shadow-inner">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-700 text-white text-sm font-semibold">
                                        <tr>
                                            <th className="px-6 py-3 border-r border-gray-600">รหัสสินค้า / รายการ</th>
                                            <th className="px-6 py-3 border-r border-gray-600 text-center">ประเภท</th>
                                            <th className="px-6 py-3 border-r border-gray-600 text-right">จำนวน</th>
                                            <th className="px-6 py-3 border-r border-gray-600 text-right">ราคาทุน</th>
                                            <th className="px-6 py-3 border-r border-gray-600 text-center">อัตราลด (%)</th>
                                            <th className="px-6 py-3 text-right">มูลค่ารวมที่ลด</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-semibold divide-y divide-gray-100">
                                        <tr className="bg-white">
                                            <td className="px-6 py-4 border-r border-gray-100 text-orange-600">HG-001 <span className="text-gray-400 ml-2">- หมวกกันน็อกเต็มใบ (RED)</span></td>
                                            <td className="px-6 py-4 border-r border-gray-100 text-center">ของแถม</td>
                                            <td className="px-6 py-4 border-r border-gray-100 text-right">1.00</td>
                                            <td className="px-6 py-4 border-r border-gray-100 text-right">950.00</td>
                                            <td className="px-6 py-4 border-r border-gray-100 text-center">
                                                <span className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded border border-rose-100">10%</span>
                                            </td>
                                            <td className="px-6 py-4 text-right text-gray-800">95.00</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex justify-end gap-10 bg-gray-50 p-6 rounded-lg border border-gray-200">
                                <div className="text-right">
                                    <p className="text-sm font-semibold text-gray-400 mb-1">จำนวนรวม</p>
                                    <p className="text-2xl font-bold text-gray-800">1.00</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-semibold text-gray-400 mb-1">มูลค่าเดิมรวม</p>
                                    <p className="text-2xl font-bold text-gray-400">฿950.00</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-semibold text-orange-600 mb-1">รวมลดสภาพสุทธิ</p>
                                    <p className="text-2xl font-bold text-orange-600">฿95.00</p>
                                </div>
                            </div>
                        </div>
                    )}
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
                                        <h3 className="text-lg font-bold text-white tracking-tight">สอบถามข้อมูลของแถมและอะไหล่</h3>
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
                                        <option value="code">รหัสสินค้า</option>
                                        <option value="name">ชื่อสินค้า</option>
                                        <option value="category">ประเภท</option>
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
                                                <th className={`px-6 py-6 ${inquirySearchType === 'code' ? 'bg-orange-50/60 text-orange-600' : ''}`}>รหัสพรีเมียม</th>
                                                <th className={`px-6 py-6 ${inquirySearchType === 'name' ? 'bg-orange-50/60 text-orange-600' : ''}`}>ชื่อรายการของแถม/อะไหล่</th>
                                                <th className={`px-6 py-6 ${inquirySearchType === 'category' ? 'bg-orange-50/60 text-orange-600' : ''}`}>ประเภท</th>
                                                <th className="px-6 py-6 text-right">คงเหลือ</th>
                                                <th className="px-6 py-6 text-right">ต้นทุน</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                            {mockProducts.filter(r => 
                                                r.code.toLowerCase().includes(inquirySearch.toLowerCase()) || 
                                                r.name.toLowerCase().includes(inquirySearch.toLowerCase()) ||
                                                r.category.toLowerCase().includes(inquirySearch.toLowerCase())
                                            ).map((p: any, index: number) => (
                                                <tr 
                                                    key={index} 
                                                    className="hover:bg-slate-50 transition-colors cursor-pointer group divide-x divide-slate-50" 
                                                    onDoubleClick={() => {
                                                        setSelectedItemCode(p.code);
                                                        setShowInquiryModal(false);
                                                    }}
                                                >
                                                    <td className="px-6 py-5 text-center text-slate-400">{index + 1}</td>
                                                    <td className={`px-6 py-5 font-bold ${inquirySearchType === 'code' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{p.code}</td>
                                                    <td className={`px-6 py-5 font-bold ${inquirySearchType === 'name' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{p.name}</td>
                                                    <td className={`px-6 py-5 font-bold ${inquirySearchType === 'category' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>
                                                        <span className={`px-3 py-1 rounded-full text-[10px] uppercase border ${p.category === 'ของแถม' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                                                            {p.category}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-5 text-right font-bold text-slate-500">{p.stock}</td>
                                                    <td className="px-6 py-5 text-right font-black text-slate-900">฿{p.unitPrice.toLocaleString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="flex justify-between items-center px-10 py-6 border-t border-slate-100 bg-white">
                                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em]">
                                        {mockProducts.length} รายการ — <span className="text-slate-500 italic">ดับเบิลคลิกเพื่อเลือก</span>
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
        </div>
    );
};

export default InventoryDepreciationPage;
