/**
 * หน้า "บันทึกการโอนย้ายสินค้าต่างสาขา" (Inter-branch Transfer Page)
 * ทำหน้าที่จัดการการโอนย้ายสินค้าระหว่างสาขาต่างๆ
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbArrowsLeftRight, TbPlus, 
    TbBox, TbTruckDelivery, 
    TbCheck, TbInfoCircle,
    TbPrinter, TbDownload, TbHistory, TbAlertTriangle,
    TbFileText, TbX
} from 'react-icons/tb';

import { 
    StickyFormHeader, 
    ScrollToTop, 
    StepFormLayout, 
    DashboardMainTable, 
    SummaryCard, 
    FeatureCard,
    PremiumsPageHeader
} from '@/features/premiums/components';
import { FormSection, FormField, LookupField, InputField } from '@/components/forms';
import DatePicker from '@/components/forms/DatePicker';

// Modals selection placeholders (similar to warehouse selection)
import { 
    BranchSelectionModal, StaffSelectionModal 
} from '../warehouse/components/SelectionModals';
import InquiryModal from '../warehouse/components/InquiryModal';

interface BranchTransferItem {
    id: number;
    code: string;
    name: string;
    qty: number;
    cost: number;
    balance: number;
}

const BranchTransferPage = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');

    // Data State
    const [form, setForm] = useState({
        transfer_no: '',
        transfer_date: new Date().toISOString().split('T')[0] ?? '',
        from_branch: '',
        to_branch: '',
        staff: '',
        approver: '',
        remark: '',
    });

    const [items, setItems] = useState<BranchTransferItem[]>([]);

    // Modal UI States
    const [isInquiryOpen, setIsInquiryOpen] = useState(false);
    const [isFromBranchModalOpen, setIsFromBranchModalOpen] = useState(false);
    const [isToBranchModalOpen, setIsToBranchModalOpen] = useState(false);
    const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
    const [isApproverModalOpen, setIsApproverModalOpen] = useState(false);

    // Derived Summary Calculation
    const totalQty = items.reduce((sum, item) => sum + Number(item.qty || 0), 0);
    const grandTotal = items.reduce((sum, item) => sum + (item.qty * item.cost), 0);

    const handleAddItem = () => {
        // Open modal or add new row directly
        const newItem: BranchTransferItem = {
            id: Date.now(),
            code: '',
            name: '',
            qty: 1,
            cost: 0,
            balance: 0
        };
        setItems([...items, newItem]);
    };

    const handleRemoveItem = (id: number) => {
        setItems(items.filter(item => item.id !== id));
    };

    const handleItemChange = (id: number, field: keyof BranchTransferItem, value: any) => {
        setItems(items.map(item => {
            if (item.id === id) {
                const updated = { ...item, [field]: value };
                // Mock product name mapping based on entered code
                if (field === 'code') {
                    if (value.toLowerCase().startsWith('prm')) {
                        updated.name = 'สินค้าพรีเมียมผ่านระบบสาขา';
                        updated.balance = 50;
                        updated.cost = 120;
                    } else if (value.toLowerCase().startsWith('spr')) {
                        updated.name = 'อะไหล่ศูนย์บริการ';
                        updated.balance = 100;
                        updated.cost = 450;
                    } else {
                        updated.name = 'ไม่พบรหัสสินค้า (โอนย้ายรหัสสินค้าแบบไม่มีแฟ้มหลัก)';
                        updated.balance = 0;
                        updated.cost = 0;
                    }
                }
                return updated;
            }
            return item;
        }));
    };

    const handleSubmit = () => {
        if (items.length === 0) {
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
            text: `ต้องการบันทึกใบโอนย้ายสินค้าต่างสาขาเลขที่ ${form.transfer_no} ใช่หรือไม่?`,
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
                    text: 'บันทึกใบโอนย้ายต่างสาขาเรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: '#ea580c'
                });
                setView('list');
                setItems([]);
            }
        });
    };

    const steps = [
        {
            id: 'info',
            title: 'ใบโอนย้ายให้สาขา',
            subtitle: 'รายละเอียดทั่วไป',
            isActive: activeTab === 'info',
            onClick: () => setActiveTab('info'),
        },
        {
            id: 'items',
            title: 'รายการที่โอนย้าย',
            subtitle: `${items.length} รายการ`,
            isActive: activeTab === 'items',
            onClick: () => setActiveTab('items'),
        }
    ];

    const tools = (
        <div className="space-y-6">
            <button
                type="button"
                onClick={() => window.alert(`กำลังเตรียมไฟล์พิมพ์ใบโอนย้ายต่างสาขา: ${form.transfer_no}`)}
                className="w-full text-left p-3.5 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group bg-white shadow-sm"
            >
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPrinter size={20} />
                    </div>
                    <div className="text-left">
                        <span className="text-[13px] font-bold text-zinc-700 group-hover:text-primary-700 block">พิมพ์ ใบโอนย้ายสินค้า</span>
                        <span className="text-[11px] text-zinc-500 block">เลขที่: {form.transfer_no || '-'}</span>
                    </div>
                </div>
            </button>
        </div>
    );

    if (view === 'list') {
        return (
            <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans">
                <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                    {/* Header */}
                    <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <PremiumsPageHeader
                            icon={TbArrowsLeftRight}
                            title="บันทึกการโอนย้ายสินค้าต่างสาขา"
                            onBack={() => window.history.back()}
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'โอนย้ายต่างสาขา', active: true },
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
                                title="บันทึกโอนย้ายต่างสาขาใหม่"
                                description="โอนย้ายสินค้าหรือของแถมต่างสาขา"
                                onClick={() => {
                                    setForm({
                                        transfer_no: 'TRB-' + Date.now().toString().slice(-6),
                                        transfer_date: new Date().toISOString().split('T')[0] ?? '',
                                        from_branch: '',
                                        to_branch: '',
                                        staff: '',
                                        approver: '',
                                        remark: '',
                                    });
                                    setItems([]);
                                    setView('entry');
                                    setActiveTab('info');
                                }}
                            />
                        </div>

                        <div className="md:col-span-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                            <SummaryCard
                                icon={TbArrowsLeftRight}
                                label="รายการโอนต่างสาขา"
                                value={0}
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
                            title="รายการโอนย้ายต่างสาขาล่าสุด"
                            subtitle="RECENT INTER-BRANCH TRANSFERS"
                            icon={TbHistory}
                            data={[]} // Emptied mock lists
                            searchConfig={{
                                value: search,
                                onChange: setSearch,
                                placeholder: "ค้นหาเลขที่ใบโอนต่างสาขา..."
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
                                { header: 'เลขที่ใบโอน', key: 'docNo', className: 'text-primary-600 font-bold' },
                                { header: 'วันที่', key: 'date' },
                                { header: 'จากสาขา', key: 'fromBranch' },
                                { header: 'ไปสาขา', key: 'toBranch' },
                                { header: 'พนักงานผู้โอน', key: 'staff' },
                                { header: 'สถานะ', key: 'status' }
                            ]}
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
                        title="บันทึกการโอนย้ายสินค้าต่างสาขา"
                        icon={TbArrowsLeftRight}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'โอนย้ายต่างสาขา', onClick: () => setView('list') },
                            { label: 'แบบฟอร์มบันทึก', active: true }
                        ]}
                        onBack={() => setView('list')}
                        onSave={handleSubmit}
                        onExit={() => setView('list')}
                        onNew={() => {
                            setForm({
                                transfer_no: 'TRB-' + Date.now().toString().slice(-6),
                                transfer_date: new Date().toISOString().split('T')[0] ?? '',
                                from_branch: '',
                                to_branch: '',
                                staff: '',
                                approver: '',
                                remark: '',
                            });
                            setItems([]);
                        }}
                        onInquiry={() => setIsInquiryOpen(true)}
                        recorderName="SP137 (แอดมิน)"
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
                            <div className="relative z-10 space-y-8">
                                <FormSection title="รายละเอียดใบโอนย้ายสินค้าต่างสาขา" cols={3}>
                                    <FormField label="ย้ายจากสาขา" required>
                                        <LookupField 
                                            value={form.from_branch}
                                            placeholder="เลือกสาขาต้นทาง..."
                                            onClick={() => setIsFromBranchModalOpen(true)}
                                        />
                                    </FormField>

                                    <FormField label="วันที่โอนย้าย" required>
                                        <DatePicker 
                                            value={form.transfer_date}
                                            onChange={(val: string | null) => setForm({ ...form, transfer_date: val ?? '' })}
                                        />
                                    </FormField>

                                    <FormField label="พนักงานผู้โอนย้าย" required>
                                        <LookupField 
                                            value={form.staff}
                                            placeholder="เลือกพนักงาน..."
                                            onClick={() => setIsStaffModalOpen(true)}
                                        />
                                    </FormField>

                                    <FormField label="เลขที่ใบโอนย้าย">
                                        <InputField
                                            readOnly
                                            value={form.transfer_no}
                                            placeholder="เลขที่ใบโอนย้ายสร้างอัตโนมัติ..."
                                        />
                                    </FormField>

                                    <FormField label="ย้ายไปสาขา" required>
                                        <LookupField 
                                            value={form.to_branch}
                                            placeholder="เลือกสาขาปลายทาง..."
                                            onClick={() => setIsToBranchModalOpen(true)}
                                        />
                                    </FormField>

                                    <FormField label="ผู้อนุมัติการโอนย้าย" required>
                                        <LookupField 
                                            value={form.approver}
                                            placeholder="เลือกผู้อนุมัติ..."
                                            onClick={() => setIsApproverModalOpen(true)}
                                        />
                                    </FormField>

                                    <FormField label="หมายเหตุ" className="col-span-3">
                                        <InputField
                                            value={form.remark}
                                            onChange={(e) => setForm({ ...form, remark: e.target.value })}
                                            placeholder="ระบุหมายเหตุเพิ่มเติม..."
                                        />
                                    </FormField>
                                </FormSection>

                                {/* Warnings & Notes (At the bottom, borderless clean text style) */}
                                <div className="space-y-2.5 pt-6 border-t border-gray-100">
                                    <div className="flex items-center gap-2.5 text-rose-600 font-semibold text-xs py-1">
                                        <TbAlertTriangle className="shrink-0 text-rose-500" size={18} />
                                        <span>คำเตือน: สร้างรหัสอะไหล่ในแฟ้มสินค้าตามสาขา ของสาขาปลายทางที่จะรับโอนอัตโนมัติ</span>
                                    </div>
                                    <div className="flex items-center gap-2.5 text-blue-600 font-semibold text-xs py-1">
                                        <TbInfoCircle className="shrink-0 text-blue-500" size={18} />
                                        <span>Note : ณ. Version นี้ สามารถโอนสินค้าให้สาขาอื่น โดยไม่จำเป็นต้องมีรหัสในแฟ้มสินค้าหลักก็ได้</span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="w-full space-y-6">
                                {items.length > 0 && (
                                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5">
                                        <div className="flex flex-wrap items-center justify-between gap-y-4 gap-x-8">
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                                    จำนวนโอนรวม
                                                </span>
                                                <span className="text-xl font-black text-slate-800">
                                                    {totalQty.toLocaleString()} ชิ้น
                                                </span>
                                            </div>
                                            <div className="w-px h-10 bg-slate-200 hidden lg:block" />
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                                    มูลค่ารวม
                                                </span>
                                                <span className="text-2xl font-black text-primary-600">
                                                    ฿{grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <DashboardMainTable
                                    title="รายการที่โอนย้าย"
                                    subtitle={`จำนวนทั้งหมด ${items.length} รายการ`}
                                    icon={TbFileText}
                                    data={items}
                                    emptyMessage="ยังไม่มีรายการสินค้าที่เลือกโอนย้าย กรุณาเพิ่มรายการด้วยตนเอง"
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
                                            header: 'รหัสสินค้า',
                                            render: (item: BranchTransferItem) => (
                                                <InputField
                                                    value={item.code}
                                                    onChange={e =>
                                                        handleItemChange(item.id, 'code', e.target.value)
                                                    }
                                                    placeholder="ป้อนรหัสสินค้า..."
                                                    aria-label={`รหัสสินค้าแถว ${item.id}`}
                                                    className="min-w-[140px]"
                                                />
                                            ),
                                            width: '160px',
                                        },
                                        {
                                            header: 'ชื่อสินค้า',
                                            render: (item: BranchTransferItem) =>
                                                item.name ? (
                                                    <span className="text-slate-700 text-sm">{item.name}</span>
                                                ) : (
                                                    <span className="text-slate-400 text-xs italic">
                                                        ระบบจะดึงชื่อสินค้าอัตโนมัติ
                                                    </span>
                                                ),
                                        },
                                        {
                                            header: 'จำนวนที่โอนย้าย',
                                            render: (item: BranchTransferItem) => (
                                                <InputField
                                                    type="number"
                                                    value={item.qty}
                                                    onChange={e =>
                                                        handleItemChange(
                                                            item.id,
                                                            'qty',
                                                            parseInt(e.target.value, 10) || 0,
                                                        )
                                                    }
                                                    aria-label={`จำนวนโอน ${item.code || item.id}`}
                                                    className="text-right w-24 ml-auto"
                                                />
                                            ),
                                            align: 'right',
                                            width: '120px',
                                        },
                                        {
                                            header: 'มูลค่า/หน่วย',
                                            render: (item: BranchTransferItem) => (
                                                <InputField
                                                    type="number"
                                                    value={item.cost}
                                                    onChange={e =>
                                                        handleItemChange(
                                                            item.id,
                                                            'cost',
                                                            parseFloat(e.target.value) || 0,
                                                        )
                                                    }
                                                    aria-label={`มูลค่าต่อหน่วย ${item.code || item.id}`}
                                                    className="text-right w-28 ml-auto"
                                                />
                                            ),
                                            align: 'right',
                                            width: '120px',
                                        },
                                        {
                                            header: 'ยอดคงเหลือ',
                                            render: (item: BranchTransferItem) => (
                                                <span className="font-semibold text-slate-600 text-right block">
                                                    {item.balance.toLocaleString()}
                                                </span>
                                            ),
                                            align: 'right',
                                            width: '110px',
                                        },
                                        {
                                            header: 'รวมมูลค่า',
                                            render: (item: BranchTransferItem) => (
                                                <span className="font-black text-primary-600 text-right block">
                                                    ฿{(item.qty * item.cost).toLocaleString(undefined, {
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
                                            render: (item: BranchTransferItem) => (
                                                <button
                                                    type="button"
                                                    onClick={e => {
                                                        e.stopPropagation();
                                                        handleRemoveItem(item.id);
                                                    }}
                                                    className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 rounded-xl transition-all shadow-sm"
                                                    aria-label={`ลบรายการ ${item.code || item.id}`}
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
                                            onClick={handleAddItem}
                                            className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                                        >
                                            <TbPlus size={16} className="text-primary-500" />
                                            เพิ่มสินค้า
                                        </button>
                                    }
                                    footer={null}
                                />
                            </div>
                        )}
                    </main>
                </div>
            </StepFormLayout>

            <InquiryModal 
                isOpen={isInquiryOpen}
                onClose={() => setIsInquiryOpen(false)}
                onSelect={() => {}}
                searchQuery="" setSearchQuery={() => {}}
            />

            <BranchSelectionModal 
                isOpen={isFromBranchModalOpen}
                onClose={() => setIsFromBranchModalOpen(false)}
                items={[]}
                onSelect={(b: any) => setForm({ ...form, from_branch: b.name || b.code })}
            />

            <BranchSelectionModal 
                isOpen={isToBranchModalOpen}
                onClose={() => setIsToBranchModalOpen(false)}
                items={[]}
                onSelect={(b: any) => setForm({ ...form, to_branch: b.name || b.code })}
            />

            <StaffSelectionModal 
                isOpen={isStaffModalOpen}
                onClose={() => setIsStaffModalOpen(false)}
                items={[]}
                onSelect={(s: any) => setForm({ ...form, staff: s.name || s.code })}
            />

            <StaffSelectionModal 
                isOpen={isApproverModalOpen}
                onClose={() => setIsApproverModalOpen(false)}
                items={[]}
                onSelect={(s: any) => setForm({ ...form, approver: s.name || s.code })}
            />

            <ScrollToTop />
        </div>
    );
};

export default BranchTransferPage;
