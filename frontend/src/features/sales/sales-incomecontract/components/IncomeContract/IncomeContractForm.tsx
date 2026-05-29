import React from 'react';
import { TbFolder, TbReceipt, TbPrinter, TbSearch, TbX, TbCalendarMonth, TbCalendar, TbFileText, TbCar, TbChevronLeft, TbChevronRight } from 'react-icons/tb';
import { StickyFormHeader } from '@/components/layout';
import { Button } from '@/components/forms';
import { DashboardMainTable } from '../../../../stock/components';
import { StatusBadge } from '@/components/data-display';
import { BranchPickerModal, ContractPickerModal, MonthYearPicker, THAI_MONTHS } from './IncomeLookupModals';

export const IncomeContractForm = ({
    form, setForm, 
    branchPickerOpen, setBranchPickerOpen, 
    contractPickerOpen, setContractPickerOpen, 
    inquiryOpen, setInquiryOpen, 
    inquirySearchField, setInquirySearchField, 
    inquirySearchTerm, setInquirySearchTerm, 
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
        <div className="min-h-screen bg-gray-50 pb-20 print:bg-white">
            <div className="max-w-[1600px] mx-auto px-6 py-8 space-y-8">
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

                <div className="space-y-8">
                    <div className="grid gap-6">
                        <div className="flex flex-wrap items-center gap-3 rounded-3xl bg-orange-50 p-4 text-sm text-orange-800">
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-100 text-orange-700">
                                <TbFolder className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="font-semibold">ข้อมูลสัญญา</p>
                                <p className="text-xs text-orange-700/80">กรอกข้อมูลบันทึกสัญญาก่อนพิมพ์การ์ด</p>
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-[1.8fr_0.9fr_0.9fr_1.8fr_1.2fr]">
                            {/* รหัสสาขา */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-orange-500 text-white">
                                        <TbFolder className="h-3 w-3" />
                                    </span>
                                    รหัสสาขา
                                </label>
                                <div className="flex">
                                    <input
                                        readOnly
                                        value={form.branch}
                                        onClick={() => setBranchPickerOpen(true)}
                                        className="h-12 w-full cursor-pointer rounded-l-xl border border-gray-300 border-r-0 bg-slate-50 px-4 text-sm font-semibold text-gray-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                        placeholder="รหัสสาขา"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setBranchPickerOpen(true)}
                                        className="h-12 w-12 shrink-0 rounded-r-xl bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors shadow-sm"
                                    >
                                        <TbFolder className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* ประจำเดือน / ปี — calendar picker */}
                            <MonthYearPicker
                                month={form.month}
                                year={form.year}
                                onChangeMonth={(m) => handleChange('month', m)}
                                onChangeYear={(y) => handleChange('year', y)}
                            />

                            {/* เลขที่สัญญา */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-orange-500 text-white">
                                        <TbFileText className="h-3 w-3" />
                                    </span>
                                    เลขที่สัญญา
                                </label>
                                <div className="flex">
                                    <input
                                        value={form.contractNo}
                                        onChange={(e) => handleChange('contractNo', e.target.value)}
                                        className="h-12 w-full rounded-l-xl border border-gray-300 border-r-0 bg-slate-50 px-4 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                        placeholder="เลขที่สัญญา"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setContractPickerOpen(true)}
                                        className="h-12 w-12 shrink-0 rounded-r-xl bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors shadow-sm"
                                    >
                                        <TbFolder className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* เลขตัวถัง */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-orange-500 text-white">
                                        <TbCar className="h-3 w-3" />
                                    </span>
                                    เลขตัวถัง
                                </label>
                                <input
                                    value={form.chassisNo}
                                    onChange={(e) => handleChange('chassisNo', e.target.value)}
                                    className="h-12 w-full rounded-xl border border-gray-300 bg-slate-50 px-4 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                    placeholder="เลขตัวถัง"
                                />
                            </div>
                        </div>

                        <div className="grid gap-6 lg:grid-cols-2">
                            <div className="space-y-4 rounded-3xl border border-gray-200 bg-slate-50 p-4">
                                <div className="grid gap-3">
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">ต้นทุนซื้อรถ</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.purchaseCost}
                                            onChange={(e) => handleChange('purchaseCost', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-amber-50 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">ดอกเบี้ยจอดรถ</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.financingCost}
                                            onChange={(e) => handleChange('financingCost', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">ต้นทุนของแถม</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.giftCost}
                                            onChange={(e) => handleChange('giftCost', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">ต้นทุนการดำเนินการ</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.serviceCost}
                                            onChange={(e) => handleChange('serviceCost', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-amber-50 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">ค่าใช้จ่ายอื่นๆ</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.otherCost}
                                            onChange={(e) => handleChange('otherCost', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>
                                <div className="rounded-3xl border border-gray-200 bg-white p-4">
                                    <div className="grid gap-2 text-sm text-gray-700">
                                        <div className="flex items-center justify-between">
                                            <span>รวมต้นทุน</span>
                                            <span className="font-semibold">฿{formatCurrency(totalCost)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 rounded-3xl border border-gray-200 bg-slate-50 p-4">
                                <div className="grid gap-3">
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้จากการขายรถ</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenueSale}
                                            onChange={(e) => handleChange('revenueSale', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-amber-50 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้จากดอกเบี้ยค้างจ่าย</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenueInterest}
                                            onChange={(e) => handleChange('revenueInterest', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้จากเบี้ยปรับ</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenuePenalty}
                                            onChange={(e) => handleChange('revenuePenalty', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้ค่าติดตามหนี้</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenueCollection}
                                            onChange={(e) => handleChange('revenueCollection', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-amber-50 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้ค่าทะเบียน</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenueRegistration}
                                            onChange={(e) => handleChange('revenueRegistration', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้ค่าคอมประกันภัย</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenueInsurance}
                                            onChange={(e) => handleChange('revenueInsurance', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้ค่าคอม พรบ.</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenuePromotion}
                                            onChange={(e) => handleChange('revenuePromotion', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้อื่นๆ</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenueOther}
                                            onChange={(e) => handleChange('revenueOther', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>
                                <div className="rounded-3xl border border-gray-200 bg-white p-4">
                                    <div className="grid gap-2 text-sm text-gray-700">
                                        <div className="flex items-center justify-between">
                                            <span>รวมรายได้</span>
                                            <span className="font-semibold">฿{formatCurrency(totalRevenue)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex flex-wrap gap-3">
                                <Button type="button" onClick={() => window.print()} className="w-full sm:w-auto bg-pink-500 hover:bg-pink-600 text-white">
                                    <TbPrinter className="mr-2 h-4 w-4" /> พิมพ์การ์ด
                                </Button>
                            </div>
                            <div className="rounded-3xl border border-gray-200 bg-slate-50 p-4 text-sm text-gray-700">
                                <div className="flex items-center justify-between font-semibold text-gray-900">
                                    <span>รวมทั้งสิ้น (กำไร/ขาดทุน)</span>
                                    <span>฿{formatCurrency(totalRevenue - totalCost)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

            {inquiryOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setInquiryOpen(false)} />
                    <div className="relative z-10 w-full max-w-[1200px] max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="flex justify-end mb-3 shrink-0">
                            <button
                                onClick={() => setInquiryOpen(false)}
                                className="h-10 w-10 rounded-full bg-white shadow flex items-center justify-center text-gray-700 hover:bg-gray-50 hover:text-red-500 transition-colors"
                            >
                                <TbX className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="overflow-auto rounded-3xl shadow-2xl bg-white flex-1">
                            <DashboardMainTable
                                title="รายการสอบถามสัญญา"
                                icon={TbSearch}
                                headerActions={
                                    <div className="flex items-center gap-2">
                                        <select
                                            value={inquirySearchField}
                                            onChange={(e) => setInquirySearchField(e.target.value)}
                                            className="h-10 rounded-xl border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                        >
                                            <option value="branch">สาขา</option>
                                            <option value="year">ปี</option>
                                            <option value="month">เดือน</option>
                                            <option value="contractNo">เลขสัญญา</option>
                                            <option value="chassisNo">เลขตัวถัง</option>
                                        </select>
                                        <input
                                            type="text"
                                            value={inquirySearchTerm}
                                            onChange={(e) => setInquirySearchTerm(e.target.value)}
                                            placeholder="ค้นหา..."
                                            className="h-10 rounded-xl border border-gray-300 bg-white px-3 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                        />
                                    </div>
                                }
                                data={filteredInquiryData}
                                onRowClick={(item) => {
                                    handleSelectContract(item as any);
                                    setInquiryOpen(false);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                columns={[
                                    {
                                        header: 'เลขที่สัญญา',
                                        key: 'contractNo',
                                        render: (item) => <span className="font-semibold text-orange-600">{item.contractNo}</span>,
                                    },
                                    {
                                        header: 'สาขา',
                                        key: 'branch',
                                        render: (item) => <span className="text-gray-900 font-medium">{item.branch}</span>,
                                    },
                                    {
                                        header: 'ด/ป',
                                        key: 'month',
                                        render: (item) => <span className="text-gray-900 font-medium">{item.month}/{item.year}</span>,
                                    },
                                    {
                                        header: 'ชื่อลูกค้า',
                                        key: 'customerName',
                                        render: (item) => <span className="text-gray-900">{item.customerName}</span>,
                                    },
                                    {
                                        header: 'เลขตัวถัง',
                                        key: 'chassisNo',
                                        render: (item) => <span className="text-gray-900">{item.chassisNo}</span>,
                                    },
                                    {
                                        header: 'ยอดขาย',
                                        align: 'right',
                                        render: (item) => <span className="font-semibold tabular-nums text-gray-900">฿{item.revenueSale.toLocaleString()}</span>,
                                    },
                                    {
                                        header: 'สถานะ',
                                        align: 'center',
                                        render: (item) => <StatusBadge status={item.status as any} />,
                                    },
                                ]}
                            />
                        </div>
                    </div>
                </div>
            )}

            <BranchPickerModal
                open={branchPickerOpen}
                onClose={() => setBranchPickerOpen(false)}
                onSelect={(code) => handleChange('branch', code)}
            />
            <ContractPickerModal
                open={contractPickerOpen}
                onClose={() => setContractPickerOpen(false)}
                onSelect={handleSelectContract}
            />
                </div>
            </div>
        </div>
    
    );
};
