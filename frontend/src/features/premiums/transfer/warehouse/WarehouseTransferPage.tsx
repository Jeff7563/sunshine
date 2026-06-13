/**
 * หน้า "โอนย้ายของแถมระหว่างคลัง" (Warehouse Transfer Page)
 * ทำหน้าที่จัดการการโอนย้ายสินค้าพรีเมียมและอะไหล่ระหว่างคลังภายในสาขาเดียวกันหรือต่างสาขา
 * คุณสมบัติหลัก:
 * 1. ระบบแสดงประวัติการโอนย้ายระหว่างคลัง (List View)
 * 2. แบบฟอร์มบันทึกการโอน (Entry Form) พร้อมระบบ Tab เลือกสินค้าและระบุราคาโอนภายใน
 * 3. ระบบแสดงสถานะ "ระหว่างทาง" (In-Transit) สำหรับสินค้าที่โอนแล้วแต่ยังไม่ได้รับ
 * 4. รองรับการระบุหมายเหตุและพนักงานผู้โอนเพื่อความโปร่งใสของข้อมูล
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbArrowsLeftRight, TbPlus, TbFileText, 
    TbCalendar,  TbBox, TbTruckDelivery, 
    TbCheck, TbInfoCircle, TbSearch, TbTrash,
    TbShoppingCart, TbArrowRight, TbPrinter
} from 'react-icons/tb';
import { 
    MOCK_TRANSFER_RECORDS, MOCK_PREMIUM_STOCK, 
    MOCK_BRANCHES, MOCK_WAREHOUSES, MOCK_STAFF 
} from '@/mocks';
import { PremiumsPageHeader, SearchBar, DashboardMainTable, StickyFormHeader, LookupField, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';
import { 
    BranchSelectionModal, StaffSelectionModal, WarehouseSelectionModal 
} from './components/SelectionModals';
import InquiryModal from './components/InquiryModal';



interface TransferVehicleItem {
    id: number;
    chassis_no: string;
    brand: string;
    model: string;
    color: string;
    price?: number;
}

const TRANSFER_RECORDS_UI_ONLY: any[] = [];
const PREMIUM_STOCK_UI_ONLY: TransferVehicleItem[] = [];

const WarehouseTransferPage = () => {
    
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');

    // Data State
    const [form, setForm] = useState({
        transfer_no: 'TR-' + Date.now().toString().slice(-6),
        transfer_date: new Date().toISOString().split('T')[0] ?? '',
        from_branch_code: '01',
        from_warehouse_code: 'RT',
        to_branch_code: '01',
        to_warehouse_code: '',
        transfer_staff_code: 'SP137',
        remark: '',
    });

    const [selectedVehicles, setSelectedVehicles] = useState<TransferVehicleItem[]>([]);

    // Modal UI States
    const [isInquiryOpen, setIsInquiryOpen] = useState(false);
    const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
    const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
    const [isFromWHModalOpen, setIsFromWHModalOpen] = useState(false);
    const [isToWHModalOpen, setIsToWHModalOpen] = useState(false);

    // Search States for Modals
    const [inquirySearch, setInquirySearch] = useState('');

    // Mock Options
    const allWarehouses = MOCK_WAREHOUSES;

    const fromWarehouses = allWarehouses; // In a real app, filter by branch
    const toWarehouses = allWarehouses;

    const availableVehicles: TransferVehicleItem[] = PREMIUM_STOCK_UI_ONLY;

    const handleSelect = (v: TransferVehicleItem) => {
        if (!selectedVehicles.find(item => item.id === v.id)) {
            setSelectedVehicles([...selectedVehicles, { ...v, price: 0 }]);
        }
    };

    const handleRemove = (id: number) => {
        setSelectedVehicles(selectedVehicles.filter(v => v.id !== id));
    };

    const handleSubmit = () => {
        if (selectedVehicles.length === 0) {
            void Swal.fire({ 
                title: 'ข้อมูลไม่ครบ', 
                text: 'กรุณาเลือกรายการที่ต้องการโอนย้ายอย่างน้อย 1 รายการ', 
                icon: 'warning', 
                confirmButtonColor: '#ea580c' 
            });
            return;
        }

        void Swal.fire({
            title: 'ยืนยันการโอนย้าย',
            text: `ต้องการบันทึกใบโอนย้ายเลขที่ ${form.transfer_no} ใช่หรือไม่?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'ตกลง',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({
                    title: 'สำเร็จ!',
                    text: 'บันทึกใบโอนย้ายเรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: '#ea580c'
                });
                setView('list');
                setSelectedVehicles([]);
            }
        });
    };

    const handleInquirySelect = (record: any) => {
        setForm({
            ...form,
            transfer_no: record.docNo,
            transfer_date: record.date,
            from_warehouse_code: MOCK_WAREHOUSES.find((w: any) => w.warehouse_name === record.from)?.warehouse_code || 'RT',
            to_warehouse_code: MOCK_WAREHOUSES.find((w: any) => w.warehouse_name === record.to)?.warehouse_code || 'WH1',
            transfer_staff_code: MOCK_STAFF.find((e: any) => e.employee_name === record.staff)?.employee_code || 'SP137',
        });
        
        // Mock items for the selected record
        setSelectedVehicles([
            { id: 101, chassis_no: 'PRM-BK-0001', brand: 'HONDA', model: 'หมวกกันน็อก (Premium)', color: 'ดำ', price: 250 },
            { id: 102, chassis_no: 'PRM-BK-0002', brand: 'HONDA', model: 'เสื้อกันฝน (Reflective)', color: 'น้ำเงิน', price: 450 },
        ]);
        
        setIsInquiryOpen(false);
    };

    if (view === 'list') {
        return (
            <div className="p-8 bg-white min-h-screen font-sans animate-in fade-in duration-500 space-y-8">
                <div className="max-w-[1600px] mx-auto animate-in fade-in duration-500 space-y-8">
                    {/* Header Section */}
                <div className="px-4">
                    <PremiumsPageHeader 
                        icon={TbArrowsLeftRight} 
                        title="โอนย้ายของแถมระหว่างคลัง" 
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'โอนย้ายระหว่างคลัง', active: true }
                        ]} 
                    >
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <button onClick={() => setView('entry')} className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-2.5 bg-primary-500 text-white rounded-xl font-bold text-sm hover:bg-primary-600 transition-all shadow-lg shadow-primary-200/50 active:scale-95">
                                <TbPlus size={20} /> บันทึกโอนย้ายใหม่
                            </button>
                        </div>
                    </PremiumsPageHeader>
                </div>

                <div className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-6">
                        <div className="p-4 bg-primary-50 text-primary-600 rounded-2xl">
                            <TbArrowsLeftRight size={28} />
                        </div>
                        
                        <div className="flex items-center gap-8">
                            <div className="flex flex-col items-end gap-1">
                                <span className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">รายการโอนวันนี้</span>
                                <span className="text-xl font-semibold text-primary-600">{MOCK_TRANSFER_RECORDS.length} <span className="text-[10px] text-gray-300">ใบ</span></span>
                            </div>
                            <div className="w-px h-8 bg-gray-100" />
                            <div className="flex flex-col items-end gap-1">
                                <span className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">สินค้าระหว่างทาง</span>
                                <span className="text-xl font-semibold text-blue-500">24 <span className="text-[10px] text-gray-300">รายการ</span></span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-4 pb-12">
                    <div className="bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 text-[10px] font-semibold uppercase tracking-[0.2em] border-b border-gray-200">
                                    <th className="px-8 py-4">วันที่โอน / เลขที่ใบโอน</th>
                                    <th className="px-8 py-4">คลังสินค้า ต้นทาง {'->'} ปลายทาง</th>
                                    <th className="px-8 py-4 text-right">จำนวนรายการ</th>
                                    <th className="px-8 py-4 text-center">สถานะ</th>
                                    <th className="px-8 py-4 text-center">จัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {TRANSFER_RECORDS_UI_ONLY.map((record) => (
                                    <tr key={record.id} className="hover:bg-primary-50/50 transition-all group border-b border-gray-50 last:border-0">
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-gray-800 text-base tracking-tight leading-none mb-1.5 group-hover:text-primary-600 transition-colors">{record.docNo}</span>
                                                <div className="flex items-center gap-2 text-gray-400">
                                                    <TbCalendar size={12} />
                                                    <span className="text-[10px] font-bold uppercase tracking-tight">{record.date}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <span className="font-semibold text-gray-800">{record.from}</span>
                                                <TbArrowsLeftRight size={14} className="text-gray-300" />
                                                <span className="font-semibold text-blue-600">{record.to}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className="text-base font-semibold text-gray-900">{record.items} รายการ</span>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-widest border shadow-sm ${
                                                record.status === 'เรียบร้อย' ? 'bg-primary-50 text-primary-600 border-primary-100' : 'bg-primary-50 text-primary-600 border-primary-100'
                                            }`}>
                                                {record.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button className="p-3 bg-gray-50 rounded-xl text-gray-400 hover:bg-primary-600 hover:text-white transition-all shadow-inner">
                                                    <TbFileText size={20} />
                                                </button>
                                                <button className="p-3 bg-gray-50 rounded-xl text-gray-400 hover:bg-primary-600 hover:text-white transition-all shadow-inner">
                                                    <TbPrinter size={20} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Dark Footer Summary */}
                    <div className="bg-[#0f172a] rounded-3xl px-10 py-6 flex items-center justify-between text-white border-t border-slate-800 shadow-xl mt-8">
                        <div className="flex items-center gap-12">
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-[0.2em]">จำนวนใบโอนทั้งหมด</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-semibold tracking-tighter text-primary-400">124</span>
                                    <span className="text-[10px] font-medium text-slate-600 uppercase tracking-widest ml-0.5">ใบ</span>
                                </div>
                            </div>
                            <div className="w-px h-10 bg-slate-800" />
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-[0.2em]">จำนวนสินค้าที่โอน</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-semibold tracking-tighter text-blue-400">842</span>
                                    <span className="text-[10px] font-medium text-slate-600 uppercase tracking-widest ml-0.5">ชิ้น</span>
                                </div>
                            </div>
                        </div>
                        <div>
                            <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">สินค้าระหว่างทาง</BodyText>
                            <BodyText className="text-2xl font-medium text-slate-800">24 <span className="text-xs text-slate-400 font-bold uppercase tracking-widest ml-1">รายการ</span></BodyText>
                        </div>
                    </div>
                </div>

                <div className="max-w-[1600px] mx-auto bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden pb-12">
                    <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-6 bg-slate-50/30">
                        <SectionTitle as="h3" className="font-semibold text-slate-800 text-lg uppercase tracking-tight">รายการโอนย้ายล่าสุด</SectionTitle>
                        <SearchBar 
                            value={search} 
                            onChange={setSearch} 
                            placeholder="ค้นหาเลขที่ใบโอน..." 
                        />
                    </div>
                    <DashboardMainTable 
                        title="รายการโอนย้ายล่าสุด"
                        subtitle="RECENT WAREHOUSE TRANSFERS"
                        icon={TbArrowsLeftRight}
                        columns={[
                            { 
                                header: 'วันที่โอน / เลขที่ใบโอน', 
                                render: (item: any) => (
                                    <div className="py-2">
                                        <div className="font-semibold text-slate-800 text-base">TR-2904000{item.id}</div>
                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">29/04/2026</div>
                                    </div>
                                )
                            },
                            { 
                                header: 'คลังสินค้า ต้นทาง -> ปลายทาง', 
                                render: () => (
                                    <div className="flex items-center gap-3">
                                        <span className="font-bold text-slate-700">คลังสินค้าหลัก</span>
                                        <TbArrowRight size={14} className="text-slate-300" />
                                        <span className="font-bold text-blue-600">คลังหน้าร้าน</span>
                                    </div>
                                )
                            },
                            { 
                                header: 'จำนวนรายการ', 
                                render: (item: any) => <span className="font-semibold text-slate-900 text-lg">{item.id * 5} รายการ</span>,
                                align: 'center'
                            },
                            { 
                                header: 'สถานะ', 
                                render: () => (
                                    <span className="px-4 py-1.5 rounded-full bg-primary-50 text-primary-600 text-[10px] font-semibold uppercase tracking-widest border border-primary-100 shadow-sm">
                                        สมบูรณ์
                                    </span>
                                ),
                                align: 'center'
                            }
                        ]}
                        data={[1, 2, 3].map(i => ({ id: i }))}
                    />
                </div>
            </div>
            </div>
        );
    }

    // --- VIEW: ENTRY (FORM) ---
    return (
        <div className="min-h-screen bg-white -mt-6 -mx-6 animate-in slide-in-from-bottom-8 duration-700 flex flex-col">
            <StickyFormHeader 
                title="บันทึกโอนย้ายของแถมระหว่างคลัง"
                icon={TbArrowsLeftRight}
                breadcrumbs={[
                    { label: 'พรีเมียม' },
                    { label: 'โอนย้ายระหว่างคลัง', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={handleSubmit}
                onExit={() => setView('list')}
                onNew={() => {
                    setForm({
                        ...form,
                        transfer_no: 'TR-' + Date.now().toString().slice(-6),
                        transfer_date: new Date().toISOString().split('T')[0] ?? '',
                        to_warehouse_code: '',
                        remark: '',
                    });
                    setSelectedVehicles([]);
                }}
                onInquiry={() => setIsInquiryOpen(true)}
                recorderName="SP137 (แอดมิน)"
                recordDate={new Date().toLocaleDateString('th-TH')}
                docNo={form.transfer_no}
                docLabel="เลขที่ใบโอน"
            />

            {/* Tabs Section */}
            <div className="bg-white border-b border-gray-100 px-8 py-1 flex items-center gap-8 shadow-sm relative z-10">
                <button 
                    onClick={() => setActiveTab('info')}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-all relative ${activeTab === 'info' ? 'text-primary-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    <TbArrowsLeftRight size={18} />
                    <span>ข้อมูลการโอนย้าย</span>
                    {activeTab === 'info' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary-500 rounded-t-full" />}
                </button>
                <button 
                    onClick={() => setActiveTab('items')}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-all relative ${activeTab === 'items' ? 'text-primary-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    <TbBox size={18} />
                    <span>เลือกสินค้าที่โอน ({selectedVehicles.length})</span>
                    {activeTab === 'items' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary-500 rounded-t-full" />}
                </button>
            </div>

                <div className="flex-1 p-8 overflow-y-auto max-w-[1600px] mx-auto w-full pb-20">
                    {activeTab === 'info' ? (
                        <div className="grid grid-cols-12 gap-12">
                            {/* Left & Middle Columns (Form Fields) */}
                            <div className="col-span-8 bg-white border border-slate-100 rounded-[2.5rem] p-12 shadow-sm grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-10">
                                
                                <div className="space-y-2">
                                    <label className="text-[11px] font-medium text-slate-400 uppercase tracking-widest px-1">เลขที่ใบโอนย้าย</label>
                                    <div className="relative group">
                                        <input 
                                            readOnly 
                                            value={form.transfer_no}
                                            className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-normal text-sm text-slate-400 outline-none" 
                                        />
                                        <TbFileText className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[11px] font-medium text-slate-400 uppercase tracking-widest px-1">วันที่โอนย้าย</label>
                                    <div className="relative group">
                                        <input 
                                            type="date"
                                            value={form.transfer_date}
                                            onChange={(e) => setForm({ ...form, transfer_date: e.target.value })}
                                            className="w-full px-5 py-3 bg-white border border-slate-200 rounded-2xl font-normal text-sm text-slate-700 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all shadow-sm" 
                                        />
                                        <TbCalendar className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={18} />
                                    </div>
                                </div>

                                <LookupField 
                                    label="สาขาที่ดำเนินการ"
                                    value={MOCK_BRANCHES.find((b: any) => b.branch_code === form.from_branch_code)?.branch_name || ''}
                                    onClick={() => setIsBranchModalOpen(true)}
                                />

                                <LookupField 
                                    label="พนักงานผู้โอน"
                                    value={MOCK_STAFF.find((e: any) => e.employee_code === form.transfer_staff_code)?.employee_name || form.transfer_staff_code}
                                    onClick={() => setIsStaffModalOpen(true)}
                                />

                                <LookupField 
                                    label="คลังต้นทาง"
                                    value={fromWarehouses.find((w: any) => w.warehouse_code === form.from_warehouse_code)?.warehouse_name || ''}
                                    onClick={() => setIsFromWHModalOpen(true)}
                                    customClass="flex-1 px-5 py-3 rounded-l-2xl border border-r-0 border-primary-100 bg-primary-50/30 text-sm font-semibold text-slate-700 outline-none transition-all truncate shadow-sm"
                                />

                                <LookupField 
                                    label="คลังปลายทาง"
                                    value={toWarehouses.find((w: any) => w.warehouse_code === form.to_warehouse_code)?.warehouse_name || 'เลือกคลังปลายทาง...'}
                                    onClick={() => setIsToWHModalOpen(true)}
                                    customClass="flex-1 px-5 py-3 rounded-l-2xl border border-r-0 border-blue-100 bg-blue-50/30 text-sm font-semibold text-slate-700 outline-none transition-all truncate shadow-sm"
                                />
                            </div>

                            {/* Right Side Panel (Status & Remarks) */}
                            <div className="col-span-4 space-y-6">
                                <div className="bg-[#fffbf2] border-2 border-primary-200 rounded-[2.5rem] p-10 flex flex-col items-center gap-4 shadow-xl shadow-primary-900/5 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-6 text-primary-200/40 pointer-events-none">
                                        <TbArrowsLeftRight size={100} />
                                    </div>
                                    <span className="text-[11px] font-medium text-primary-400 uppercase tracking-[0.3em] relative z-10">สถานะใบโอนย้าย</span>
                                    <span className="text-3xl font-semibold text-primary-600 tracking-tighter relative z-10">ฉบับร่าง (DRAFT)</span>
                                </div>

                                <div className="bg-[#fffbf2] rounded-[2.5rem] border border-primary-200 p-10 space-y-10 shadow-sm relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 text-primary-100 opacity-50 pointer-events-none">
                                        <TbFileText size={120} />
                                    </div>
                                    
                                    <div className="p-6 bg-primary-100/40 rounded-2xl border border-primary-200/60 flex items-start gap-4 relative z-10">
                                        <TbInfoCircle className="text-primary-500 shrink-0 mt-1" size={24} />
                                        <BodyText className="text-[11px] font-medium text-primary-700 leading-relaxed uppercase tracking-tight">
                                            สินค้าจะอยู่ในสถานะ "ระหว่างทาง" (In-Transit) จนกว่าปลายทางจะกดรับ
                                        </BodyText>
                                    </div>

                                    <div className="space-y-4 relative z-10">
                                        <label className="text-[11px] font-medium text-primary-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                                            <TbFileText size={16} /> หมายเหตุ (Remarks)
                                        </label>
                                        <textarea 
                                            className="w-full h-40 p-6 bg-white border border-primary-200 rounded-[2rem] text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-400 transition-all resize-none shadow-inner"
                                            placeholder="ระบุรายละเอียดการโอนย้าย..."
                                            value={form.remark}
                                            onChange={(e) => setForm({ ...form, remark: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-500 flex flex-col h-full gap-8">
                            {/* Summary Banner */}
                            <div className="bg-slate-900 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl relative overflow-hidden group">
                                <div className="flex flex-col md:flex-row items-center gap-8 w-full md:w-auto relative z-10">
                                    <div className="p-4 bg-white/5 border border-white/10 text-primary-500 rounded-2xl shadow-inner backdrop-blur-sm">
                                        <TbBox size={28} />
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        <SectionTitle as="h3" className="text-lg font-semibold text-white uppercase tracking-tight leading-none">เลือกสินค้าจากคลังต้นทาง</SectionTitle>
                                        <div className="relative group/search w-full md:w-80">
                                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                            <input className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-normal text-white placeholder:text-slate-600 outline-none focus:bg-white/10 focus:border-primary-500 transition-all shadow-inner" placeholder="ค้นหาเลขตัวถัง / ชื่อสินค้า..." />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <span className="text-[10px] font-medium text-slate-500 uppercase tracking-widest block mb-1">เลือกแล้วทั้งหมด</span>
                                        <span className="text-2xl font-semibold text-white">{selectedVehicles.length} <span className="text-xs text-slate-400">รายการ</span></span>
                                    </div>
                                    <div className="w-px h-10 bg-white/10" />
                                    <button className="flex items-center gap-2 px-8 py-4 bg-primary-600 text-white rounded-xl font-semibold text-sm hover:bg-primary-700 transition-all active:scale-95 shadow-lg relative z-10">
                                        <TbCheck size={20} /> เสร็จสิ้น
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1">
                                {/* Available Items Column */}
                                <div className="flex flex-col border border-gray-300 rounded-xl bg-white shadow-sm overflow-hidden">
                                    <div className="px-6 py-4 bg-slate-50 border-b border-gray-200 flex justify-between items-center">
                                        <span className="text-xs font-medium text-slate-500 uppercase tracking-widest">สินค้าในคลังต้นทาง</span>
                                        <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-semibold text-gray-400">{availableVehicles.length}</span>
                                    </div>
                                    <div className="flex-1 overflow-y-auto divide-y divide-gray-50 min-h-[450px]">
                                        {availableVehicles.map(v => (
                                            <button 
                                                key={v.id}
                                                onClick={() => handleSelect(v)}
                                                className="w-full px-8 py-6 text-left hover:bg-primary-50/50 group transition-all flex items-center justify-between"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 bg-gray-50 text-gray-300 rounded-xl group-hover:bg-white group-hover:text-primary-500 group-hover:border-primary-200 border border-transparent transition-all">
                                                        <TbBox size={24} />
                                                    </div>
                                                    <div>
                                                        <BodyText className="font-medium text-gray-800 text-base leading-none mb-1 group-hover:text-primary-600 transition-colors">{v.chassis_no}</BodyText>
                                                        <BodyText className="text-xs font-medium text-gray-400">{v.brand} {v.model} • <span className="text-[10px] uppercase tracking-wider">{v.color}</span></BodyText>
                                                    </div>
                                                </div>
                                                <TbPlus className="text-gray-300 group-hover:text-primary-600 transition-all" size={24} />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Selected Items Column */}
                                <div className="flex flex-col border-2 border-primary-100 rounded-xl bg-white shadow-xl shadow-primary-950/5 overflow-hidden">
                                    <div className="px-6 py-4 bg-primary-600 flex justify-between items-center text-white">
                                        <span className="text-xs font-semibold uppercase tracking-widest flex items-center gap-2">
                                            <TbShoppingCart size={18} /> รายการที่เลือกโอน
                                        </span>
                                        <span className="px-2 py-1 bg-white/20 rounded text-[10px] font-semibold">{selectedVehicles.length}</span>
                                    </div>
                                    <div className="flex-1 overflow-y-auto divide-y divide-gray-50 min-h-[450px]">
                                        {selectedVehicles.length === 0 ? (
                                            <div className="h-full flex flex-col items-center justify-center text-primary-200 opacity-40 gap-4">
                                                <TbTruckDelivery size={80} strokeWidth={1} />
                                                <BodyText className="text-xs font-medium uppercase tracking-[0.2em]">ยังไม่ได้เลือกสินค้า</BodyText>
                                            </div>
                                        ) : (
                                            selectedVehicles.map(v => (
                                                <div key={v.id} className="px-8 py-6 flex flex-col gap-4 hover:bg-gray-50 transition-colors">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-4">
                                                            <div className="p-3 bg-primary-50 text-primary-600 rounded-xl border border-primary-100">
                                                                <TbBox size={24} />
                                                            </div>
                                                            <div>
                                                                <BodyText className="font-medium text-gray-800 text-base leading-none mb-1">{v.chassis_no}</BodyText>
                                                                <BodyText className="text-xs font-medium text-gray-400">{v.brand} {v.model}</BodyText>
                                                            </div>
                                                        </div>
                                                        <button onClick={() => handleRemove(v.id)} className="p-3 text-gray-300 hover:text-rose-600 transition-all rounded-xl hover:bg-rose-50">
                                                            <TbTrash size={24} />
                                                        </button>
                                                    </div>
                                                    
                                                    {/* Price Edit Area */}
                                                    <div className="flex items-center gap-4 pl-16">
                                                        <span className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">ราคาโอนภายใน:</span>
                                                        <div className="relative flex-1 max-w-[200px]">
                                                            <input 
                                                                type="number" 
                                                                className="w-full pl-4 pr-12 py-2 bg-primary-50/50 border border-primary-200 rounded-lg text-sm font-normal text-primary-700 outline-none focus:bg-white focus:border-primary-500 transition-all text-right"
                                                                placeholder="0.00"
                                                                defaultValue={0}
                                                            />
                                                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-medium text-primary-300">THB</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
            </div>

            {/* Modals Integration */}
            <InquiryModal 
                isOpen={isInquiryOpen}
                onClose={() => setIsInquiryOpen(false)}
                searchQuery={inquirySearch}
                setSearchQuery={setInquirySearch}
                onSelect={handleInquirySelect}
            />

            <BranchSelectionModal 
                isOpen={isBranchModalOpen}
                onClose={() => setIsBranchModalOpen(false)}
                items={MOCK_BRANCHES}
                onSelect={(b: any) => setForm({ ...form, from_branch_code: b.code })}
            />

            <StaffSelectionModal 
                isOpen={isStaffModalOpen}
                onClose={() => setIsStaffModalOpen(false)}
                items={MOCK_STAFF}
                onSelect={(s: any) => setForm({ ...form, transfer_staff_code: s.code })}
            />

            <WarehouseSelectionModal 
                title="เลือกคลังสินค้าต้นทาง"
                isOpen={isFromWHModalOpen}
                onClose={() => setIsFromWHModalOpen(false)}
                items={MOCK_WAREHOUSES}
                onSelect={(w: any) => setForm({ ...form, from_warehouse_code: w.code })}
            />

            <WarehouseSelectionModal 
                title="เลือกคลังสินค้าปลายทาง"
                isOpen={isToWHModalOpen}
                onClose={() => setIsToWHModalOpen(false)}
                items={MOCK_WAREHOUSES}
                onSelect={(w: any) => setForm({ ...form, to_warehouse_code: w.code })}
            />
        </div>
    );
};

export default WarehouseTransferPage;