import { SectionTitle } from '@/components';
import React from 'react';
import { TbPrinter } from 'react-icons/tb';

type Form = {
    branch: string;
    contractNo: string;
    chassisNo: string;
    customerName: string;
    month: string;
    year: string;
    purchaseCost: number;
    financingCost: number;
    giftCost: number;
    serviceCost: number;
    otherCost: number;
    revenueSale: number;
    revenueInterest: number;
    revenuePenalty: number;
    revenueCollection: number;
    revenueRegistration: number;
    revenueInsurance: number;
    revenuePromotion: number;
    revenueOther: number;
};

const formatCurrency = (value: number) => value.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const MonthlyIncomePrintCard: React.FC<{
    open: boolean;
    onClose: () => void;
    form: Form;
    totalCost: number;
    totalRevenue: number;
    saved: boolean;
}> = ({ open, onClose, form, totalCost, totalRevenue, saved }) => {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

            <div className="relative z-10 w-full max-w-[820px] rounded-2xl bg-white p-5 shadow-xl print:shadow-none print:rounded-none print:w-full print:max-w-[760px] print:m-0 print:p-4">
                <div className="flex flex-col gap-3 border-b border-gray-200 pb-3 mb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary-600">พิมพ์การ์ด</p>
                        <SectionTitle as="h3" className="text-base font-bold text-gray-900">การ์ดสรุปสัญญา</SectionTitle>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => window.print()}
                            className="hidden print:inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-white"
                        >
                            <TbPrinter /> พิมพ์
                        </button>
                        <button
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-2 rounded-xl bg-pink-500 px-4 py-2 text-white print:hidden"
                        >
                            <TbPrinter /> พิมพ์การ์ด
                        </button>
                        <button onClick={onClose} className="rounded-xl bg-white border px-4 py-2 text-sm">
                            ปิด
                        </button>
                    </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700 printable">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <div className="text-[11px] uppercase tracking-[0.2em] text-gray-500">สาขา</div>
                            <div className="font-semibold text-gray-900">{form.branch || '-'}</div>
                            <div className="text-[11px] uppercase tracking-[0.2em] text-gray-500">ลูกค้า</div>
                            <div className="font-semibold text-gray-900">{form.customerName || '-'}</div>
                        </div>
                        <div className="space-y-2">
                            <div className="text-[11px] uppercase tracking-[0.2em] text-gray-500">เลขที่สัญญา</div>
                            <div className="font-semibold text-gray-900">{form.contractNo || '-'}</div>
                            <div className="text-[11px] uppercase tracking-[0.2em] text-gray-500">เลขตัวถัง</div>
                            <div className="font-semibold text-gray-900">{form.chassisNo || '-'}</div>
                        </div>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div className="rounded-3xl border border-gray-200 bg-white p-3">
                            <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">ต้นทุน</div>
                            <div className="grid gap-2 text-sm text-gray-600">
                                <div className="flex justify-between"><span>ต้นทุนซื้อรถ</span><span>฿{formatCurrency(form.purchaseCost)}</span></div>
                                <div className="flex justify-between"><span>ดอกเบี้ยจอดรถ</span><span>฿{formatCurrency(form.financingCost)}</span></div>
                                <div className="flex justify-between"><span>ต้นทุนของแถม</span><span>฿{formatCurrency(form.giftCost)}</span></div>
                                <div className="flex justify-between"><span>ต้นทุนการดำเนินการ</span><span>฿{formatCurrency(form.serviceCost)}</span></div>
                                <div className="flex justify-between"><span>ค่าใช้จ่ายอื่นๆ</span><span>฿{formatCurrency(form.otherCost)}</span></div>
                                <div className="flex justify-between border-t border-gray-200 pt-2 font-semibold text-gray-900"><span>รวมต้นทุน</span><span>฿{formatCurrency(totalCost)}</span></div>
                            </div>
                        </div>
                        <div className="rounded-3xl border border-gray-200 bg-white p-3">
                            <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">รายได้</div>
                            <div className="grid gap-2 text-sm text-gray-600">
                                <div className="flex justify-between"><span>รายได้ขายรถ</span><span>฿{formatCurrency(form.revenueSale)}</span></div>
                                <div className="flex justify-between"><span>ดอกเบี้ยค้างจ่าย</span><span>฿{formatCurrency(form.revenueInterest)}</span></div>
                                <div className="flex justify-between"><span>เบี้ยปรับ</span><span>฿{formatCurrency(form.revenuePenalty)}</span></div>
                                <div className="flex justify-between"><span>ค่าติดตามหนี้</span><span>฿{formatCurrency(form.revenueCollection)}</span></div>
                                <div className="flex justify-between"><span>ค่าทะเบียน</span><span>฿{formatCurrency(form.revenueRegistration)}</span></div>
                                <div className="flex justify-between"><span>ค่าคอมประกันภัย</span><span>฿{formatCurrency(form.revenueInsurance)}</span></div>
                                <div className="flex justify-between"><span>ค่าคอม พรบ.</span><span>฿{formatCurrency(form.revenuePromotion)}</span></div>
                                <div className="flex justify-between"><span>รายได้อื่นๆ</span><span>฿{formatCurrency(form.revenueOther)}</span></div>
                                <div className="flex justify-between border-t border-gray-200 pt-2 font-semibold text-gray-900"><span>รวมรายได้</span><span>฿{formatCurrency(totalRevenue)}</span></div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 rounded-3xl border border-gray-200 bg-white p-3 text-sm font-semibold text-gray-900">
                        <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
                            <span>รวมทั้งสิ้น (กำไร/ขาดทุน)</span>
                            <span>฿{formatCurrency(totalRevenue - totalCost)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MonthlyIncomePrintCard;
