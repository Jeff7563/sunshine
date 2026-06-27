/**
 * หน้า "บันทึกรับการโอนย้ายสินค้าต่างสาขา" (Inter-branch Transfer Receiving Page)
 * ทำหน้าที่จัดการการบันทึกรับสินค้าที่โอนมาจากสาขาอื่น
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbArrowsLeftRight, TbPlus, TbTrash,
    TbCheck, TbPrinter, 
    TbDownload, TbHistory, TbTruckDelivery, TbBox
} from 'react-icons/tb';

import { 
    StickyFormHeader, 
    ScrollToTop, 
    StepFormLayout, 
    DashboardMainTable, 
    SummaryCard, 
    FeatureCard,
} from '@/features/premiums/components';
import { FormSection, FormField, LookupField, InputField } from '@/components/forms';
import DatePicker from '@/components/forms/DatePicker';

// Modals selection placeholders
import { 
    BranchSelectionModal, StaffSelectionModal 
} from '../warehouse/components/SelectionModals';
import InquiryModal from '../warehouse/components/InquiryModal';

interface BranchReceiveItem {
    id: number;
    code: string;
    name: string;
    qty: number;
    cost: number;
}

const BranchReceivePage = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');

    // Data State
    const [form, setForm] = useState({
        receive_no: '',
        receive_date: new Date().toISOString().split('T')[0] ?? '',
        transfer_branch: '',
        transfer_staff_code: '',
        ref_transfer_no: '',
        transfer_date: '',
        receiver_staff: '',
        remark: '',
    });

    const [items, setItems] = useState<BranchReceiveItem[]>([]);

    // Modal UI States
    const [isInquiryOpen, setIsInquiryOpen] = useState(false);
    const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
    const [isTransferStaffModalOpen, setIsTransferStaffModalOpen] = useState(false);
    const [isReceiverStaffModalOpen, setIsReceiverStaffModalOpen] = useState(false);

    // Summary calculation (Matching receive form style)
    const totalQty = items.reduce((sum, it) => sum + Number(it.qty || 0), 0);
    const grandTotal = items.reduce((sum, it) => sum + (Number(it.qty || 0) * Number(it.cost || 0)), 0);

    const handleAddItem = () => {
        const newItem: BranchReceiveItem = {
            id: Date.now(),
            code: '',
            name: '',
            qty: 1,
            cost: 0
        };
        setItems([...items, newItem]);
    };

    const handleRemoveItem = (id: number) => {
        setItems(items.filter(item => item.id !== id));
    };

    const handleItemChange = (id: number, field: keyof BranchReceiveItem, value: any) => {
        setItems(items.map(item => {
            if (item.id === id) {
                const updated = { ...item, [field]: value };
                if (field === 'code') {
                    if (value.toLowerCase().startsWith('prm')) {
                        updated.name = 'สินค้าพรีเมียมสาขา';
                        updated.cost = 120;
                    } else if (value.toLowerCase().startsWith('spr')) {
                        updated.name = 'อะไหล่ซ่อมบำรุง';
                        updated.cost = 350;
                    } else {
                        updated.name = 'ไม่พบรหัสในสารบบหลัก (รับโอนสินค้าแบบชั่วคราว)';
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
                text: 'กรุณาเลือกรายการสินค้าที่ต้องการรับโอนอย่างน้อย 1 รายการ', 
                icon: 'warning', 
                confirmButtonColor: '#ea580c' 
            });
            return;
        }

        void Swal.fire({
            title: 'ยืนยันการรับโอน',
            text: `ต้องการบันทึกใบรับโอนสินค้าต่างสาขาเลขที่ ${form.receive_no} ใช่หรือไม่?`,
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
                    text: 'บันทึกใบรับโอนสินค้าต่างสาขาเรียบร้อยแล้ว',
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
            title: 'ใบรับโอนสินค้าต่างสาขา',
            subtitle: 'รายละเอียดทั่วไป',
            isActive: activeTab === 'info',
            onClick: () => setActiveTab('info'),
        },
        {
            id: 'items',
            title: 'สาขารับโอน',
            subtitle: `${items.length} รายการ`,
            isActive: activeTab === 'items',
            onClick: () => setActiveTab('items'),
        }
    ];

    const tools = (
        <div className="space-y-6">
            <button
                type="button"
                onClick={() => window.alert(`กำลังพิมพ์ใบโอนย้ายสินค้า: ${form.receive_no}`)}
                className="w-full text-left p-3.5 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group bg-white shadow-sm"
            >
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPrinter size={20} />
                    </div>
                    <div className="text-left">
                        <span className="text-[13px] font-bold text-zinc-700 group-hover:text-primary-700 block">พิมพ์ ใบโอนย้ายสินค้า</span>
                        <span className="text-[11px] text-zinc-500 block">เลขที่ใบรับ: {form.receive_no || '-'}</span>
                    </div>
                </div>
            </button>
        </div>
    );

    if (view === 'list') {
        return (
            <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans">
                <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                        <div className="md:col-span-1">
                            <FeatureCard
                                variant="accent"
                                icon={TbPlus}
                                title="บันทึกรับโอนต่างสาขาใหม่"
                                description="บันทึกเอกสารรับสินค้าโอนเข้าจากสาขาอื่น"
                                onClick={() => {
                                    setForm({
                                        receive_no: 'REB-' + Date.now().toString().slice(-6),
                                        receive_date: new Date().toISOString().split('T')[0] ?? '',
                                        transfer_branch: '',
                                        transfer_staff_code: '',
                                        ref_transfer_no: '',
                                        transfer_date: '',
                                        receiver_staff: '',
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
                                label="รับโอนต่างสาขาตัวจริง"
                                value={0}
                                unit="ใบ"
                                color="orange"
                                isActive={true}
                            />
                            <SummaryCard icon={TbTruckDelivery} label="รายการตรวจสอบความถูกต้อง" value={0} unit="รายการ" color="blue" />
                            <SummaryCard icon={TbCheck} label="รับเข้าเรียบร้อย" value={0} unit="รายการ" color="emerald" />
                            <SummaryCard icon={TbBox} label="รอดำเนินการคัดกรอง" value={0} unit="รายการ" color="purple" />
                        </div>
                    </div>

                    <DashboardMainTable
                            title="รายการรับโอนต่างสาขาล่าสุด"
                            subtitle="RECENT INTER-BRANCH RECEIVED TRANSFERS"
                            icon={TbHistory}
                            data={[]}
                            searchConfig={{
                                value: search,
                                onChange: setSearch,
                                placeholder: "ค้นหาเลขที่ใบรับโอน..."
                            }}
                            headerActions={
                                <button 
                                    type="button"
                                    onClick={() => window.alert('Export Excel')} 
                                    className="h-10 px-4 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
                                >
                                    <TbDownload size={16} />
                                    <span>Export</span>
                                </button>
                            }
                            isWhiteHeader={true}
                            columns={[
                                { header: 'เลขที่ใบรับโอน', key: 'docNo', className: 'text-primary-600 font-bold' },
                                { header: 'วันที่รับของ', key: 'receiveDate' },
                                { header: 'จากสาขาที่โอน', key: 'fromBranch' },
                                { header: 'เลขที่ใบโอนอ้างอิง', key: 'refNo' },
                                { header: 'ผู้รับของ', key: 'receiver' },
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
                        title="บันทึกรับการโอนย้ายสินค้าต่างสาขา"
                        icon={TbArrowsLeftRight}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'รับโอนต่างสาขา', onClick: () => setView('list') },
                            { label: 'แบบฟอร์มบันทึก', active: true }
                        ]}
                        onBack={() => setView('list')}
                        onSave={handleSubmit}
                        onExit={() => setView('list')}
                        onNew={() => {
                            setForm({
                                receive_no: 'REB-' + Date.now().toString().slice(-6),
                                receive_date: new Date().toISOString().split('T')[0] ?? '',
                                transfer_branch: '',
                                transfer_staff_code: '',
                                ref_transfer_no: '',
                                transfer_date: '',
                                receiver_staff: '',
                                remark: '',
                            });
                            setItems([]);
                        }}
                        onInquiry={() => setIsInquiryOpen(true)}
                        recorderName="SP137 (แอดมิน)"
                        recordDate={new Date().toLocaleDateString('th-TH')}
                        docNo={form.receive_no}
                        docLabel="เลขที่ใบรับโอน"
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
                                <FormSection title="รายละเอียดใบรับโอนสินค้าต่างสาขา" cols={3}>
                                    <FormField label="วันที่รับของ" required>
                                        <DatePicker 
                                            value={form.receive_date}
                                            onChange={(val: string | null) => setForm({ ...form, receive_date: val ?? '' })}
                                        />
                                    </FormField>

                                    <FormField label="สาขาที่โอนย้าย" required>
                                        <LookupField 
                                            value={form.transfer_branch}
                                            placeholder="เลือกสาขาต้นทาง..."
                                            onClick={() => setIsBranchModalOpen(true)}
                                        />
                                    </FormField>

                                    <FormField label="รหัสพนักงานโอน" required>
                                        <LookupField 
                                            value={form.transfer_staff_code}
                                            placeholder="พนักงานผู้โอนย้าย..."
                                            onClick={() => setIsTransferStaffModalOpen(true)}
                                        />
                                    </FormField>

                                    <FormField label="เลขที่ใบรับโอนย้าย">
                                        <InputField
                                            readOnly
                                            value={form.receive_no}
                                            placeholder="เลขที่ใบรับโอนสร้างอัตโนมัติ..."
                                        />
                                    </FormField>

                                    <FormField label="อ้างถึงเลขที่ใบโอน" required>
                                        <InputField
                                            value={form.ref_transfer_no}
                                            onChange={(e) => setForm({ ...form, ref_transfer_no: e.target.value })}
                                            placeholder="อ้างถึงเลขที่ใบโอน..."
                                        />
                                    </FormField>

                                    <FormField label="วันที่โอนย้าย" required>
                                        <DatePicker 
                                            value={form.transfer_date}
                                            onChange={(val: string | null) => setForm({ ...form, transfer_date: val ?? '' })}
                                        />
                                    </FormField>

                                    <FormField label="พนักงานผู้รับของ" required>
                                        <LookupField 
                                            value={form.receiver_staff}
                                            placeholder="เลือกพนักงานผู้รับของ..."
                                            onClick={() => setIsReceiverStaffModalOpen(true)}
                                        />
                                    </FormField>

                                    <FormField label="หมายเหตุ" className="col-span-3">
                                        <InputField
                                            value={form.remark}
                                            onChange={(e) => setForm({ ...form, remark: e.target.value })}
                                            placeholder="ระบุหมายเหตุการรับโอน..."
                                        />
                                    </FormField>
                                </FormSection>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">รายการสินค้าที่รับโอน</span>
                                    <button 
                                        onClick={handleAddItem}
                                        className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-xs font-bold hover:bg-primary-700 transition-all active:scale-95 shadow-sm"
                                    >
                                        <TbPlus size={16} /> เพิ่มสินค้า
                                    </button>
                                </div>

                                <div className="overflow-x-auto border border-gray-150 rounded-xl">
                                    <table className="w-full text-left border-collapse min-w-[560px] sm:min-w-[700px] text-xs">
                                        <thead>
                                            <tr className="bg-gray-50 text-gray-500 font-bold uppercase tracking-wider border-b border-gray-200">
                                                <th className="px-6 py-4">รหัสสินค้า</th>
                                                <th className="px-6 py-4">ชื่อสินค้า</th>
                                                <th className="px-6 py-4 text-right">จำนวนที่โอนย้าย</th>
                                                <th className="px-6 py-4 text-right">ราคา/หน่วย</th>
                                                <th className="px-6 py-4 text-right">รวมราคา</th>
                                                <th className="px-6 py-4 text-center">จัดการ</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {items.length === 0 ? (
                                                <tr>
                                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400 font-semibold uppercase tracking-widest">
                                                        ยังไม่มีรายการสินค้าที่รับโอน
                                                    </td>
                                                </tr>
                                            ) : (
                                                items.map((item) => (
                                                    <tr key={item.id} className="hover:bg-gray-50/50 transition-colors font-semibold text-gray-700">
                                                        <td className="px-6 py-4">
                                                            <input 
                                                                type="text"
                                                                value={item.code}
                                                                onChange={(e) => handleItemChange(item.id, 'code', e.target.value)}
                                                                placeholder="ป้อนรหัสสินค้า..."
                                                                className="w-full px-3 py-1.5 border border-gray-200 rounded-lg outline-none focus:border-primary-500 text-xs"
                                                            />
                                                        </td>
                                                        <td className="px-6 py-4 text-gray-900">
                                                            {item.name || <span className="text-gray-400 font-normal italic">ระบบจะดึงชื่อสินค้าอัตโนมัติ</span>}
                                                        </td>
                                                        <td className="px-6 py-4 text-right">
                                                            <input 
                                                                type="number"
                                                                value={item.qty}
                                                                onChange={(e) => handleItemChange(item.id, 'qty', parseInt(e.target.value) || 0)}
                                                                className="w-20 px-3 py-1.5 border border-gray-200 rounded-lg outline-none text-right focus:border-primary-500 text-xs"
                                                            />
                                                        </td>
                                                        <td className="px-6 py-4 text-right">
                                                            <input 
                                                                type="number"
                                                                value={item.cost}
                                                                onChange={(e) => handleItemChange(item.id, 'cost', parseFloat(e.target.value) || 0)}
                                                                className="w-24 px-3 py-1.5 border border-gray-200 rounded-lg outline-none text-right focus:border-primary-500 text-xs"
                                                            />
                                                        </td>
                                                        <td className="px-6 py-4 text-right font-black text-gray-900">
                                                            {(item.qty * item.cost).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <button 
                                                                type="button"
                                                                onClick={() => handleRemoveItem(item.id)}
                                                                className="p-2 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-all"
                                                                title="ลบรายการ"
                                                            >
                                                                <TbTrash size={16} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Summary calculation (Matching receive form layout style) */}
                                {items.length > 0 && (
                                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5">
                                        <div className="flex flex-wrap items-center justify-between gap-y-4 gap-x-8 text-left">
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดรวมจำนวน</span>
                                                <span className="text-xl font-black text-slate-800">{totalQty.toLocaleString()} ชิ้น</span>
                                            </div>
                                            <div className="w-px h-10 bg-slate-200 hidden lg:block"></div>
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">รวมทั้งสิ้น</span>
                                                <span className="text-2xl font-black text-primary-600">฿{grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                            </div>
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
                onSelect={() => {}}
                searchQuery="" setSearchQuery={() => {}}
            />

            <BranchSelectionModal 
                isOpen={isBranchModalOpen}
                onClose={() => setIsBranchModalOpen(false)}
                items={[]}
                onSelect={(b: any) => setForm({ ...form, transfer_branch: b.name || b.code })}
            />

            <StaffSelectionModal 
                isOpen={isTransferStaffModalOpen}
                onClose={() => setIsTransferStaffModalOpen(false)}
                items={[]}
                onSelect={(s: any) => setForm({ ...form, transfer_staff_code: s.name || s.code })}
            />

            <StaffSelectionModal 
                isOpen={isReceiverStaffModalOpen}
                onClose={() => setIsReceiverStaffModalOpen(false)}
                items={[]}
                onSelect={(s: any) => setForm({ ...form, receiver_staff: s.name || s.code })}
            />

            <ScrollToTop />
        </div>
    );
};

export default BranchReceivePage;
