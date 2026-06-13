import React, { useState } from 'react';
import { TbFileInvoice, TbFileText, TbCalendar, TbExchange, TbCalculator } from 'react-icons/tb';
import { StickyFormHeader, ScrollToTop, LookupField, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

interface RetroactiveTaxEntryProps {
    onBack: () => void;
    onSave: () => void;
    onNew: () => void;
    onInquiry: () => void;
    record?: any;
}

export const RetroactiveTaxEntry: React.FC<RetroactiveTaxEntryProps> = ({
    onBack, onSave, onNew, onInquiry, record
}) => {
    const [form, setForm] = useState(record || {
        docNo: 'TAX-2605XXX',
        date: new Date().toISOString().split('T')[0],
        refDoc: '',
        branch: '01 - สำนักงานใหญ่',
        originalTax: 0,
        adjustedTax: 0,
        reason: 'แก้ไขอัตราภาษีนำเข้า',
        remark: ''
    });

    const difference = form.adjustedTax - form.originalTax;

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans text-slate-800">
            <StickyFormHeader
                title="บันทึกปรับปรุงภาษีย้อนหลัง"
                icon={TbFileInvoice}
                onBack={onBack}
                onSave={onSave}
                onExit={onBack}
                onNew={onNew}
                onInquiry={onInquiry}
                recorderName="SP137 (แอดมิน)"
                recordDate={new Date().toLocaleString('th-TH')}
                docNo={form.docNo}
                docLabel="เลขที่เอกสาร"
                topOffset="top-[64px]"
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ภาษีย้อนหลัง', onClick: onBack },
                    { label: 'บันทึกข้อมูล', active: true }
                ]}
            />

            <main className="flex-1 p-8">
                <div className="max-w-4xl mx-auto space-y-6">
                    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-10 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 text-slate-50 opacity-10 pointer-events-none">
                            <TbFileInvoice size={200} />
                        </div>

                        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-100 relative z-10">
                            <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shadow-inner">
                                <TbFileText size={28} />
                            </div>
                            <div>
                                <SectionTitle className="text-xl font-bold text-slate-800 tracking-tight">ข้อมูลการปรับปรุงภาษี</SectionTitle>
                                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mt-0.5 italic">Tax Adjustment & Reconciliation Details</BodyText>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest px-1">วันที่บันทึก</label>
                                <div className="relative">
                                    <TbCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input
                                        type="date"
                                        value={form.date}
                                        onChange={(e) => setForm({ ...form, date: e.target.value })}
                                        className="w-full pl-12 pr-5 py-3.5 rounded-2xl border border-slate-200 text-sm font-normal text-slate-700 bg-white outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all shadow-sm"
                                    />
                                </div>
                            </div>

                            <LookupField
                                label="สาขาที่ทำรายการ"
                                value={form.branch}
                                onClick={() => {}}
                            />

                            <div className="md:col-span-2">
                                <LookupField
                                    label="อ้างอิงเอกสารหลัก (ใบรับ/ใบเบิก/ใบส่งคืน)"
                                    value={form.refDoc}
                                    onClick={() => {}}
                                    placeholder="คลิกเพื่อเลือกเอกสารที่ต้องการปรับปรุงภาษี..."
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest px-1">ยอดภาษีเดิม (บาท)</label>
                                <div className="relative">
                                    <TbCalculator className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input
                                        type="number"
                                        value={form.originalTax}
                                        onChange={(e) => setForm({ ...form, originalTax: parseFloat(e.target.value) })}
                                        className="w-full pl-12 pr-5 py-3.5 rounded-2xl border border-slate-200 text-sm font-normal text-slate-700 bg-slate-50/30 outline-none focus:bg-white focus:border-primary-500 transition-all shadow-inner"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-[11px] font-medium text-primary-500 uppercase tracking-widest px-1">ยอดภาษีที่ปรับปรุงใหม่ (บาท)</label>
                                <div className="relative">
                                    <TbExchange className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-500" size={20} />
                                    <input
                                        type="number"
                                        value={form.adjustedTax}
                                        onChange={(e) => setForm({ ...form, adjustedTax: parseFloat(e.target.value) })}
                                        className="w-full pl-12 pr-5 py-3.5 rounded-2xl border border-primary-200 text-lg font-normal text-slate-800 bg-primary-50/10 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all shadow-inner"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div className="md:col-span-2 bg-slate-900 rounded-[2rem] p-8 text-white flex justify-between items-center shadow-xl border border-slate-800">
                                <div>
                                    <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-[0.2em] mb-1">ส่วนต่างที่ต้องปรับปรุง</BodyText>
                                    <BodyText className={`text-4xl font-medium tracking-tighter ${difference >= 0 ? 'text-primary-400' : 'text-rose-400'}`}>
                                        {difference >= 0 ? '+' : ''}{difference.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </BodyText>
                                </div>
                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border-2 ${difference >= 0 ? 'bg-primary-500/10 border-primary-500/20 text-primary-500' : 'bg-rose-500/10 border-rose-500/20 text-rose-500'}`}>
                                    <TbCalculator size={32} />
                                </div>
                            </div>

                            <div className="md:col-span-2">
                                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest px-1 mb-1.5 block">เหตุผลในการปรับปรุง</label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {[
                                        'แก้ไขอัตราภาษีนำเข้า',
                                        'คืนส่วนต่างภาษีส่งคืนสินค้า',
                                        'ปรับปรุงภาษีขายย้อนหลัง',
                                        'ข้อผิดพลาดจากการบันทึกข้อมูล'
                                    ].map(reason => (
                                        <button
                                            key={reason}
                                            onClick={() => setForm({ ...form, reason })}
                                            className={`px-5 py-3 rounded-xl text-xs font-bold text-left transition-all border ${form.reason === reason ? 'bg-primary-500 border-primary-500 text-white shadow-lg shadow-primary-200' : 'bg-white border-slate-100 text-slate-500 hover:border-primary-200'}`}
                                        >
                                            {reason}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="md:col-span-2 flex flex-col gap-1.5">
                                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest px-1">หมายเหตุ / คำอธิบายเพิ่มเติม</label>
                                <textarea
                                    value={form.remark}
                                    onChange={(e) => setForm({ ...form, remark: e.target.value })}
                                    rows={3}
                                    className="w-full px-5 py-4 bg-slate-50/50 border border-slate-100 rounded-[1.5rem] text-sm font-normal text-slate-600 outline-none focus:bg-white focus:border-primary-500 transition-all resize-none shadow-inner"
                                    placeholder="ระบุรายละเอียดเพิ่มเติมเพื่อการตรวจสอบ..."
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <ScrollToTop />
        </div>
    );
};
