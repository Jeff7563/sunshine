/**
 * ส่วนแสดงผล: แบบฟอร์มบันทึกการคืนสินค้า (Return Exchange Form)
 * ทำหน้าที่จัดการข้อมูลรายละเอียดเอกสาร (Header) และรายการคืนสินค้า (Items)
 */
import React from 'react';
import {
    TbArrowBackUp, TbFileText, TbFolder, TbDownload, TbPlus, TbX, TbEdit, TbSearch
} from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText, DashboardMainTable, FormRow, InputNew } from '@/features/premiums/components';
import { StepFormLayout } from '@/components/layout';
import { StickyFormHeader } from '@/features/premiums/components';
import InputField from '@/components/forms/InputField';
import { SALES_LEVELS, RETURN_REASONS } from './constants';
import type { VatConfigRecord } from '@/regionAPI/vat';

interface ReturnExchangeFormProps {
    form: any;
    setForm: (form: any) => void;
    vatConfigs?: VatConfigRecord[];
    activeTab: 'header' | 'items';
    setActiveTab: (tab: 'header' | 'items') => void;
    items: any[];
    onSave: () => void;
    onBack: () => void;
    onNew: () => void;
    onInquiry: () => void;
    onLookupBranch: () => void;
    onLookupStaff: () => void;
    onLookupCustomer: () => void;
    onLookupRefRequisition: () => void;
    onAddNewItem: () => void;
    onEditItem: (item: any) => void;
    onDeleteItem: (id: number) => void;
    onImportExcel: (e: React.ChangeEvent<HTMLInputElement>) => void;
    editingId: number | null;
    records: any[];
}

const ReturnExchangeForm: React.FC<ReturnExchangeFormProps> = ({
    form, setForm, vatConfigs, activeTab, setActiveTab, items, onSave, onBack, onNew, onInquiry,
    onLookupBranch, onLookupStaff, onLookupCustomer, onLookupRefRequisition,
    onAddNewItem, onEditItem, onDeleteItem, onImportExcel, editingId, records
}) => {
    const stepItems = [
        { id: 'header', title: 'ข้อมูลเอกสารรับคืนสินค้า', subtitle: 'บันทึกรายละเอียดเอกสาร', isActive: activeTab === 'header', onClick: () => { setActiveTab('header'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
        { id: 'items', title: 'รายการคืนสินค้า', subtitle: `${items.length} รายการ`, isActive: activeTab === 'items', onClick: () => { setActiveTab('items'); window.scrollTo({ top: 0, behavior: 'smooth' }); } }
    ];

    const tools = (
        <>
            <input type="file" id="return-excel-import" className="hidden" accept=".xlsx, .xls" onChange={onImportExcel} />
            <button
                type="button"
                onClick={() => document.getElementById('return-excel-import')?.click()}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-primary-text transition-colors">
                        <TbDownload size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">นำเข้าจาก Excel</BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500">อัปโหลดไฟล์ (.xlsx)</BodyText>
                    </div>
                </div>
            </button>
        </>
    );

    return (
        <StepFormLayout
            header={
                <StickyFormHeader
                    title="บันทึกรับคืนสินค้า"
                    icon={TbArrowBackUp}
                    onBack={onBack}
                    onSave={onSave}
                    onNew={onNew}
                    onInquiry={onInquiry}
                    recorderName={editingId ? (records.find(r => r.id === editingId)?.recordedBy || 'SP137') : 'SP137'}
                    recordDate={editingId ? (records.find(r => r.id === editingId)?.recordedAt || '') : new Date().toLocaleString('th-TH')}
                    docNo={form.returnNo || 'Auto Generated'}
                    docLabel="เลขที่ใบรับคืน"
                    leftActions={null}
                />
            }
            steps={stepItems}
            tools={tools}
        >
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-start">
                    <div className="flex items-center gap-2 text-zinc-800">
                        {activeTab === 'header' ? (
                            <><TbArrowBackUp className="text-primary-500 w-6 h-6" /> <PageTitle>ข้อมูลเอกสารรับคืนสินค้า</PageTitle></>
                        ) : (
                            <><TbPlus className="text-primary-500 w-6 h-6" /> <PageTitle>รายการคืนสินค้า</PageTitle></>
                        )}
                    </div>
                </div>
                <div className="p-6">
                {activeTab === 'header' ? (
                    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        <div className="lg:col-span-8">
                            <div className="p-0 relative">

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                                    <FormRow label="สาขาที่คืน" btnIcon={TbFolder} onBtnClick={onLookupBranch} required>
                                        <InputField hideLabel readOnly value={form.branch} className="rounded-l-xl" />
                                    </FormRow>
                                    
                                    <FormRow label="พนักงานเบิก" btnIcon={TbFolder} onBtnClick={onLookupStaff} required>
                                        <InputField hideLabel readOnly value={form.requisitionStaff} className="rounded-l-xl" />
                                    </FormRow>

                                    <FormRow label="รหัสลูกค้า" btnIcon={TbSearch} onBtnClick={onLookupCustomer} required>
                                        <InputField hideLabel readOnly value={form.customerId} placeholder="ระบุรหัสลูกค้า..." className="rounded-l-xl" />
                                    </FormRow>

                                    <FormRow label="ชื่อลูกค้า">
                                        <InputField hideLabel value={form.customerName} readOnly placeholder="ชื่อลูกค้าจะปรากฏที่นี่..." />
                                    </FormRow>

                                    <FormRow label="วันที่คืน" required>
                                        <InputField
                                            hideLabel
                                            type="date"
                                            value={form.returnDate}
                                            onChange={e => setForm({ ...form, returnDate: e.target.value })}
                                        />
                                    </FormRow>

                                    <FormRow label="เลขที่ใบคืน">
                                        <InputField
                                            hideLabel
                                            value={form.returnNo}
                                            onChange={e => setForm({ ...form, returnNo: e.target.value })}
                                            placeholder="ว่างไว้เพื่อสร้างอัตโนมัติ"
                                        />
                                    </FormRow>

                                    <FormRow label="อ้างถึงใบเบิก" btnIcon={TbFolder} onBtnClick={onLookupRefRequisition}>
                                        <InputField hideLabel readOnly value={form.refRequisitionNo} placeholder="ระบุเลขที่ใบเบิก..." className="rounded-l-xl" />
                                    </FormRow>

                                    <FormRow label="% ส่วนลด">
                                        <InputField
                                            hideLabel
                                            type="number"
                                            value={form.discountPercent}
                                            onChange={e => setForm({ ...form, discountPercent: Number(e.target.value) })}
                                        />
                                    </FormRow>

                                    <FormRow label="ระดับการขาย">
                                        <select
                                            className="w-full h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
                                            value={form.salesLevel}
                                            onChange={e => setForm({ ...form, salesLevel: e.target.value })}
                                        >
                                            {SALES_LEVELS.map(opt => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                    </FormRow>

                                    <FormRow label="อัตราภาษี (%)">
                                        <div className="flex flex-col gap-2 w-full">
                                            <div className="flex items-center gap-2">
                                                <InputNew
                                                    type="number"
                                                    value={form.vatRate}
                                                    onChange={e => setForm({ ...form, vatRate: Number(e.target.value) })}
                                                    placeholder="0"
                                                    className="w-full h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all text-right"
                                                />
                                                <span className="text-sm text-slate-500 font-medium">%</span>
                                            </div>
                                            
                                            <div className="flex flex-wrap gap-1">
                                                {(vatConfigs || [])
                                                    .filter(v => v.is_active)
                                                    .map(v => v.rate)
                                                    .concat([0, 3, 5, 7, 10])
                                                    .filter((v, i, arr) => arr.indexOf(v) === i)
                                                    .sort((a, b) => a - b)
                                                    .map(v => (
                                                        <button
                                                            key={v}
                                                            type="button"
                                                            onClick={() => setForm({ ...form, vatRate: v })}
                                                            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all ${form.vatRate === v ? 'bg-primary-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                                        >
                                                            {v}%
                                                        </button>
                                                    ))}
                                            </div>
                                        </div>
                                    </FormRow>

                                    <FormRow label="สาเหตุที่คืน" className="md:col-span-2">
                                        <select
                                            className="w-full h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
                                            value={form.returnReason}
                                            onChange={e => setForm({ ...form, returnReason: e.target.value })}
                                        >
                                            <option value="">-- เลือกสาเหตุการคืน --</option>
                                            {RETURN_REASONS.map(opt => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                    </FormRow>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-4 flex flex-col space-y-8 relative overflow-hidden text-left">
                            <div className="space-y-3 relative z-10">
                                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">ป้อนจำนวนเงินแบบ</BodyText>
                                <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, vatType: 'include' })}
                                        className={`py-3 rounded-xl text-[11px] font-bold transition-all ${form.vatType === 'include' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                                    >
                                        รวม VAT
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, vatType: 'exclude' })}
                                        className={`py-3 rounded-xl text-[11px] font-bold transition-all ${form.vatType === 'exclude' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                                    >
                                        แยก VAT
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-3 relative z-10">
                                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">
                                    หมายเหตุเพิ่มเติม
                                </label>
                                <textarea
                                    value={form.remark}
                                    onChange={(e) => setForm({ ...form, remark: e.target.value })}
                                    className="w-full h-32 px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-normal text-slate-600 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-400 transition-all resize-none"
                                    placeholder="ระบุข้อความ..."
                                />
                            </div>

                        </div>
                    </div>
                ) : (
                    <div className="w-full space-y-8">
                        <DashboardMainTable
                            title="รายการสินค้าที่รับคืน"
                            subtitle="RETURN ITEMS MANAGEMENT"
                            icon={TbFileText}
                            data={items}
                            emptyMessage="ยังไม่มีรายการสินค้าที่รับคืน กรุณาเพิ่มรายการด้วยตนเอง"
                            columns={[
                                {
                                    header: 'ลำดับ',
                                    render: (_item: any, index: number) => (
                                        <span className="text-slate-400">{index + 1}</span>
                                    ),
                                    width: '80px',
                                    align: 'center'
                                },
                                {
                                    header: 'รหัสสินค้า',
                                    key: 'productCode',
                                    className: 'text-primary-600 font-bold',
                                    width: '180px'
                                },
                                {
                                    header: 'ชื่อรายการสินค้า',
                                    key: 'productName'
                                },
                                {
                                    header: 'จำนวน',
                                    render: (item: any) => <span className="font-black text-slate-900">{Number(item.qty || 0).toLocaleString()}</span>,
                                    align: 'right',
                                    width: '120px'
                                },
                                {
                                    header: 'ราคาต่อหน่วย',
                                    render: (item: any) => <span className="text-slate-500">฿{Number(item.unitPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                                    align: 'right',
                                    width: '180px'
                                },
                                {
                                    header: 'รวมเงิน',
                                    render: (item: any) => <span className="font-black text-primary-600">฿{Number(item.totalPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                                    align: 'right',
                                    width: '180px'
                                },
                                {
                                    header: 'จัดการ',
                                    render: (item: any) => (
                                        <div className="flex items-center justify-center gap-2">
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); onEditItem(item); }}
                                                className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-primary-600 rounded-xl transition-all shadow-sm"
                                            >
                                                <TbEdit size={18} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }}
                                                className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 rounded-xl transition-all shadow-sm"
                                            >
                                                <TbX size={18} />
                                            </button>
                                        </div>
                                    ),
                                    align: 'center',
                                    width: '120px'
                                }
                            ]}
                            headerActions={
                                <button
                                    type="button"
                                    onClick={onAddNewItem}
                                    className="flex items-center gap-2 px-6 py-2.5 bg-primary-500 text-primary-text rounded-xl text-sm font-bold hover:bg-black transition-all shadow-sm active:scale-95"
                                >
                                    <TbPlus size={16} /> เพิ่มรายการสินค้า
                                </button>
                            }
                            footer={
                                items.length > 0 ? (
                                    <div className="bg-slate-50/50 border-t border-slate-100 px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-end gap-4 md:gap-10">
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">ยอดรวมจำนวน</span>
                                            <span className="text-lg font-black text-slate-800">{items.reduce((sum, it) => sum + Number(it.qty || 0), 0).toLocaleString()}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">มูลค่ารวมคืน</span>
                                            <span className="text-xl font-black text-primary-600">฿{items.reduce((sum, it) => sum + Number(it.totalPrice || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    </div>
                                ) : null
                            }
                        />
                    </div>
                )}
                </div>
            </div>
        </StepFormLayout>
    );
};

export default ReturnExchangeForm;
