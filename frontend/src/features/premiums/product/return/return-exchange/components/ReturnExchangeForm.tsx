/**
 * ส่วนแสดงผล: แบบฟอร์มบันทึกการคืนสินค้า (Return Exchange Form)
 * ทำหน้าที่จัดการข้อมูลรายละเอียดเอกสาร (Header) และรายการคืนสินค้า (Items)
 */
import React from 'react';
import { TbFileText, TbDownload, TbPlus, TbX, TbEdit } from 'react-icons/tb';
import { DashboardMainTable, FormRow } from '@/features/premiums/components';
import { FormSection, FormField, LookupField, InputField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import { SALES_LEVELS, RETURN_REASONS } from '@/regionAPI/pr/pageHooks/product_return_return-exchange/constants';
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
    form, setForm, vatConfigs, activeTab, items,
    onLookupBranch, onLookupStaff, onLookupCustomer, onLookupRefRequisition,
    onAddNewItem, onEditItem, onDeleteItem, onImportExcel
}) => {
    return (
        <div className="w-full h-full">
            {activeTab === 'header' ? (
                <div className="w-full bg-transparent flex flex-col gap-6">
                    <div className="relative z-10 pt-4">
                        <FormSection title="ข้อมูลทั่วไป" cols={3}>
                            <FormField label="สาขาที่คืน" required>
                                <LookupField 
                                    value={form.branch} 
                                    onClick={onLookupBranch}
                                    placeholder="เลือกสาขา..."
                                />
                            </FormField>
                            <FormField label="พนักงานเบิก" required>
                                <LookupField 
                                    value={form.requisitionStaff} 
                                    onClick={onLookupStaff}
                                    placeholder="เลือกพนักงาน..."
                                />
                            </FormField>
                            <FormField label="เลขที่ใบคืน" required>
                                <InputField
                                    value={form.returnNo || ''}
                                    onChange={e => setForm({ ...form, returnNo: e.target.value })}
                                    placeholder="ว่างไว้เพื่อสร้างอัตโนมัติ"
                                />
                            </FormField>
                            <FormField label="รหัสลูกค้า" required>
                                <LookupField 
                                    value={form.customerId} 
                                    onClick={onLookupCustomer}
                                    placeholder="ระบุรหัสลูกค้า..."
                                />
                            </FormField>
                            <FormField label="ชื่อลูกค้า">
                                <InputField value={form.customerName} readOnly placeholder="ชื่อลูกค้าจะปรากฏที่นี่..." />
                            </FormField>
                            <FormField label="วันที่คืน" required>
                                <DatePicker
                                    value={form.returnDate}
                                    onChange={val => setForm({ ...form, returnDate: val })}
                                />
                            </FormField>
                            <FormField label="อ้างถึงใบเบิก">
                                <LookupField 
                                    value={form.refRequisitionNo} 
                                    onClick={onLookupRefRequisition}
                                    placeholder="ระบุเลขที่ใบเบิก..."
                                />
                            </FormField>
                            <FormField label="สาเหตุที่คืน">
                                <select
                                    className="w-full h-[42px] px-4 bg-white border border-gray-200 rounded-xl text-xs font-normal text-gray-800 outline-none focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 transition-all"
                                    value={form.returnReason}
                                    onChange={e => setForm({ ...form, returnReason: e.target.value })}
                                >
                                    <option value="">-- เลือกสาเหตุการคืน --</option>
                                    {RETURN_REASONS.map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </FormField>
                        </FormSection>

                        <FormSection title="ข้อมูลการเงินและภาษี" cols={3}>
                            <FormField label="% ส่วนลด">
                                <InputField
                                    type="number"
                                    value={form.discountPercent}
                                    onChange={e => setForm({ ...form, discountPercent: e.target.value })}
                                />
                            </FormField>
                            <FormField label="อัตราภาษี (%)">
                                <div className="flex flex-col gap-3 w-full">
                                    <InputField
                                        type="number"
                                        value={form.vatRate}
                                        onChange={e => setForm({ ...form, vatRate: Number(e.target.value) })}
                                        placeholder="0.00"
                                        className="text-right"
                                    />
                                    <div className="flex flex-wrap gap-2">
                                        {Array.from(new Set([
                                            ...(vatConfigs && vatConfigs.length > 0 
                                                ? vatConfigs.filter(v => v.is_active).map(v => v.rate) 
                                                : [7]),
                                            0, 3, 5, 10
                                        ])).sort((a, b) => a - b).map(v => (
                                            <button
                                                key={v}
                                                type="button"
                                                onClick={() => setForm({ ...form, vatRate: v })}
                                                className={`flex-1 min-w-[50px] py-2 rounded-xl text-[11px] font-bold transition-all ${form.vatRate === v ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                            >
                                                {v}%
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </FormField>
                            <FormField label="ประเภทการป้อนจำนวนเงิน">
                                <div className="flex gap-2 w-full">
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, vatType: 'include' })}
                                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${form.vatType === 'include' ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                    >
                                        รวม VAT
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setForm({ ...form, vatType: 'exclude' })}
                                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${form.vatType === 'exclude' ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                    >
                                        แยก VAT
                                    </button>
                                </div>
                            </FormField>
                            <div className="md:col-span-3">
                                <FormField label="หมายเหตุ">
                                    <textarea
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none resize-none"
                                        rows={3}
                                        value={form.remark}
                                        onChange={(e) => setForm({ ...form, remark: e.target.value })}
                                        placeholder="ระบุหมายเหตุเพิ่มเติม (ถ้ามี)..."
                                    />
                                </FormField>
                            </div>
                        </FormSection>
                    </div>
                </div>
            ) : (
                <div className="w-full space-y-6">
                    {items.length > 0 && (() => {
                        const totalQty = items.reduce((sum, it) => sum + Number(it.qty || 0), 0);
                        const totalBeforeDiscount = items.reduce((sum, it) => sum + (Number(it.qty || 0) * Number(it.unitPrice || 0)), 0);
                        const totalDiscount = items.reduce((sum, it) => sum + Number(it.discountBaht || it.discount || 0), 0);
                        const netBalance = totalBeforeDiscount - totalDiscount;
                        
                        const vatRate = form.vatRate || 0;
                        let goodsValue = netBalance;
                        let vatAmount = 0;
                        let totalPriceWithTax = netBalance;
                        
                        if (form.vatType === 'include') {
                            goodsValue = netBalance * 100 / (100 + vatRate);
                            vatAmount = netBalance - goodsValue;
                            totalPriceWithTax = netBalance;
                        } else if (form.vatType === 'exclude') {
                            vatAmount = netBalance * vatRate / 100;
                            totalPriceWithTax = netBalance + vatAmount;
                            goodsValue = netBalance;
                        }

                        return (
                            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5">
                                <div className="flex flex-wrap items-center justify-between gap-y-4 gap-x-8">
                                    <div className="flex flex-col">
                                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดรวมจำนวน</span>
                                        <span className="text-xl font-black text-slate-800">{totalQty.toLocaleString()} ชิ้น</span>
                                    </div>
                                    <div className="w-px h-10 bg-slate-200 hidden lg:block"></div>
                                    <div className="flex flex-col">
                                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดรวมก่อนลด</span>
                                        <span className="text-lg font-bold text-slate-700">฿{totalBeforeDiscount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ส่วนลดรวม</span>
                                        <span className="text-lg font-bold text-rose-500">-฿{totalDiscount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดคงเหลือ</span>
                                        <span className="text-lg font-bold text-slate-700">฿{netBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">มูลค่าสินค้า</span>
                                        <span className="text-lg font-bold text-slate-700">฿{goodsValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">VAT ({vatRate}%)</span>
                                        <span className="text-lg font-bold text-slate-700">฿{vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                    </div>
                                    <div className="w-px h-10 bg-slate-200 hidden xl:block"></div>
                                    <div className="flex flex-col">
                                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ราคารวมภาษี</span>
                                        <span className="text-2xl font-black text-primary-600">฿{totalPriceWithTax.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })()}
                    <DashboardMainTable
                        title="รายการสินค้าที่รับคืน"
                        subtitle="RETURN ITEMS MANAGEMENT"
                        icon={TbFileText}
                        data={items}
                        emptyMessage="ยังไม่มีรายการสินค้าที่รับคืน กรุณานำเข้าข้อมูลหรือเพิ่มด้วยตนเอง"
                        isWhiteHeader={true}
                        columns={[
                            {
                                header: 'ลำดับ',
                                render: (_item: any, index: number) => (
                                    <span className="text-slate-400">{index + 1}</span>
                                ),
                                width: '50px',
                                align: 'center'
                            },
                            {
                                header: 'รหัสสินค้า',
                                key: 'productCode',
                                className: 'text-primary-600 font-bold group-hover:underline',
                                width: '120px'
                            },
                            {
                                header: 'ชื่อรายการสินค้า',
                                key: 'productName',
                                width: 'minmax(200px, 1fr)'
                            },
                            {
                                header: 'จำนวนคืน',
                                render: (item: any) => <span className="font-black text-slate-900 text-right">{Number(item.qty || 0).toLocaleString()}</span>,
                                align: 'right',
                                width: '90px'
                            },
                            {
                                header: 'ราคาต่อหน่วย',
                                render: (item: any) => <span className="text-slate-500 text-right">฿{Number(item.unitPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                                align: 'right',
                                width: '110px'
                            },
                            {
                                header: 'ส่วนลด (บาท)',
                                render: (item: any) => <span className="text-right">{Number(item.discountBaht || item.discount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                                align: 'right',
                                width: '100px'
                            },
                            {
                                header: 'ยอดสุทธิ',
                                render: (item: any) => {
                                    const qty = Number(item.qty || 0);
                                    const unit = Number(item.unitPrice || 0);
                                    const discount = Number(item.discountBaht || item.discount || 0);
                                    const amount = qty * unit;
                                    const net = amount - discount;
                                    return <span className="font-black text-primary-600 text-right">฿{net.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>;
                                },
                                align: 'right',
                                width: '110px'
                            },
                            {
                                header: 'จำนวนเงิน',
                                render: (item: any) => <span className="text-right">฿{Number((item.qty || 0) * (item.unitPrice || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                                align: 'right',
                                width: '110px'
                            },
                            {
                                header: 'จัดการ',
                                render: (item: any) => (
                                    <div className="flex items-center justify-center gap-2">
                                        <button
                                            type="button"
                                            onClick={(e) => { e.stopPropagation(); onEditItem(item); }}
                                            className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-primary-600 hover:border-primary-200 rounded-xl transition-all shadow-sm active:scale-90"
                                            aria-label="แก้ไขรายการ"
                                        >
                                            <TbEdit size={16} aria-hidden />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }}
                                            className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 rounded-xl transition-all shadow-sm active:scale-90"
                                            aria-label="ลบรายการ"
                                        >
                                            <TbX size={16} aria-hidden />
                                        </button>
                                    </div>
                                ),
                                align: 'center',
                                width: '90px'
                            }
                        ]}
                        headerActions={
                            <div className="flex items-center gap-3">
                                <label className="flex items-center gap-2 px-6 py-2.5 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-gray-950 transition-all cursor-pointer active:scale-95 group">
                                    <TbDownload size={18} className="group-hover:bounce" />
                                    <span>Import Excel</span>
                                    <input type="file" className="hidden" accept=".xlsx, .xls" onChange={onImportExcel} />
                                </label>
                                <button
                                    type="button"
                                    onClick={onAddNewItem}
                                    className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                                >
                                    <TbPlus size={16} /> เพิ่มด้วยตนเอง
                                </button>
                            </div>
                        }
                        onRowClick={(item: any) => onEditItem(item)}
                        footer={null}
                    />
                </div>
            )}
        </div>
    );
};

export default ReturnExchangeForm;
