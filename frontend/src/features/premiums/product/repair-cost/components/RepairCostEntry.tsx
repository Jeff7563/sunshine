import React, { useState } from 'react';
import { TbTools, TbFileText, TbCurrencyDollar, TbCalendar } from 'react-icons/tb';
import { StickyFormHeader, ScrollToTop, LookupField, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

interface RepairCostEntryProps {
    onBack: () => void;
    onSave: () => void;
    onNew: () => void;
    onInquiry: () => void;
    record?: any;
}

export const RepairCostEntry: React.FC<RepairCostEntryProps> = ({
    onBack, onSave, onNew, onInquiry, record
}) => {
    const [form, setForm] = useState(record || {
        docNo: 'RPC-2605XXX',
        date: new Date().toISOString().split('T')[0],
        branch: '01 - สำนักงานใหญ่',
        employee: 'SP137 - สมพร ใจดี',
        product: '',
        repairType: 'เปลี่ยนอะไหล่',
        cost: 0,
        remark: ''
    });

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans text-slate-800">
            <StickyFormHeader
                title="บันทึกต้นทุนการซ่อมแซม"
                icon={TbTools}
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
                    { label: 'ต้นทุนการซ่อมแซม', onClick: onBack },
                    { label: 'บันทึกข้อมูล', active: true }
                ]}
            />

            <main className="flex-1 p-8">
                <div className="max-w-4xl mx-auto space-y-6">
                    <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-10 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 text-slate-50 opacity-10 pointer-events-none">
                            <TbTools size={200} />
                        </div>

                        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-100 relative z-10">
                            <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shadow-inner">
                                <TbFileText size={28} />
                            </div>
                            <div>
                                <SectionTitle className="text-xl font-bold text-slate-800 tracking-tight">รายละเอียดการซ่อมแซม</SectionTitle>
                                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mt-0.5 italic">Repair Details & Costing Information</BodyText>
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
                                label="สาขาที่ดำเนินการ"
                                value={form.branch}
                                onClick={() => {}}
                            />

                            <div className="md:col-span-2">
                                <LookupField
                                    label="สินค้า / สินทรัพย์ที่ซ่อมแซม"
                                    value={form.product}
                                    onClick={() => {}}
                                    placeholder="เลือกรายการพรีเมียมหรือรถที่ต้องการบันทึกต้นทุน..."
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest px-1">ประเภทงานซ่อม</label>
                                <select
                                    value={form.repairType}
                                    onChange={(e) => setForm({ ...form, repairType: e.target.value })}
                                    className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 text-sm font-normal text-slate-700 bg-white outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all shadow-sm appearance-none"
                                >
                                    <option value="เปลี่ยนอะไหล่">เปลี่ยนอะไหล่</option>
                                    <option value="ซ่อมแซมสี">ซ่อมแซมสี</option>
                                    <option value="ปรับปรุงสภาพ (Refurbish)">ปรับปรุงสภาพ (Refurbish)</option>
                                    <option value="ตรวจสอบสภาพ (Inspection)">ตรวจสอบสภาพ (Inspection)</option>
                                </select>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest px-1">ต้นทุนค่าใช้จ่าย (บาท)</label>
                                <div className="relative">
                                    <TbCurrencyDollar className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-500" size={20} />
                                    <input
                                        type="number"
                                        value={form.cost}
                                        onChange={(e) => setForm({ ...form, cost: parseFloat(e.target.value) })}
                                        className="w-full pl-12 pr-5 py-3.5 rounded-2xl border border-slate-200 text-lg font-normal text-slate-800 bg-slate-50/30 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all shadow-inner"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div className="md:col-span-2">
                                <LookupField
                                    label="ผู้ดำเนินการ / พนักงาน"
                                    value={form.employee}
                                    onClick={() => {}}
                                />
                            </div>

                            <div className="md:col-span-2 flex flex-col gap-1.5">
                                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-widest px-1">หมายเหตุเพิ่มเติม</label>
                                <textarea
                                    value={form.remark}
                                    onChange={(e) => setForm({ ...form, remark: e.target.value })}
                                    rows={4}
                                    className="w-full px-5 py-4 bg-slate-50/50 border border-slate-100 rounded-[2rem] text-sm font-normal text-slate-600 placeholder:text-slate-300 outline-none focus:bg-white focus:border-primary-500 transition-all resize-none shadow-inner"
                                    placeholder="ระบุรายละเอียดการซ่อมแซมหรือสาเหตุการปรับปรุงสภาพ..."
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
