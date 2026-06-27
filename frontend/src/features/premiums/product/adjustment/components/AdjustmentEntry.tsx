import React, { useState, useEffect } from 'react';
import {
    TbAdjustments, TbPackage, TbPlus, TbTrash, TbInfoCircle, TbArrowUp, TbArrowDown, TbSearch, TbX, TbPrinter, TbFolder
} from 'react-icons/tb';
import { 
    StickyFormHeader, ScrollToTop, SectionTitle, BodyText, DashboardMainTable, StepFormLayout 
} from '@/features/premiums/components';
import { FormSection, FormField, LookupField, InputField } from '@/components';
import { BranchLookupModal, EmployeeLookupModal } from './LookupModals';
import { ProductLookupModal } from './ProductLookupModal';
import DatePicker from '@/components/forms/DatePicker';

interface AdjustmentEntryProps {
    onBack: () => void;
    onSave: () => void;
    items: any[];
}

export const AdjustmentEntry: React.FC<AdjustmentEntryProps> = ({
    onBack,
    onSave,
    items: initialItems
}) => {
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);

    // Form states
    const [branch, setBranch] = useState('');
    const [employee, setEmployee] = useState('');
    const [date, setDate] = useState('');
    const [refNo, setRefNo] = useState('');
    const [reason, setReason] = useState('');

    // Modals control
    const [showBranchModal, setShowBranchModal] = useState(false);
    const [showEmployeeModal, setShowEmployeeModal] = useState(false);
    const [showDatePickerModal, setShowDatePickerModal] = useState(false);

    // Items list state
    const [localItems, setLocalItems] = useState<any[]>([]);

    // Product clicked show outside table state
    const [selectedPartNo, setSelectedPartNo] = useState('');
    const [selectedProductName, setSelectedProductName] = useState('');

    const handleAddItem = () => {
        setIsProductModalOpen(true);
    };

    const handleProductSelect = (product: any) => {
        const newItem = {
            id: Date.now(),
            code: product.code || 'GF-NEW',
            name: product.name || 'สินค้าใหม่',
            qty: 1,
            unit: product.unit || 'ชิ้น',
            cost: product.cost || 100,
            total: product.cost || 100
        };
        setLocalItems([...localItems, newItem]);
        setIsProductModalOpen(false);
    };

    const handleDeleteItem = (id: number) => {
        setLocalItems(localItems.filter(item => item.id !== id));
        if (selectedPartNo === localItems.find(item => item.id === id)?.code) {
            setSelectedPartNo('');
            setSelectedProductName('');
        }
    };

    // Calculate sum of total adjusted values
    const netTotal = localItems.reduce((sum, item) => sum + (item.qty * item.cost), 0);

    const steps = [
        {
            id: 'info',
            title: 'เลขที่ใบปรับปรุง',
            subtitle: 'ข้อมูลใบปรับปรุง',
            isActive: activeTab === 'info',
            onClick: () => setActiveTab('info'),
        },
        {
            id: 'items',
            title: 'รายการสินค้า',
            subtitle: `${localItems.length} รายการ`,
            isActive: activeTab === 'items',
            onClick: () => setActiveTab('items'),
        }
    ];

    const tools = (
        <div className="space-y-4">
            <button
                type="button"
                onClick={() => window.alert(`พิมพ์ใบปรับปรุงเลขที่: ${refNo || 'ยังไม่มีเลขที่ใบปรับปรุง'}`)}
                className="w-full text-left p-3.5 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group bg-white shadow-sm"
            >
                <div className="flex items-center gap-6">
                    <div className="w-9 h-9 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPrinter size={20} />
                    </div>
                    <div className="text-left">
                        <span className="text-[13px] font-bold text-zinc-700 group-hover:text-primary-700 block">พิมพ์ใบปรับปรุง</span>
                        <span className="text-[11px] text-zinc-500 block">เลขที่: {refNo || '-'}</span>
                    </div>
                </div>
            </button>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <ProductLookupModal
                isOpen={isProductModalOpen}
                onClose={() => setIsProductModalOpen(false)}
                onSelect={handleProductSelect}
            />
            {showBranchModal && (
                <BranchLookupModal
                    onClose={() => setShowBranchModal(false)}
                    onSelect={(val) => { setBranch(val); setShowBranchModal(false); }}
                />
            )}
            {showEmployeeModal && (
                <EmployeeLookupModal
                    onClose={() => setShowEmployeeModal(false)}
                    onSelect={(val) => { setEmployee(val); setShowEmployeeModal(false); }}
                />
            )}

            {/* DatePicker Lookup Dialog */}
            {showDatePickerModal && (
                <div className="fixed inset-0 bg-black/50 z-[99999] flex items-center justify-center p-4">
                    <div className="bg-white p-6 rounded-2xl shadow-xl max-w-sm w-full">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold text-slate-800">เลือกวันที่ปรับปรุง</h3>
                            <button
                                type="button"
                                onClick={() => setShowDatePickerModal(false)}
                                className="text-slate-400 hover:text-slate-600"
                                aria-label="ปิด"
                            >
                                <TbX size={18} />
                            </button>
                        </div>
                        <DatePicker 
                            value={date} 
                            onChange={(val) => {
                                setDate(val);
                                setShowDatePickerModal(false);
                            }} 
                        />
                    </div>
                </div>
            )}

            <StepFormLayout
                header={
                    <StickyFormHeader
                        title="บันทึกการปรับปรุงสินค้า (Adjustment)"
                        icon={TbAdjustments}
                        onBack={onBack}
                        onSave={onSave}
                        onInquiry={() => {}}
                        recorderName="SP137 (แอดมิน)"
                        recordDate={new Date().toLocaleDateString('th-TH')}
                        docNo={refNo}
                        docLabel="เลขที่ใบปรับปรุง"
                        topOffset="top-[64px]"
                    />
                }
                steps={steps}
                tools={tools}
            >
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                    <main className="flex-1 p-6 md:p-10 overflow-auto">
                        {activeTab === 'info' ? (
                            <div className="w-full space-y-8 text-left">
                                {/* Warning Banner */}
                                <div className="flex items-center gap-2 text-rose-600 font-semibold text-xs py-1">
                                    <TbInfoCircle className="shrink-0" size={16} />
                                    <span>คำเตือนระบบ: ให้ทำรายการเพิ่มยอดหรือลดยอดเท่านั้น ไม่อนุญาตให้ลบหรือแก้ไขรายการหลังบันทึก</span>
                                </div>

                                <div className="relative z-10 pt-4">
                                    <FormSection title="รายละเอียดใบปรับปรุง" cols={3}>
                                        <FormField label="รหัสสาขา" required>
                                            <LookupField
                                                value={branch}
                                                placeholder="เลือกสาขา..."
                                                onClick={() => setShowBranchModal(true)}
                                            />
                                        </FormField>

                                        <FormField label="รหัสพนักงาน" required>
                                            <LookupField
                                                value={employee}
                                                placeholder="เลือกพนักงาน..."
                                                onClick={() => setShowEmployeeModal(true)}
                                            />
                                        </FormField>

                                        <FormField label="วันที่ปรับปรุง" required>
                                            <LookupField
                                                value={date}
                                                placeholder="เลือกวันที่ปรับปรุง..."
                                                onClick={() => setShowDatePickerModal(true)}
                                            />
                                        </FormField>

                                        <FormField label="เลขที่ปรับปรุง">
                                            <InputField
                                                readOnly
                                                value={refNo}
                                                placeholder="เลขที่ใบปรับปรุง..."
                                            />
                                        </FormField>

                                        <div className="md:col-span-3">
                                            <FormField label="สาเหตุการปรับ">
                                                <textarea
                                                    value={reason}
                                                    onChange={(e) => setReason(e.target.value)}
                                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none resize-none"
                                                    rows={4}
                                                    placeholder="กรอกรายละเอียดสาเหตุการปรับปรุงยอดสต๊อก..."
                                                />
                                            </FormField>
                                        </div>
                                    </FormSection>
                                </div>
                            </div>
                        ) : (
                            <div className="w-full space-y-8 text-left">
                                {/* Partno & Product Name Display */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField label="ชื่อสินค้า">
                                        <InputField 
                                            readOnly 
                                            value={selectedProductName} 
                                            placeholder="ชื่อสินค้า..." 
                                        />
                                    </FormField>
                                    <FormField label="ไปที่ Partno">
                                        <InputField 
                                            value={selectedPartNo} 
                                            onChange={(e) => setSelectedPartNo(e.target.value)}
                                            placeholder="กรอกรหัสสินค้า..." 
                                        />
                                    </FormField>
                                </div>

                                <DashboardMainTable
                                    title="รายการสินค้าที่ปรับยอด"
                                    subtitle="ADJUSTMENT ITEMS LIST"
                                    icon={TbPackage}
                                    isWhiteHeader={true}
                                    data={localItems}
                                    headerActions={
                                        <div className="flex gap-3">
                                            <div 
                                                onClick={handleAddItem}
                                                className="flex h-[42px] rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm cursor-pointer hover:border-primary-500 transition-all select-none"
                                            >
                                                <span className="px-4 py-2.5 text-xs font-bold text-gray-500 flex items-center">
                                                    Next Item
                                                </span>
                                                <div className="w-12 flex items-center justify-center shrink-0 bg-primary-500 text-white hover:bg-primary-600 active:bg-primary-700 transition-colors">
                                                    <TbFolder size={20} />
                                                </div>
                                            </div>
                                        </div>
                                    }
                                    columns={[
                                        {
                                            header: 'รหัสสินค้า',
                                            render: (item: any) => (
                                                <button
                                                    onClick={() => {
                                                        setSelectedPartNo(item.code);
                                                        setSelectedProductName(item.name);
                                                    }}
                                                    className="text-primary-600 font-bold hover:underline focus:outline-none text-left"
                                                >
                                                    {item.code}
                                                </button>
                                            ),
                                            width: '150px'
                                        },
                                        {
                                            header: 'จำนวนปรับ[+ .- ]',
                                            render: (item: any) => (
                                                <div className="flex items-center gap-2 justify-center">
                                                    <input
                                                        type="number"
                                                        value={item.qty}
                                                        aria-label={`จำนวนปรับ ${item.code}`}
                                                        onChange={(e) => {
                                                            const newQty = Number(e.target.value);
                                                            setLocalItems(localItems.map(it => it.id === item.id ? { ...it, qty: newQty, total: newQty * it.cost } : it));
                                                        }}
                                                        className="w-24 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-center font-bold text-sm outline-none focus:bg-white focus:ring-2 focus:ring-primary-500/10 transition-all"
                                                    />
                                                    <span className="text-xs text-slate-400">{item.unit}</span>
                                                </div>
                                            ),
                                            align: 'center',
                                            width: '180px'
                                        },
                                        {
                                            header: 'ต้นทุน/หน่วย',
                                            render: (item: any) => <span className="text-slate-500 font-bold">฿{item.cost.toLocaleString()}</span>,
                                            align: 'right',
                                            width: '140px',
                                        },
                                        {
                                            header: 'รวมมูลค่าที่ปรับ',
                                            render: (item: any) => <span className="font-black text-slate-900">฿{(item.qty * item.cost).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                                            align: 'right',
                                            width: '150px',
                                        },
                                        {
                                            header: 'จัดการ',
                                            render: (item: any) => (
                                                <button 
                                                    onClick={() => handleDeleteItem(item.id)}
                                                    className="p-2 bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all border border-slate-100"
                                                    title="Delete Item"
                                                >
                                                    <TbTrash size={16} /> Delete Item
                                                </button>
                                            ),
                                            align: 'center',
                                            width: '150px',
                                        }
                                    ]}
                                    footer={
                                        localItems.length > 0 ? (
                                            <div className="bg-slate-50/50 border-t border-slate-100 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5 flex justify-end gap-10">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">รวมสุทธิ</span>
                                                    <span className="text-xl font-black text-primary-600">฿{netTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                                </div>
                                            </div>
                                        ) : null
                                    }
                                />
                            </div>
                        )}
                    </main>
                </div>
            </StepFormLayout>
            <ScrollToTop />
        </div>
    );
};

export default AdjustmentEntry;
