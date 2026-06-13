/**
 * หน้า "โอนย้ายของแถมระหว่างคลัง" (Warehouse Transfer Page)
 * ทำหน้าที่จัดการการโอนย้ายสินค้าพรีเมียมและอะไหล่ระหว่างคลังภายในสาขาเดียวกันหรือต่างสาขา
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbArrowsLeftRight, TbPlus, TbFileText, 
    TbCalendar,  TbBox, TbTruckDelivery, 
    TbCheck, TbInfoCircle, TbSearch, TbTrash,
    TbShoppingCart, TbArrowRight, TbPrinter,
    TbDownload
} from 'react-icons/tb';
import { 
    MOCK_TRANSFER_RECORDS, MOCK_PREMIUM_STOCK, 
    MOCK_BRANCHES, MOCK_WAREHOUSES, MOCK_STAFF 
} from '@/mocks';
import { 
    PremiumsPageHeader, 
    SearchBar, 
    DashboardMainTable, 
    StickyFormHeader, 
    FormRow, 
    InputNew, 
    SectionTitle, 
    BodyText,
    ScrollToTop
} from '@/features/premiums/components';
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
            from_warehouse_code: MOCK_WAREHOUSES.find((w: any) => w.warehouse_code === record.from || w.warehouse_name === record.from)?.warehouse_code || 'RT',
            to_warehouse_code: MOCK_WAREHOUSES.find((w: any) => w.warehouse_code === record.to || w.warehouse_name === record.to)?.warehouse_code || 'WH1',
            transfer_staff_code: MOCK_STAFF.find((e: any) => e.employee_name === record.staff)?.employee_code || 'SP137',
        });
        setIsInquiryOpen(false);
        setView('entry');
    };

    if (view === 'list') {
        return (
            <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    {/* Header Section */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                        <PageHeader 
                            icon={TbArrowsLeftRight} 
                            title="โอนย้ายของแถมระหว่างคลัง" 
                            onBack={() => window.history.back()}
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'โอนย้ายระหว่างคลัง', active: true }
                            ]} 
                        />
                        <button onClick={() => setView('entry')} className="flex items-center justify-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95 group">
                            <TbPlus size={20} className="group-hover:rotate-90 transition-transform duration-300" /> บันทึกโอนย้ายใหม่
                        </button>
                    </div>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between group overflow-hidden">
                            <div className="flex items-center gap-5">
                                <div className="p-4 bg-orange-50 text-orange-600 rounded-2xl group-hover:scale-110 transition-transform">
                                    <TbArrowsLeftRight size={28} />
                                </div>
                                <div>
                                    <BodyText className="text-[10px] font-black text-slate-400 uppercase tracking-widest">รายการโอนวันนี้</BodyText>
                                    <div className="text-2xl font-black text-slate-800">{MOCK_TRANSFER_RECORDS.length} <span className="text-xs text-slate-400">ใบ</span></div>
                                </div>
                            </div>
                            <div className="w-px h-12 bg-slate-50" />
                            <div className="flex items-center gap-5">
                                <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:scale-110 transition-transform">
                                    <TbTruckDelivery size={28} />
                                </div>
                                <div>
                                    <BodyText className="text-[10px] font-black text-slate-400 uppercase tracking-widest">สินค้าระหว่างทาง</BodyText>
                                    <div className="text-2xl font-black text-blue-600">24 <span className="text-xs text-slate-400">รายการ</span></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* History Table */}
                    <DashboardMainTable 
                        title="ประวัติการโอนย้ายล่าสุด"
                        subtitle="RECENT WAREHOUSE TRANSFERS"
                        icon={TbHistory}
                        data={MOCK_TRANSFER_RECORDS}
                        headerActions={
                            <div className="flex flex-col md:flex-row items-center gap-4">
                                <div className="relative group w-full md:w-96">
                                    <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors" size={20} />
                                    <input
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="ค้นหาเลขที่ใบโอน, พนักงาน..."
                                        className="text-sm font-semibold w-full pl-12 pr-4 py-2.5 rounded-xl border border-gray-800 bg-gray-900 text-white focus:bg-gray-800 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none shadow-sm transition-all"
                                    />
                                </div>
                                <div className="flex items-center bg-gray-900 rounded-xl p-1.5 border border-gray-800 shadow-inner shrink-0">
                                    <button className="p-2 hover:bg-gray-800 hover:shadow-sm rounded-lg text-gray-400 hover:text-emerald-500 transition-all active:scale-90" title="Export Excel">
                                        <TbDownload size={20} />
                                    </button>
                                </div>
                            </div>
                        }
                        columns={[
                            { 
                                header: 'เลขที่ใบโอน', 
                                render: (item: any) => (
                                    <div className="py-1">
                                        <div className="font-bold text-orange-600 text-base tracking-tight">{item.docNo}</div>
                                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase mt-0.5">
                                            <TbCalendar size={12} /> {item.date}
                                        </div>
                                    </div>
                                ),
                                width: '180px'
                            },
                            { 
                                header: 'ต้นทาง -> ปลายทาง', 
                                render: (item: any) => (
                                    <div className="flex items-center gap-3">
                                        <span className="font-bold text-slate-700">{item.from}</span>
                                        <TbArrowRight size={14} className="text-slate-300" />
                                        <span className="font-bold text-blue-600">{item.to}</span>
                                    </div>
                                )
                            },
                            { header: 'พนักงาน', key: 'staff', width: '150px' },
                            { 
                                header: 'จำนวน', 
                                render: (item: any) => <span className="font-black text-slate-900 text-lg">{item.items}</span>,
                                align: 'center',
                                width: '100px'
                            },
                            { 
                                header: 'สถานะ', 
                                render: (item: any) => (
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                                        item.status === 'สมบูรณ์' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-orange-50 text-orange-600 border-orange-100'
                                    }`}>
                                        {item.status}
                                    </span>
                                ),
                                align: 'center',
                                width: '120px'
                            },
                            {
                                header: 'จัดการ',
                                render: () => (
                                    <div className="flex items-center justify-center gap-2">
                                        <button className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-orange-600 rounded-xl shadow-sm transition-all"><TbPrinter size={18} /></button>
                                    </div>
                                ),
                                align: 'center',
                                width: '80px'
                            }
                        ]}
                        onRowClick={(r) => handleInquirySelect(r)}
                    />

                    {/* Dark Footer Summary */}
                    <div className="bg-[#0f172a] rounded-[2.5rem] px-12 py-10 flex items-center justify-between text-white border-t border-slate-800 shadow-2xl">
                        <div className="flex items-center gap-20">
                            <div className="flex flex-col gap-2">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">จำนวนใบโอนสะสม</span>
                                <div className="flex items-baseline gap-3">
                                    <span className="text-5xl font-black tracking-tighter text-orange-400">124</span>
                                    <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Units</span>
                                </div>
                            </div>
                            <div className="w-px h-16 bg-slate-800" />
                            <div className="flex flex-col gap-2">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">จำนวนสินค้าที่โอนรวม</span>
                                <div className="flex items-baseline gap-3">
                                    <span className="text-5xl font-black tracking-tighter text-blue-400">842</span>
                                    <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Items</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">สถานะระบบปัจจุบัน</span>
                            <div className="flex items-center gap-3">
                                <span className="text-2xl font-black text-emerald-400 tracking-tighter uppercase">Protocol Active</span>
                                <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_12px_rgba(16,185,129,0.6)]" />
                            </div>
                        </div>
                    </div>
                </div>
                <ScrollToTop />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f8fafc] font-sans animate-in fade-in duration-700 flex flex-col">
            <StickyFormHeader 
                title="บันทึกโอนย้ายของแถมระหว่างคลัง"
                icon={TbArrowsLeftRight}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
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
                topOffset="top-[64px]"
            />

            <div className="flex gap-8 px-14 border-b border-slate-200 bg-white shadow-sm shrink-0">
                <button 
                    onClick={() => { setActiveTab('info'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-black border-b-[3px] transition-all uppercase tracking-widest ${activeTab === 'info' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbInfoCircle size={20} /> ข้อมูลโอนย้าย
                </button>
                <button 
                    onClick={() => { setActiveTab('items'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-black border-b-[3px] transition-all uppercase tracking-widest ${activeTab === 'items' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbBox size={20} /> รายการสินค้า ({selectedVehicles.length})
                </button>
            </div>

            <main className="flex-1 p-10 overflow-auto max-w-[1600px] mx-auto w-full">
                {activeTab === 'info' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                        <div className="lg:col-span-8">
                            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-12 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                                    <TbArrowsLeftRight size={160} />
                                </div>

                                <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                                    <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                                        <TbTruckDelivery size={32} />
                                    </div>
                                    <div>
                                        <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">ข้อมูลการโอนย้ายสินค้า</SectionTitle>
                                        <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">Transfer Header & Warehouse Logistics</BodyText>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8 relative z-10">
                                    <FormRow label="สาขาที่ทำรายการ" required>
                                        <InputNew 
                                            hasBtn 
                                            readOnly 
                                            value={MOCK_BRANCHES.find((b: any) => b.branch_code === form.from_branch_code)?.branch_name || ''} 
                                            onBtnClick={() => setIsBranchModalOpen(true)}
                                            placeholder="เลือกสาขา..."
                                        />
                                    </FormRow>
                                    <FormRow label="วันที่โอนย้าย" required>
                                        <InputNew 
                                            type="date" 
                                            value={form.transfer_date} 
                                            onChange={e => setForm({ ...form, transfer_date: e.target.value })} 
                                        />
                                    </FormRow>
                                    <FormRow label="พนักงานผู้โอน" required>
                                        <InputNew 
                                            hasBtn 
                                            readOnly 
                                            value={MOCK_STAFF.find((s: any) => s.employee_code === form.transfer_staff_code)?.employee_name || ''} 
                                            onBtnClick={() => setIsStaffModalOpen(true)}
                                            placeholder="เลือกพนักงาน..."
                                        />
                                    </FormRow>
                                    <div className="hidden md:block" />
                                    
                                    <FormRow label="คลังต้นทาง" required>
                                        <InputNew 
                                            hasBtn 
                                            readOnly 
                                            value={MOCK_WAREHOUSES.find((w: any) => w.warehouse_code === form.from_warehouse_code)?.warehouse_name || ''} 
                                            onBtnClick={() => setIsFromWHModalOpen(true)}
                                            placeholder="เลือกคลังต้นทาง..."
                                            className="text-orange-600"
                                        />
                                    </FormRow>
                                    <FormRow label="คลังปลายทาง" required>
                                        <InputNew 
                                            hasBtn 
                                            readOnly 
                                            value={MOCK_WAREHOUSES.find((w: any) => w.warehouse_code === form.to_warehouse_code)?.warehouse_name || 'เลือกคลังปลายทาง...'} 
                                            onBtnClick={() => setIsToWHModalOpen(true)}
                                            placeholder="เลือกคลังปลายทาง..."
                                            className="text-blue-600"
                                        />
                                    </FormRow>
                                </div>

                                <div className="mt-12 p-8 bg-slate-50 rounded-[2rem] border border-slate-100 flex items-start gap-5 relative z-10">
                                    <TbInfoCircle className="text-orange-500 shrink-0 mt-1" size={20} />
                                    <div className="space-y-1">
                                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ระเบียบการโอนย้ายภายใน</h4>
                                        <BodyText className="text-xs font-bold text-slate-400 leading-relaxed italic">
                                            สินค้าที่โอนแล้วจะอยู่ในสถานะ "ระหว่างทาง" จนกว่าปลายทางจะกดรับเข้าระบบ กรุณาตรวจสอบรหัสคลังสินค้าให้ถูกต้องเพื่อป้องกันสินค้าค้างในท่อ
                                        </BodyText>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-4 space-y-8">
                            <div className="bg-slate-900 rounded-[2.5rem] p-10 space-y-8 shadow-2xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-8 text-white/5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                                    <TbFileText size={140} />
                                </div>
                                <div className="flex items-center gap-4 relative z-10 border-b border-white/10 pb-6">
                                    <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-orange-500 shadow-inner">
                                        <TbFileText size={24} />
                                    </div>
                                    <div>
                                        <h4 className="text-base font-bold text-white tracking-tight uppercase">หมายเหตุ (Remarks)</h4>
                                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Audit Trail Documentation</span>
                                    </div>
                                </div>
                                <textarea
                                    value={form.remark}
                                    onChange={e => setForm({ ...form, remark: e.target.value })}
                                    className="w-full h-48 px-6 py-5 bg-white/5 border border-white/10 rounded-3xl text-sm font-bold text-white placeholder:text-slate-600 outline-none focus:border-orange-500/50 transition-all resize-none shadow-inner relative z-10"
                                    placeholder="ระบุรายละเอียดหรือสาเหตุการโอนย้าย..."
                                />
                            </div>

                            <div className="bg-[#fffbf2] rounded-[2.5rem] border border-orange-100 p-10 flex flex-col items-center gap-6 shadow-sm relative overflow-hidden">
                                <span className="text-[10px] font-black text-orange-400 uppercase tracking-[0.3em]">Status Indicator</span>
                                <div className="px-8 py-3 bg-white text-orange-600 border border-orange-200 rounded-full text-xs font-black uppercase tracking-widest shadow-sm">
                                    ฉบับร่าง (DRAFT)
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-8">
                        <DashboardMainTable 
                            title="เลือกสินค้าที่ต้องการโอน"
                            subtitle="SOURCE WAREHOUSE INVENTORY"
                            icon={TbBox}
                            data={MOCK_PREMIUM_STOCK}
                            headerActions={
                                <div className="relative group w-full md:w-96">
                                    <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500" />
                                    <input className="w-full pl-12 pr-4 py-2.5 bg-gray-900 border border-gray-800 rounded-xl text-sm font-bold text-white outline-none focus:border-orange-500 transition-all shadow-sm" placeholder="ค้นหาเลขตัวถัง / ชื่อสินค้า..." />
                                </div>
                            }
                            columns={[
                                { header: 'เลขตัวถัง / รหัสสินค้า', key: 'chassis_no', className: 'text-orange-600 font-bold' },
                                { header: 'ยี่ห้อ', key: 'brand' },
                                { header: 'รุ่น', key: 'model' },
                                { header: 'สี', key: 'color', align: 'center' },
                                { 
                                    header: 'จัดการ', 
                                    render: (item: any) => (
                                        <button 
                                            onClick={() => handleSelect(item)}
                                            className="p-2.5 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-all active:scale-90 shadow-lg shadow-orange-100"
                                        >
                                            <TbPlus size={18} />
                                        </button>
                                    ),
                                    align: 'center',
                                    width: '80px'
                                }
                            ]}
                        />

                        <DashboardMainTable 
                            title="รายการสินค้าที่เลือกโอน"
                            subtitle="TRANSFER LIST & INTERNAL PRICING"
                            icon={TbShoppingCart}
                            data={selectedVehicles}
                            isWhiteHeader
                            columns={[
                                { header: 'เลขตัวถัง / รหัสสินค้า', key: 'chassis_no', className: 'text-orange-600 font-bold' },
                                { header: 'ชื่อรายการสินค้า', render: (item: any) => `${item.brand} ${item.model}` },
                                { 
                                    header: 'ระบุราคาโอน (บาท)', 
                                    render: () => (
                                        <div className="flex justify-end">
                                            <input 
                                                type="number" 
                                                className="w-32 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-right font-black text-orange-600 outline-none focus:bg-white focus:ring-2 focus:ring-orange-500/10 transition-all" 
                                                defaultValue="0.00"
                                            />
                                        </div>
                                    ),
                                    align: 'right',
                                    width: '180px'
                                },
                                { 
                                    header: 'ลบ', 
                                    render: (item: any) => (
                                        <button 
                                            onClick={() => handleRemove(item.id)}
                                            className="p-2.5 text-slate-300 hover:text-rose-500 transition-all active:scale-90"
                                        >
                                            <TbTrash size={20} />
                                        </button>
                                    ),
                                    align: 'center',
                                    width: '80px'
                                }
                            ]}
                        />
                    </div>
                )}
            </main>

            <InquiryModal 
                isOpen={isInquiryOpen}
                onClose={() => setIsInquiryOpen(false)}
                onSelect={handleInquirySelect}
                searchQuery="" setSearchQuery={() => {}}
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

            <ScrollToTop />
        </div>
    );
};

export default WarehouseTransferPage;
