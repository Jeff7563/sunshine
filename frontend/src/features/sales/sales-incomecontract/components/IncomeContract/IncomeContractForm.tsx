import React from 'react';
import { createPortal } from 'react-dom';
import { TbFolder, TbReceipt, TbPrinter, TbSearch, TbX, TbCalendarMonth, TbCalendar, TbFileText, TbCar, TbChevronLeft, TbChevronRight } from 'react-icons/tb';
import { StickyFormHeader } from '@/components/layout';
import { Button, DatePicker } from '@/components/forms';
import { DashboardMainTable } from '../../../../stock/components';
import { StatusBadge } from '@/components/data-display';
import { FormSection, FormField as Field, InputField, LookupField, LookupModal } from '@/components';
import ActionSpeedDial from '@/components/navigation/ActionSpeedDial';
import { MonthYearPicker, THAI_MONTHS, MOCK_BRANCHES } from './IncomeLookupModals';
import { MOCK_CONTRACTS } from './IncomeContractConstants';

export const IncomeContractForm = ({
    form, setForm, 
    branchPickerOpen, setBranchPickerOpen, 
    contractPickerOpen, setContractPickerOpen, 
    inquiryOpen, setInquiryOpen, 
    inquirySearchField, setInquirySearchField, 
    inquirySearchTerm, setInquirySearchTerm, 
    printModalOpen, setPrintModalOpen,
    filteredInquiryData, 
    handleSelectContract, handleSave, handleReset, handleInquiry, handleChange
}: any) => {

    const totalRevenue = Object.entries(form)
        .filter(([k]) => k.startsWith('revenue'))
        .reduce((sum, [_, v]) => sum + (parseFloat(v as string) || 0), 0);

    const totalCost = Object.entries(form)
        .filter(([k]) => k.startsWith('cost'))
        .reduce((sum, [_, v]) => sum + (parseFloat(v as string) || 0), 0);

    const formatCurrency = (val: number) => val.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    return (
        <div className="min-h-screen bg-white pb-20 print:bg-white print:pb-0">
            <div className="w-full p-6 space-y-8 print:p-0 print:space-y-0">
                <div className="print:hidden">
                    <StickyFormHeader
                        title="บันทึกสรุปรายได้ประจำเดือนรายสัญญา"
                        icon={TbReceipt}
                        onBack={() => window.history.back()}
                        onSave={handleSave}
                        onNew={handleReset}
                        onInquiry={handleInquiry}
                        recorderName={'-'}
                        recordDate={form.month && form.year ? `${form.month}/${form.year}` : undefined}
                        docNo={form.contractNo || '--'}
                        docLabel="Contract No."
                        saveLabel="บันทึก"
                    />
                </div>

                <div className="space-y-8 print:hidden">
                    <div className="grid gap-6">

                        <FormSection title="ข้อมูลการค้นหา" cols={4}>
                            <Field label="รหัสสาขา" required>
                                <LookupField
                                    value={form.branch}
                                    placeholder="รหัสสาขา"
                                    onClick={() => setBranchPickerOpen(true)}
                                />
                            </Field>
                            <Field label="ประจำเดือน / ปี" required>
                                <MonthYearPicker
                                    month={form.month}
                                    year={form.year}
                                    onChangeMonth={(m) => handleChange('month', m)}
                                    onChangeYear={(y) => handleChange('year', y)}
                                />
                            </Field>
                            <Field label="เลขที่สัญญา" required>
                                <LookupField
                                    value={form.contractNo}
                                    placeholder="เลขที่สัญญา"
                                    onClick={() => setContractPickerOpen(true)}
                                />
                            </Field>
                            <Field label="เลขตัวถัง">
                                <InputField
                                    value={form.chassisNo}
                                    onChange={(e: any) => handleChange('chassisNo', e.target.value)}
                                    placeholder="เลขตัวถัง"
                                />
                            </Field>
                        </FormSection>

                        <FormSection title="ข้อมูลต้นทุน" cols={4}>
                            <Field label="ต้นทุนซื้อรถ"><InputField hideLabel type="text" inputMode="decimal" value={form.purchaseCost} onChange={(e: any) => handleChange('purchaseCost', e.target.value)} /></Field>
                            <Field label="ต้นทุนค่าดำเนินการในการซื้อรถ"><InputField hideLabel type="text" inputMode="decimal" value={form.operationCostCar} onChange={(e: any) => handleChange('operationCostCar', e.target.value)} /></Field>
                            <Field label="ดอกเบี้ยจอดรถ"><InputField hideLabel type="text" inputMode="decimal" value={form.financingCost} onChange={(e: any) => handleChange('financingCost', e.target.value)} /></Field>
                            <Field label="ค่าคอมพนักงานขาย"><InputField hideLabel type="text" inputMode="decimal" value={form.salesCommission} onChange={(e: any) => handleChange('salesCommission', e.target.value)} /></Field>
                            <Field label="ต้นทุนของแถม"><InputField hideLabel type="text" inputMode="decimal" value={form.giftCost} onChange={(e: any) => handleChange('giftCost', e.target.value)} /></Field>
                            <Field label="ต้นทุนการติดตามหนี้"><InputField hideLabel type="text" inputMode="decimal" value={form.debtCollectionCost} onChange={(e: any) => handleChange('debtCollectionCost', e.target.value)} /></Field>
                            <Field label="ต้นทุนการจดทะเบียน"><InputField hideLabel type="text" inputMode="decimal" value={form.registrationCost} onChange={(e: any) => handleChange('registrationCost', e.target.value)} /></Field>
                            <Field label="ต้นทุนค่าดำเนินการอื่นๆ"><InputField hideLabel type="text" inputMode="decimal" value={form.otherOperationCost} onChange={(e: any) => handleChange('otherOperationCost', e.target.value)} /></Field>
                            <Field label="ต้นทุนค่าซ่อม"><InputField hideLabel type="text" inputMode="decimal" value={form.repairCost} onChange={(e: any) => handleChange('repairCost', e.target.value)} /></Field>
                            <Field label="ค่าคอมบุคคลภายนอก"><InputField hideLabel type="text" inputMode="decimal" value={form.externalCommission} onChange={(e: any) => handleChange('externalCommission', e.target.value)} /></Field>
                            <Field label="ค่าใช้จ่ายอื่นๆ"><InputField hideLabel type="text" inputMode="decimal" value={form.otherCost} onChange={(e: any) => handleChange('otherCost', e.target.value)} /></Field>
                            <div className="md:col-span-1 group rounded-xl bg-white hover:bg-orange-500 border border-gray-200 hover:border-orange-500 p-3 flex flex-col justify-center items-end shadow-sm transition-all duration-300 cursor-default">
                                <span className="text-xs font-bold text-orange-600 group-hover:text-white transition-colors duration-300 mb-1">รวม (ต้นทุน)</span>
                                <span className="text-lg font-bold tabular-nums text-orange-600 group-hover:text-white transition-colors duration-300">฿{formatCurrency(totalCost)}</span>
                            </div>
                        </FormSection>

                        <FormSection title="ข้อมูลรายได้" cols={4}>
                            <Field label="รายได้จากการขายรถ"><InputField hideLabel type="text" inputMode="decimal" value={form.revenueSale} onChange={(e: any) => handleChange('revenueSale', e.target.value)} /></Field>
                            <Field label="รายได้จากดอกเบี้ยค่างวด"><InputField hideLabel type="text" inputMode="decimal" value={form.revenueInterest} onChange={(e: any) => handleChange('revenueInterest', e.target.value)} /></Field>
                            <Field label="รายได้จากเบี้ยปรับ"><InputField hideLabel type="text" inputMode="decimal" value={form.revenuePenalty} onChange={(e: any) => handleChange('revenuePenalty', e.target.value)} /></Field>
                            <Field label="รายได้ค่าติดตามหนี้"><InputField hideLabel type="text" inputMode="decimal" value={form.revenueCollection} onChange={(e: any) => handleChange('revenueCollection', e.target.value)} /></Field>
                            <Field label="รายได้ค่าทะเบียน"><InputField hideLabel type="text" inputMode="decimal" value={form.revenueRegistration} onChange={(e: any) => handleChange('revenueRegistration', e.target.value)} /></Field>
                            <Field label="รายได้ค่าคอมประกันภัย"><InputField hideLabel type="text" inputMode="decimal" value={form.revenueInsurance} onChange={(e: any) => handleChange('revenueInsurance', e.target.value)} /></Field>
                            <Field label="รายได้ค่าคอม พรบ."><InputField hideLabel type="text" inputMode="decimal" value={form.revenueAct} onChange={(e: any) => handleChange('revenueAct', e.target.value)} /></Field>
                            <Field label="รายได้ส่งเสริมการขายจากบริษัทแม่"><InputField hideLabel type="text" inputMode="decimal" value={form.revenuePromotion} onChange={(e: any) => handleChange('revenuePromotion', e.target.value)} /></Field>
                            <Field label="รายได้อื่นๆ"><InputField hideLabel type="text" inputMode="decimal" value={form.revenueOther} onChange={(e: any) => handleChange('revenueOther', e.target.value)} /></Field>
                            
                            {/* Empty space in the 3rd row (cols 2, 3, 4) is used for these summaries */}
                            <div className="md:col-span-1 group rounded-xl bg-white hover:bg-orange-500 border border-gray-200 hover:border-orange-500 p-3 flex flex-col justify-center items-end shadow-sm transition-all duration-300 cursor-default">
                                <span className="text-xs font-bold text-orange-600 group-hover:text-white transition-colors duration-300 mb-1">รวม (รายได้)</span>
                                <span className="text-lg font-bold tabular-nums text-orange-600 group-hover:text-white transition-colors duration-300">฿{formatCurrency(totalRevenue)}</span>
                            </div>
                            
                            <div className="md:col-span-2 group rounded-xl bg-white hover:bg-orange-500 border border-gray-200 hover:border-orange-500 shadow-sm hover:shadow-orange-500/20 transition-all duration-300 flex flex-col justify-center items-end p-3 cursor-default">
                                <span className="text-xs font-bold text-orange-600 group-hover:text-white transition-colors duration-300 mb-1">รวมทั้งสิ้น (กำไร/ขาดทุน)</span>
                                <span className="text-2xl font-black tabular-nums tracking-tight text-orange-600 group-hover:text-white transition-colors duration-300">
                                    ฿{formatCurrency(totalRevenue - totalCost)}
                                </span>
                            </div>
                        </FormSection>
                    </div>

            {printModalOpen && createPortal(
                <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 font-sans animate-in fade-in duration-200 print:static print:p-0 print:m-0 print:block">
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm print:hidden" onClick={() => setPrintModalOpen(false)} />
                    <div className="relative z-10 w-[550px] max-w-full flex flex-col bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 print:w-full print:shadow-none print:rounded-none">
                        {/* Modern Header */}
                        <div className="px-6 py-5 border-b border-slate-100 bg-white/50 flex items-center justify-between print:hidden">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
                                    <TbPrinter size={22} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-slate-800">พิมพ์การ์ดการขายรายตัว</h2>
                                    <p className="text-sm text-slate-500">ตรวจสอบข้อมูลให้ถูกต้องก่อนพิมพ์</p>
                                </div>
                            </div>
                            <button onClick={() => setPrintModalOpen(false)} className="w-10 h-10 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors">
                                <TbX size={18} />
                            </button>
                        </div>
                        
                        {/* Content */}
                        <div className="p-6 bg-white">
                            <div className="grid gap-4">
                                <div className="grid grid-cols-[120px_1fr] items-center gap-3">
                                    <label className="text-sm font-bold text-slate-600 text-left">สาขา</label>
                                    <input type="text" readOnly value={form.branch} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium text-slate-800 outline-none focus:border-orange-500 transition-colors" />
                                </div>
                                <div className="grid grid-cols-[120px_1fr] items-center gap-3">
                                    <label className="text-sm font-bold text-slate-600 text-left">เลขสัญญา</label>
                                    <input type="text" readOnly value={form.contractNo} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium text-slate-800 outline-none focus:border-orange-500 transition-colors" />
                                </div>
                                <div className="grid grid-cols-[120px_1fr] items-center gap-3">
                                    <label className="text-sm font-bold text-slate-600 text-left">ชื่อ-นามสกุล</label>
                                    <input type="text" readOnly value={form.customerName} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium text-slate-800 outline-none focus:border-orange-500 transition-colors" />
                                </div>
                                <div className="grid grid-cols-[120px_1fr] items-center gap-3">
                                    <label className="text-sm font-bold text-slate-600 text-left">เลขตัวถัง</label>
                                    <input type="text" readOnly value={form.chassisNo} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium text-slate-800 outline-none focus:border-orange-500 transition-colors" />
                                </div>
                                <div className="grid grid-cols-[120px_1fr] items-center gap-3">
                                    <label className="text-sm font-bold text-slate-600 text-left">เดือน/ปี</label>
                                    <DatePicker 
                                        value={form.year && form.month ? `${form.year}-${String(form.month).padStart(2, '0')}` : ''} 
                                        onChange={(v) => {
                                            const [y, m] = v.split('-');
                                            handleChange('year', y);
                                            handleChange('month', parseInt(m).toString());
                                        }} 
                                        viewMode="monthYear" 
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Modern Footer */}
                        <div className="px-6 py-5 border-t border-slate-100 flex items-center justify-between bg-white print:hidden">
                            <div className="flex gap-2">
                                <Button disabled variant="outline">
                                    ปรับฟอร์ม
                                </Button>
                                <Button disabled variant="outline">
                                    สร้างฟอร์ม
                                </Button>
                            </div>
                            <div className="flex gap-3">
                                <Button variant="dark" icon={TbFileText as any}>
                                    Screen
                                </Button>
                                <Button variant="primary" icon={TbPrinter as any} onClick={() => window.print()}>
                                    Print
                                </Button>
                                <Button variant="outline" onClick={() => setPrintModalOpen(false)}>
                                    ยกเลิก
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            <div className="print:hidden">
                <ActionSpeedDial
                    actions={['print_card']}
                    onAction={(action) => {
                        if (action === 'print_card') {
                            setPrintModalOpen(true);
                        }
                    }}
                />
            </div>

            <LookupModal
                open={branchPickerOpen}
                onClose={() => setBranchPickerOpen(false)}
                title="เลือกสาขา"
                columns={[
                    { key: 'code', label: 'รหัสสาขา', width: '30%' },
                    { key: 'name', label: 'ชื่อสาขา' },
                ]}
                data={MOCK_BRANCHES}
                onSelect={(row) => handleChange('branch', row.code)}
            />
            <LookupModal
                open={contractPickerOpen}
                onClose={() => setContractPickerOpen(false)}
                title="เลือกประเภทสัญญา"
                columns={[
                    { key: 'contractNo', label: 'เลขที่สัญญา', width: '30%' },
                    { key: 'chassisNo', label: 'เลขตัวถัง', width: '30%' },
                    { key: 'customerName', label: 'ชื่อลูกค้า' },
                ]}
                data={MOCK_CONTRACTS}
                onSelect={(row) => handleSelectContract(row.contractNo)}
            />
            <LookupModal
                open={inquiryOpen}
                onClose={() => setInquiryOpen(false)}
                title="รายการสอบถามสัญญา"
                columns={[
                    { key: 'contractNo', label: 'เลขที่สัญญา' },
                    { key: 'chassisNo', label: 'เลขตัวถัง' },
                    { key: 'customerName', label: 'ชื่อลูกค้า' },
                    { key: 'branch', label: 'สาขา' },
                    { key: 'status', label: 'สถานะ' },
                ]}
                data={filteredInquiryData}
                onSelect={(row) => {
                    handleSelectContract(row);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
            />
                </div>
            </div>
        </div>
    
    );
};
