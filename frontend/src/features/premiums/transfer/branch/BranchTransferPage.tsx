import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbArrowLeftRight, TbPlus, TbFileText, 
    TbCalendar,  TbBox, TbTruckDelivery, 
    TbCheck, TbInfoCircle, TbSearch, TbTrash,
    TbShoppingCart, TbArrowRight, TbPrinter,
    TbDownload, TbHistory, TbUser
} from 'react-icons/tb';
import type { TransferVehicle } from '@/features/stock/tf/stock-transfer/types';
import { 
    StickyFormHeader, 
    ScrollToTop, 
    StepFormLayout, 
    DashboardMainTable, 
    SummaryCard, 
    SearchBar,
    FeatureCard,
    PremiumsPageHeader,
    SectionTitle,
    BodyText
} from '@/features/premiums/components';
import { StatusBadge } from '@/components/data-display';
import { LookupField } from '@/components/forms';

interface BranchTransferForm {
    transfer_code: string;
    transfer_date: string;
    from_branch_id: number;
    to_branch_id: number;
    approver: string;
    status: 'pending' | 'completed' | 'cancelled';
    note: string;
}

interface BranchOption {
    id: number;
    branch_name: string;
}

const uiBranches: BranchOption[] = [
    { id: 1, branch_name: 'สำนักงานใหญ่' },
    { id: 2, branch_name: 'สาขาย่อย A' },
    { id: 3, branch_name: 'สาขาย่อย B' },
];

const BranchTransferPage = () => {
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [tab, setTab] = useState<'info' | 'items'>('info');
    const [search, setSearch] = useState('');
    const [records] = useState<any[]>([
        { id: 1, docNo: 'TRF-26040001', date: '24/04/2026', from: 'สำนักงานใหญ่', to: 'สาขาย่อย A', items: 5, approver: 'สมชาย', status: 'เรียบร้อย' },
        { id: 2, docNo: 'TRF-26040002', date: '23/04/2026', from: 'สาขาย่อย B', to: 'สำนักงานใหญ่', items: 2, approver: 'สมชาย', status: 'รอดำเนินการ' },
    ]);

    const [form, setForm] = useState<BranchTransferForm>({
        transfer_code: 'TRF-' + Date.now().toString().slice(-6),
        transfer_date: new Date().toISOString().split('T')[0] || '',
        from_branch_id: 0,
        to_branch_id: 0,
        approver: 'SP137',
        status: 'pending',
        note: ''
    });

    const [manualEntry, setManualEntry] = useState({ code: '', name: '', price: '' });
    const [selectedItems, setSelectedItems] = useState<TransferVehicle[]>([]);
    const [availableItems] = useState<TransferVehicle[]>([
        { id: 101, chassis_no: 'PRM-BK-001', engine_no: 'ENG-001', brand: 'HONDA', model_name: 'หมวกกันน็อก', model: 'หมวกกันน็อก', color: 'ดำ', engine_size: '0', type_code: 'GIFT', condition: 'รถใหม่' },
        { id: 102, chassis_no: 'PRM-BK-002', engine_no: 'ENG-002', brand: 'HONDA', model_name: 'หมวกกันน็อก', model: 'หมวกกันน็อก', color: 'ขาว', engine_size: '0', type_code: 'GIFT', condition: 'รถใหม่' },
    ]);

    const handleSelectVehicle = (v: TransferVehicle) => {
        if (!selectedItems.find(item => item.id === v.id)) {
            setSelectedItems([...selectedItems, v]);
        }
    };

    const handleRemoveVehicle = (id: number) => {
        setSelectedItems(selectedItems.filter(v => v.id !== id));
    };

    const handleAddManualItem = () => {
        if (!manualEntry.code || !manualEntry.name) {
            void Swal.fire('คำเตือน', 'กรุณาระบุรหัสสินค้าและชื่อสินค้า', 'warning');
            return;
        }
        const newItem: TransferVehicle = {
            id: Date.now(),
            chassis_no: manualEntry.code,
            engine_no: 'MANUAL-' + Date.now(),
            brand: 'MANUAL',
            model_name: manualEntry.name,
            model: manualEntry.name,
            color: '-',
            engine_size: '0',
            type_code: 'MANUAL',
            condition: 'รถใหม่'
        };
        setSelectedItems([...selectedItems, newItem]);
        setManualEntry({ code: '', name: '', price: '' });
    };

    const submitRecord = () => {
        if (selectedItems.length === 0) {
            void Swal.fire('คำเตือน', 'กรุณาเลือกรายการสินค้าที่ต้องการโอน', 'warning');
            return;
        }
        void Swal.fire({
            title: 'ยืนยันการบันทึกข้อมูล',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกรายการโอนย้ายเรียบร้อยแล้ว', 'success');
                setView('list');
                setSelectedItems([]);
            }
        });
    };

    const FieldLabel = ({ children }: any) => (
        <label className="text-sm font-medium text-gray-600 min-w-[140px] text-right">
            {children}
        </label>
    );

    const FormInputField = ({ value, onChange, icon: Icon, readOnly = false, type = "text", placeholder = "" }: any) => (
        <div className="flex-1 relative">
            <input 
                type={type} 
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange && onChange(e.target.value)}
                readOnly={readOnly}
                className={`w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-sm ${readOnly ? 'bg-slate-50' : ''}`}
            />
            {Icon && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <Icon size={18} />
                </div>
            )}
        </div>
    );

    if (view === 'list') {
        return (
            <div className="min-h-screen bg-slate-50 font-sans">
                <StepFormLayout
                    header={
                        <StickyFormHeader 
                            title="โอนย้ายสินค้าระหว่างสาขา"
                            icon={TbArrowLeftRight}
                            onBack={() => window.history.back()}
                            topOffset="top-[64px]"
                        />
                    }
                    steps={[{ id: 'list', title: 'ประวัติการโอนย้าย', isActive: true }]}
                    tools={
                        <FeatureCard 
                            variant="accent"
                            icon={TbPlus}
                            title="บันทึกโอนย้ายใหม่"
                            description="สร้างใบโอนย้ายสินค้าพรีเมียมระหว่างสาขา"
                            onClick={() => setView('entry')}
                        />
                    }
                >
                    <div className="space-y-8 animate-in fade-in duration-700">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <SummaryCard icon={TbArrowsLeftRight} label="รายการโอนวันนี้" value={records.length} unit="ใบ" color="orange" />
                            <SummaryCard icon={TbTruckDelivery} label="สินค้าระหว่างสาขา" value={14} unit="รายการ" color="blue" />
                            <SummaryCard icon={TbCheck} label="โอนย้ายสำเร็จ" value={85} unit="รายการ" color="emerald" />
                            <SummaryCard icon={TbBox} label="รอดำเนินการ" value={8} unit="รายการ" color="purple" />
                        </div>

                        <div className="bg-white rounded-[2.5rem] border border-zinc-200 shadow-sm overflow-hidden">
                            <DashboardMainTable
                                title="ประวัติการโอนย้ายล่าสุด"
                                subtitle="RECENT BRANCH TRANSFERS"
                                icon={TbHistory}
                                data={records.filter((r: any) => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.to.toLowerCase().includes(search.toLowerCase()) || r.from.toLowerCase().includes(search.toLowerCase()))}
                                headerActions={
                                    <SearchBar 
                                        value={search} 
                                        onChange={setSearch} 
                                        placeholder="ค้นหาเลขที่ใบโอน, สาขา..." 
                                        width="w-64"
                                    />
                                }
                                columns={[
                                    { header: 'เลขที่ใบโอน', key: 'docNo', render: (item: any) => <span className="font-bold text-primary-600">{item.docNo}</span> },
                                    { header: 'ต้นทาง -> ปลายทาง', render: (r: any) => `${r.from} -> ${r.to}` },
                                    { header: 'จำนวน', key: 'items', align: 'center', width: '120px' },
                                    { header: 'ผู้อนุมัติ', key: 'approver', width: '150px' },
                                    { header: 'สถานะ', render: (r: any) => <StatusBadge status={r.status === 'เรียบร้อย' ? 'completed' : 'pending'} label={r.status} />, align: 'center' },
                                ]}
                                onRowClick={() => setView('entry')}
                            />
                        </div>
                    </div>
                </StepFormLayout>
                <ScrollToTop />
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans animate-in fade-in duration-700">
            <StickyFormHeader
                title="บันทึกโอนย้ายสินค้าระหว่างสาขา"
                icon={TbArrowLeftRight}
                onBack={() => setView('list')}
                onSave={submitRecord}
                onExit={() => setView('list')}
                onNew={() => { setForm({ ...form, transfer_code: 'TRF-' + Date.now().toString().slice(-6) }); setSelectedItems([]); }}
                recorderName="SP137 (แอดมิน)"
                recordDate={new Date().toLocaleDateString('th-TH')}
                docNo={form.transfer_code}
                docLabel="เลขที่ใบโอน"
                topOffset="top-[64px]"
            />

            <div className="flex bg-white border-b border-slate-200 px-14 shrink-0">
                <button 
                    onClick={() => setTab('info')}
                    className={`px-8 py-5 text-sm font-black border-b-[3px] transition-all uppercase tracking-widest ${tab === 'info' ? 'text-primary-600 border-primary-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    ข้อมูลการโอนย้าย
                </button>
                <button 
                    onClick={() => setTab('items')}
                    className={`px-8 py-5 text-sm font-black border-b-[3px] transition-all uppercase tracking-widest ${tab === 'items' ? 'text-primary-600 border-primary-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    รายการสินค้าที่โอน ({selectedItems.length})
                </button>
            </div>

            <main className="flex-1 p-10 overflow-auto">
                <div className="max-w-[1600px] mx-auto">
                    {tab === 'info' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-[2.5rem] p-12 shadow-sm">
                                <SectionTitle className="text-2xl font-bold mb-8">ข้อมูลการโอนย้าย</SectionTitle>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>เลขที่ใบโอนย้าย</FieldLabel>
                                        <FormInputField value={form.transfer_code} readOnly />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>วันที่โอนย้าย</FieldLabel>
                                        <FormInputField value={form.transfer_date} type="date" icon={TbCalendar} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>สาขาต้นทาง</FieldLabel>
                                        <select value={form.from_branch_id} onChange={(e) => setForm({...form, from_branch_id: Number(e.target.value)})} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none">
                                            <option value={0}>เลือกสาขาต้นทาง</option>
                                            {uiBranches.map(b => <option key={b.id} value={b.id}>{b.branch_name}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                             {/* ... manual item list ... */}
                        </div>
                    )}
                </div>
            </main>
            <ScrollToTop />
        </div>
    );
};

export default BranchTransferPage;
