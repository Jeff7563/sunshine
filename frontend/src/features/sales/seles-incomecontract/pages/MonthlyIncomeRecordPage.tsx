import { useMemo, useState } from 'react';
import { TbFolder, TbReceipt, TbPrinter, TbHelpCircle } from 'react-icons/tb';
import MonthlyIncomePrintCard from '../components/MonthlyIncomePrintCard';
import { StickyFormHeader } from '@/components/layout';
import { Button } from '@/components/forms';

const defaultForm = {
    branch: '',
    contractNo: '',
    chassisNo: '',
    customerName: '',
    month: '',
    year: '',
    purchaseCost: 0,
    financingCost: 0,
    giftCost: 0,
    serviceCost: 0,
    otherCost: 0,
    revenueSale: 0,
    revenueInterest: 0,
    revenuePenalty: 0,
    revenueCollection: 0,
    revenueRegistration: 0,
    revenueInsurance: 0,
    revenuePromotion: 0,
    revenueOther: 0,
};

type MonthlyIncomeForm = typeof defaultForm;

const formatCurrency = (value: number) => value.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const MonthlyIncomeRecordPage = () => {
    const [form, setForm] = useState<MonthlyIncomeForm>({ ...defaultForm });
    const [saved, setSaved] = useState(false);
    const [printOpen, setPrintOpen] = useState(false);

    const totalCost = useMemo(
        () => form.purchaseCost + form.financingCost + form.giftCost + form.serviceCost + form.otherCost,
        [form],
    );

    const totalRevenue = useMemo(
        () => form.revenueSale + form.revenueInterest + form.revenuePenalty + form.revenueCollection + form.revenueRegistration + form.revenueInsurance + form.revenuePromotion + form.revenueOther,
        [form],
    );

    const handleChange = (key: keyof MonthlyIncomeForm, value: string | number) => {
        setForm((prev) => ({
            ...prev,
            [key]: typeof value === 'string' && key !== 'month' && key !== 'year' ? Number(value) : value,
        }));
    };

    const handleSave = () => {
        setSaved(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleReset = () => {
        setForm({ ...defaultForm });
        setSaved(false);
    };

    const handleInquiry = () => {
        window.alert('สอบถามเพิ่มเติมเกี่ยวกับสัญญานี้');
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20 print:bg-white">
            <div className="max-w-[1600px] mx-auto px-6 py-8 space-y-8">
                <StickyFormHeader
                    title="บันทึกสรุปรายได้ประจำเดือนรายสัญญา"
                    icon={TbReceipt}
                    onBack={() => window.history.back()}
                    onSave={handleSave}
                    onNew={handleReset}
                    recorderName={'-'}
                    recordDate={form.month && form.year ? `${form.month}/${form.year}` : undefined}
                    docNo={form.contractNo || '--'}
                    docLabel="Contract No."
                    saveLabel="บันทึก"
                />

                <div className="space-y-6">
                    <div className="grid gap-4 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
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
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-700">รหัสสาขา</label>
                                <input
                                    value={form.branch}
                                    onChange={(e) => handleChange('branch', e.target.value)}
                                    className="h-12 w-full rounded-xl border border-gray-300 bg-slate-50 px-4 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                    placeholder="รหัสสาขา"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-700">ประจำเดือน</label>
                                    <input
                                        value={form.month}
                                        onChange={(e) => handleChange('month', e.target.value)}
                                    className="h-12 w-full rounded-xl border border-gray-300 bg-slate-50 px-4 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                    placeholder="MM"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-700">ปี</label>
                                <input
                                    value={form.year}
                                    onChange={(e) => handleChange('year', e.target.value)}
                                    className="h-12 w-full rounded-xl border border-gray-300 bg-slate-50 px-4 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                    placeholder="YYYY"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-700">เลขที่สัญญา</label>
                                <input
                                    value={form.contractNo}
                                    onChange={(e) => handleChange('contractNo', e.target.value)}
                                    className="h-12 w-full rounded-xl border border-gray-300 bg-slate-50 px-4 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                    placeholder="เลขที่สัญญา"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-700">เลขตัวถัง</label>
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
                                <Button type="button" onClick={() => setPrintOpen(true)} className="w-full sm:w-auto bg-pink-500 hover:bg-pink-600 text-white">
                                    <TbPrinter className="mr-2 h-4 w-4" /> พิมพ์การ์ด
                                </Button>
                                <Button type="button" onClick={handleInquiry} className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-gray-700">
                                    <TbHelpCircle className="mr-2 h-4 w-4" /> สอบถาม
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

                    <MonthlyIncomePrintCard open={printOpen} onClose={() => setPrintOpen(false)} form={form} totalCost={totalCost} totalRevenue={totalRevenue} saved={saved} />
                </div>
            </div>
        </div>
    );
};

export default MonthlyIncomeRecordPage;
