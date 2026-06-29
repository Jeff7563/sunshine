/**
 * หน้า "โอนย้ายของแถมระหว่างคลัง" (Warehouse Transfer Page)
 * ทำหน้าที่จัดการการโอนย้ายสินค้าพรีเมียมและอะไหล่ระหว่างคลังภายในสาขาเดียวกันหรือต่างสาขา
 */
import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import Swal from 'sweetalert2';
import { 
    TbArrowsLeftRight, TbPlus, TbFileText, 
    TbCalendar, TbBox, TbTruckDelivery, 
    TbCheck, TbInfoCircle, TbSearch,
    TbArrowRight, TbPrinter,
    TbDownload, TbHistory, TbX
} from 'react-icons/tb';

<<<<<<< HEAD
import { useStAccessoryStockBalance } from '@/regionAPI/st/st_accessory_stock_balance/hook';
import { useStAccessoryStockMovement } from '@/regionAPI/st/st_accessory_stock_movement/hook';
=======
const MOCK_TRANSFER_RECORDS: any[] = [];
const MOCK_PREMIUM_STOCK: any[] = [];
const MOCK_BRANCHES: any[] = [];
const MOCK_WAREHOUSES: any[] = [];
>>>>>>> 78c347498909230370b2ba1a48efd22eff6ffc50

import { 
    StickyFormHeader, 
    ScrollToTop, 
    StepFormLayout, 
    DashboardMainTable, 
    SummaryCard, 
    FeatureCard,
    PremiumsPageHeader
} from '@/features/premiums/components';
import { StatusBadge } from '@/components/data-display';
import { FormSection, FormField, LookupField, InputField } from '@/components/forms';
import DatePicker from '@/components/forms/DatePicker';
import { 
<<<<<<< HEAD
    WarehouseSelectionModal 
=======
    BranchSelectionModal, WarehouseSelectionModal 
>>>>>>> 78c347498909230370b2ba1a48efd22eff6ffc50
} from './components/SelectionModals';
import InquiryModal from './components/InquiryModal';
import { usePremiumsTransferUser } from '../utils/transferUser';

interface TransferVehicleItem {
    id: number;
    chassis_no: string;
    brand: string;
    model: string;
    color: string;
    price?: number;
}

const WarehouseTransferPage = () => {
    const { staffCode, recorderName } = usePremiumsTransferUser();

    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');
    const [showPickStock, setShowPickStock] = useState(false);
    const [stockSearch, setStockSearch] = useState('');

    // Data State
    const [form, setForm] = useState({
        transfer_no: '',
        transfer_date: new Date().toISOString().split('T')[0] ?? '',
        from_branch_code: '',
        from_branch_name: '',
        from_warehouse_code: '',
        to_branch_code: '',
        to_warehouse_code: '',
        transfer_staff_code: '',
        transfer_staff_name: '',
        remark: '',
    });

    const { account } = useAuth();
    const { data: warehouses } = useStWarehouses();
    const { data: stockBalance, loadData: loadStock } = useStAccessoryStockBalance();
    const { data: stockMovements, loadData: loadMovements } = useStAccessoryStockMovement();

    useEffect(() => {
        loadStock();
        loadMovements();
    }, [loadStock, loadMovements]);

    useEffect(() => {
        if (account && view === 'entry' && !form.from_branch_code) {
            setForm(prev => ({
                ...prev,
                from_branch_code: account.branch_code || '',
                from_branch_name: account.branch_name || '',
                transfer_staff_code: account.acc_user || '',
                transfer_staff_name: `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || '',
            }));
        }
    }, [account, view]);

    const [selectedVehicles, setSelectedVehicles] = useState<TransferVehicleItem[]>([]);

    // Modal UI States
    const [isInquiryOpen, setIsInquiryOpen] = useState(false);
<<<<<<< HEAD
=======
    const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
>>>>>>> 78c347498909230370b2ba1a48efd22eff6ffc50
    const [isFromWHModalOpen, setIsFromWHModalOpen] = useState(false);
    const [isToWHModalOpen, setIsToWHModalOpen] = useState(false);

    // Derived Data
    const availableVehicles = stockBalance.filter(v => !selectedVehicles.find(sv => sv.id === v.accessory_id)).map(v => ({
        id: v.accessory_id,
        chassis_no: `ACC-${v.accessory_id}`, // Mock chassis for accessory
        brand: 'Accessory',
        model: `ID: ${v.accessory_id}`,
        color: v.status,
    }));
    const fromWarehouses = warehouses;
    const toWarehouses = warehouses;

    const handleSelect = (v: TransferVehicleItem) => {
        if (!selectedVehicles.find(item => item.id === v.id)) {
            setSelectedVehicles([...selectedVehicles, { ...v, price: 0 }]);
        }
    };

    const handleRemove = (id: number) => {
        setSelectedVehicles(selectedVehicles.filter(v => v.id !== id));
    };

    const handlePriceChange = (id: number, price: number) => {
        setSelectedVehicles(prev =>
            prev.map(v => (v.id === id ? { ...v, price } : v)),
        );
    };

    const filteredAvailableVehicles = availableVehicles.filter(
        v =>
            v.chassis_no.toLowerCase().includes(stockSearch.toLowerCase()) ||
            v.brand.toLowerCase().includes(stockSearch.toLowerCase()) ||
            v.model.toLowerCase().includes(stockSearch.toLowerCase()),
    );

    const totalTransferValue = selectedVehicles.reduce(
        (sum, v) => sum + Number(v.price || 0),
        0,
    );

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
<<<<<<< HEAD
            from_warehouse_code: warehouses.find((w: any) => w.warehouse_code === record.from || w.warehouse_name === record.from)?.warehouse_code || '',
            to_warehouse_code: warehouses.find((w: any) => w.warehouse_code === record.to || w.warehouse_name === record.to)?.warehouse_code || '',
            transfer_staff_code: record.staff || '',
=======
            from_warehouse_code: MOCK_WAREHOUSES.find((w: any) => w.warehouse_code === record.from || w.warehouse_name === record.from)?.warehouse_code || '',
            to_warehouse_code: MOCK_WAREHOUSES.find((w: any) => w.warehouse_code === record.to || w.warehouse_name === record.to)?.warehouse_code || '',
            transfer_staff_code: record.staff || staffCode,
>>>>>>> 78c347498909230370b2ba1a48efd22eff6ffc50
        });
        setIsInquiryOpen(false);
        setView('entry');
    };

    const steps = [
        {
            id: 'info',
            title: 'ข้อมูลการโอนย้าย',
            subtitle: 'รายละเอียดทั่วไป',
            isActive: activeTab === 'info',
            onClick: () => setActiveTab('info'),
        },
        {
            id: 'items',
            title: 'เลือกสินค้าที่โอน',
            subtitle: `${selectedVehicles.length} รายการ`,
            isActive: activeTab === 'items',
            onClick: () => setActiveTab('items'),
        }
    ];

    const tools = (
        <div className="space-y-6">
            <div className="bg-[#fffbf2] border-2 border-primary-200 rounded-2xl p-6 flex flex-col items-center gap-2 shadow-sm relative overflow-hidden">
                <span className="text-[10px] font-bold text-primary-400 uppercase tracking-[0.3em]">สถานะใบโอนย้าย</span>
                <span className="text-2xl font-black text-primary-600 tracking-tighter">ฉบับร่าง (DRAFT)</span>
            </div>

            <div className="bg-white rounded-xl border border-zinc-200 p-6 space-y-6 shadow-sm">
                <div className="p-4 bg-primary-50/50 rounded-xl border border-primary-100 flex items-start gap-3">
                    <TbInfoCircle className="text-primary-500 shrink-0 mt-0.5" size={18} />
                    <span className="text-[11px] font-bold text-primary-700 leading-relaxed uppercase tracking-tight">
                        สินค้าจะอยู่ในสถานะ "ระหว่างทาง" (In-Transit) จนกว่าปลายทางจะกดรับ
                    </span>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                        <TbFileText size={16} /> หมายเหตุ (Remarks)
                    </label>
                    <textarea 
                        className="w-full h-32 p-4 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-400 transition-all resize-none"
                        placeholder="ระบุรายละเอียดการโอนย้าย..."
                        value={form.remark}
                        onChange={(e) => setForm({ ...form, remark: e.target.value })}
                    />
                </div>
            </div>
            
            <button
                type="button"
                onClick={handleSubmit}
                className="w-full text-left p-3.5 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group bg-white shadow-sm"
            >
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbCheck size={20} />
                    </div>
                    <div className="text-left">
                        <span className="text-[13px] font-bold text-zinc-700 group-hover:text-primary-700 block">บันทึกการโอนย้าย</span>
                        <span className="text-[11px] text-zinc-500 block">ยืนยันรายการโอน</span>
                    </div>
                </div>
            </button>
        </div>
    );

    if (view === 'list') {
        return (
            <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans">
                <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                    {/* Page Header (Matching Credit Note layout) */}
                    <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <PremiumsPageHeader
                            icon={TbArrowsLeftRight}
                            title="โอนย้ายของแถมระหว่างคลัง"
                            onBack={() => window.history.back()}
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'โอนย้ายระหว่างคลัง', active: true },
                            ]}
                            noIconBorder={true}
                        />
                    </div>

                    {/* FeatureCard & Summary Grid (warehouse-status layout) */}
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                        <div className="md:col-span-1">
                            <FeatureCard
                                variant="accent"
                                icon={TbPlus}
                                title="บันทึกโอนย้ายใหม่"
                                description="สร้างใบโอนย้ายสินค้าพรีเมียมระหว่างคลัง"
                                onClick={() => {
                                    setForm({
                                        ...form,
                                        transfer_no: 'TR-' + Date.now().toString().slice(-6),
                                        transfer_date: new Date().toISOString().split('T')[0] ?? '',
                                        transfer_staff_code: staffCode,
                                        to_warehouse_code: '',
                                        remark: '',
                                    });
                                    setSelectedVehicles([]);
                                    setView('entry');
                                    setActiveTab('info');
                                }}
                            />
                        </div>

                        <div className="md:col-span-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                            <SummaryCard
                                icon={TbArrowsLeftRight}
                                label="รายการโอนวันนี้"
                                value={stockMovements.filter(m => m.movement_type === 'TRANSFER').length}
                                unit="ใบ"
                                color="orange"
                                isActive={true}
                            />
                            <SummaryCard icon={TbTruckDelivery} label="สินค้าระหว่างทาง" value={0} unit="รายการ" color="blue" />
                            <SummaryCard icon={TbCheck} label="โอนย้ายสำเร็จ" value={0} unit="รายการ" color="emerald" />
                            <SummaryCard icon={TbBox} label="สินค้ารอรับเข้า" value={0} unit="รายการ" color="purple" />
                        </div>
                    </div>

                    {/* Main Table */}
                    <DashboardMainTable
                            title="ประวัติการโอนย้ายล่าสุด"
                            subtitle="RECENT WAREHOUSE TRANSFERS"
                            icon={TbHistory}
                            data={stockMovements.filter(m => m.movement_type === 'TRANSFER')}
                            searchConfig={{
                                value: search,
                                onChange: setSearch,
                                placeholder: "ค้นหาเลขที่ใบโอน, คลัง..."
                            }}
                            headerActions={
                                <button 
                                    onClick={() => window.alert('Export Excel')} 
                                    className="h-10 px-4 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
                                >
                                    <TbDownload size={16} />
                                    <span>Export</span>
                                </button>
                            }
                            isWhiteHeader={true}
                            columns={[
                                { 
                                    header: 'เลขที่ใบโอน', 
                                    key: 'docNo',
                                    render: (item: any) => (
                                        <div className="flex flex-col">
                                            <span className="font-bold text-primary-600 text-sm tracking-tight">{item.st_accessory_stock_movement_id}</span>
                                            <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                                                <TbCalendar size={14} /> {item.created_at || '-'}
                                            </div>
                                        </div>
                                    )
                                },
                                { 
                                    header: 'ต้นทาง -> ปลายทาง', 
                                    key: 'from',
                                    render: (item: any) => (
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-gray-800 text-sm">{item.source_warehouse_id || '-'}</span>
                                            <TbArrowRight size={14} className="text-gray-400" />
                                            <span className="font-semibold text-blue-600 text-sm">{item.destination_warehouse_id || '-'}</span>
                                        </div>
                                    )
                                },
                                { header: 'พนักงาน', key: 'staff', width: '150px' },
                                { 
                                    header: 'จำนวน', 
                                    key: 'items',
                                    render: (item: any) => <span className="font-bold text-gray-900 text-sm">{item.quantity} รายการ</span>,
                                    align: 'right',
                                },
                                { 
                                    header: 'สถานะ', 
                                    key: 'status',
                                    render: (item: any) => (
                                        <StatusBadge 
                                            status={item.status === 'เรียบร้อย' ? 'completed' : 'pending'} 
                                            label={item.status} 
                                        />
                                    ),
                                    align: 'center',
                                },
                                {
                                    header: 'จัดการ',
                                    render: () => (
                                        <div className="flex items-center justify-center gap-1">
                                            <button type="button" className="p-2 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50 transition-all" aria-label="ดูรายละเอียด"><TbFileText size={18} /></button>
                                            <button type="button" className="p-2 text-gray-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50 transition-all" aria-label="พิมพ์"><TbPrinter size={18} /></button>
                                        </div>
                                    ),
                                    align: 'center',
                                    width: '100px'
                                }
                            ]}
                            onRowClick={(r) => handleInquirySelect(r)}
                    />
                </div>
                <ScrollToTop />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <StepFormLayout
                header={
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
                                transfer_staff_code: staffCode,
                                to_warehouse_code: '',
                                remark: '',
                            });
                            setSelectedVehicles([]);
                        }}
                        onInquiry={() => setIsInquiryOpen(true)}
                        recorderName={recorderName}
                        recordDate={new Date().toLocaleDateString('th-TH')}
                        docNo={form.transfer_no}
                        docLabel="เลขที่ใบโอน"
                        topOffset="top-[64px]"
                    />
                }
                steps={steps}
                tools={tools}
            >
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                    <main className="flex-1 p-6 md:p-10 overflow-auto text-left">
                        {activeTab === 'info' ? (
                            <div className="relative z-10">
                                <FormSection title="รายละเอียดข้อมูลจำเพาะการโอนย้าย" cols={3}>
                                    <FormField label="เลขที่ใบโอนย้าย">
                                        <InputField
                                            readOnly
                                            value={form.transfer_no}
                                            placeholder="เลขที่ใบโอนจะสร้างอัตโนมัติ..."
                                        />
                                    </FormField>

                                    <FormField label="วันที่โอนย้าย" required>
                                        <DatePicker 
                                            value={form.transfer_date}
                                            onChange={(val: string | null) => setForm({ ...form, transfer_date: val ?? '' })}
                                        />
                                    </FormField>

                                    <FormField label="สาขาที่ดำเนินการ" required>
                                        <InputField 
                                            value={form.from_branch_name || form.from_branch_code}
                                            readOnly
                                            placeholder="ดึงจากระบบ..."
                                            className="bg-slate-50 cursor-not-allowed text-slate-500"
                                        />
                                    </FormField>

<<<<<<< HEAD
                                    <FormField label="พนักงานผู้โอน" required>
                                        <InputField 
                                            value={form.transfer_staff_name || form.transfer_staff_code}
                                            readOnly
                                            placeholder="ดึงจากระบบ..."
                                            className="bg-slate-50 cursor-not-allowed text-slate-500"
=======
                                    <FormField label="รหัสพนักงาน" required>
                                        <InputField
                                            readOnly
                                            value={form.transfer_staff_code || staffCode}
                                            placeholder="รหัสพนักงานผู้ใช้งาน..."
>>>>>>> 78c347498909230370b2ba1a48efd22eff6ffc50
                                        />
                                    </FormField>

                                    <FormField label="คลังต้นทาง" required>
                                        <LookupField 
                                            value={fromWarehouses.find((w: any) => w.warehouse_code === form.from_warehouse_code)?.warehouse_name || ''}
                                            placeholder="เลือกคลังต้นทาง..."
                                            onClick={() => setIsFromWHModalOpen(true)}
                                        />
                                    </FormField>

                                    <FormField label="คลังปลายทาง" required>
                                        <LookupField 
                                            value={toWarehouses.find((w: any) => w.warehouse_code === form.to_warehouse_code)?.warehouse_name || ''}
                                            placeholder="เลือกคลังปลายทาง..."
                                            onClick={() => setIsToWHModalOpen(true)}
                                        />
                                    </FormField>
                                </FormSection>
                            </div>
                        ) : (
                            <div className="w-full space-y-6">
                                {selectedVehicles.length > 0 && (
                                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5">
                                        <div className="flex flex-wrap items-center justify-between gap-y-4 gap-x-8">
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                                    จำนวนรายการโอน
                                                </span>
                                                <span className="text-xl font-black text-slate-800">
                                                    {selectedVehicles.length.toLocaleString()} รายการ
                                                </span>
                                            </div>
                                            <div className="w-px h-10 bg-slate-200 hidden lg:block" />
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                                    มูลค่าโอนรวม
                                                </span>
                                                <span className="text-2xl font-black text-primary-600">
                                                    ฿{totalTransferValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <DashboardMainTable
                                    title="รายการสินค้าที่โอน"
                                    subtitle={`จำนวนทั้งหมด ${selectedVehicles.length} รายการ`}
                                    icon={TbFileText}
                                    data={selectedVehicles}
                                    emptyMessage="ยังไม่มีรายการสินค้าที่เลือกโอน กรุณาเลือกจากสต็อกคลังต้นทาง"
                                    isWhiteHeader={true}
                                    columns={[
                                        {
                                            header: 'ลำดับ',
                                            render: (_item, index) => (
                                                <span className="text-slate-400">{index + 1}</span>
                                            ),
                                            width: '50px',
                                            align: 'center',
                                        },
                                        {
                                            header: 'เลขตัวถัง',
                                            render: (item: TransferVehicleItem) => (
                                                <span className="font-bold text-primary-600 text-sm">{item.chassis_no}</span>
                                            ),
                                            width: '160px',
                                        },
                                        {
                                            header: 'รายละเอียดสินค้า',
                                            render: (item: TransferVehicleItem) =>
                                                item.brand ? (
                                                    <span className="text-slate-700 text-sm">{item.brand} {item.model} <span className="text-slate-400 text-xs">({item.color})</span></span>
                                                ) : (
                                                    <span className="text-slate-400 text-xs italic">
                                                        ระบบจะดึงข้อมูลอัตโนมัติ
                                                    </span>
                                                ),
                                        },
                                        {
                                            header: 'ราคาโอนภายใน',
                                            render: (item: TransferVehicleItem) => (
                                                <InputField
                                                    type="number"
                                                    value={item.price ?? 0}
                                                    onChange={e =>
                                                        handlePriceChange(item.id, Number(e.target.value) || 0)
                                                    }
                                                    aria-label={`ราคาโอน ${item.chassis_no}`}
                                                    className="text-right w-28 ml-auto"
                                                />
                                            ),
                                            align: 'right',
                                            width: '120px',
                                        },
                                        {
                                            header: 'รวมมูลค่า',
                                            render: (item: TransferVehicleItem) => (
                                                <span className="font-black text-primary-600 text-right block">
                                                    ฿{(Number(item.price) || 0).toLocaleString(undefined, {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    })}
                                                </span>
                                            ),
                                            align: 'right',
                                            width: '120px',
                                        },
                                        {
                                            header: 'จัดการ',
                                            render: (item: TransferVehicleItem) => (
                                                <button
                                                    type="button"
                                                    onClick={e => {
                                                        e.stopPropagation();
                                                        handleRemove(item.id);
                                                    }}
                                                    className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 rounded-xl transition-all shadow-sm"
                                                    aria-label={`ลบรายการ ${item.chassis_no}`}
                                                >
                                                    <TbX size={16} />
                                                </button>
                                            ),
                                            align: 'center',
                                            width: '80px',
                                        },
                                    ]}
                                    headerActions={
                                        <button
                                            type="button"
                                            onClick={() => setShowPickStock(!showPickStock)}
                                            className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                                        >
                                            {showPickStock ? <TbX size={16} /> : <TbPlus size={16} className="text-primary-500" />}
                                            {showPickStock ? 'ปิดหน้าต่าง' : 'เลือกจากสต็อก'}
                                        </button>
                                    }
                                    footer={null}
                                />

                                {showPickStock && (
                                    <div className="border border-slate-200 rounded-2xl p-4 sm:p-6 lg:p-8 bg-white shadow-sm">
                                        <h4 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
                                            <TbPlus className="text-primary-500" size={24} />
                                            เลือกสินค้าจากคลังต้นทาง
                                        </h4>
                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                                            <div className="md:col-span-8">
                                                <label htmlFor="transfer-stock-search" className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mb-2 block">
                                                    ค้นหา (เลขตัวถัง / ชื่อสินค้า)
                                                </label>
                                                <div className="relative">
                                                    <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                    <input
                                                        id="transfer-stock-search"
                                                        type="text"
                                                        value={stockSearch}
                                                        onChange={e => setStockSearch(e.target.value)}
                                                        className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-50 outline-none transition-all"
                                                        placeholder="พิมพ์เพื่อค้นหาสินค้าในคลังต้นทาง..."
                                                    />
                                                </div>
                                            </div>
                                            <div className="md:col-span-4 flex items-end">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowPickStock(false);
                                                        setStockSearch('');
                                                    }}
                                                    className="h-12 w-full px-6 bg-slate-100 text-slate-500 rounded-2xl text-sm font-black hover:bg-slate-200 transition-all"
                                                >
                                                    ปิดหน้าต่าง
                                                </button>
                                            </div>
                                        </div>
                                        <div className="mt-6 max-h-64 overflow-y-auto divide-y divide-slate-100 border border-slate-100 rounded-xl">
                                            {filteredAvailableVehicles.length === 0 ? (
                                                <div className="py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
                                                    ไม่มีรายการในสต็อกคลังต้นทาง
                                                </div>
                                            ) : (
                                                filteredAvailableVehicles.map(v => (
                                                    <button
                                                        key={v.id}
                                                        type="button"
                                                        onClick={() => {
                                                            handleSelect(v);
                                                            setShowPickStock(false);
                                                            setStockSearch('');
                                                        }}
                                                        className="w-full px-6 py-4 text-left hover:bg-primary-50/50 flex items-center justify-between transition-all"
                                                    >
                                                        <div>
                                                            <span className="font-bold text-primary-600 text-sm block">{v.chassis_no}</span>
                                                            <span className="text-xs text-slate-400">{v.brand} {v.model} • {v.color}</span>
                                                        </div>
                                                        <TbPlus className="text-primary-500" size={20} />
                                                    </button>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </main>
                </div>
            </StepFormLayout>

            <InquiryModal 
                isOpen={isInquiryOpen}
                onClose={() => setIsInquiryOpen(false)}
                onSelect={handleInquirySelect}
                searchQuery="" setSearchQuery={() => {}}
            />

<<<<<<< HEAD
=======
            <BranchSelectionModal 
                isOpen={isBranchModalOpen}
                onClose={() => setIsBranchModalOpen(false)}
                items={MOCK_BRANCHES}
                onSelect={(b: any) => setForm({ ...form, from_branch_code: b.code })}
            />
>>>>>>> 78c347498909230370b2ba1a48efd22eff6ffc50

            <WarehouseSelectionModal 
                title="เลือกคลังสินค้าต้นทาง"
                isOpen={isFromWHModalOpen}
                onClose={() => setIsFromWHModalOpen(false)}
                items={warehouses}
                onSelect={(w: any) => setForm({ ...form, from_warehouse_code: w.code })}
            />

            <WarehouseSelectionModal 
                title="เลือกคลังสินค้าปลายทาง"
                isOpen={isToWHModalOpen}
                onClose={() => setIsToWHModalOpen(false)}
                items={warehouses}
                onSelect={(w: any) => setForm({ ...form, to_warehouse_code: w.code })}
            />

            <ScrollToTop />
        </div>
    );
};

export default WarehouseTransferPage;
