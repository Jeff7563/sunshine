/**
 * ส่วนหน้าจอสำหรับบันทึกข้อมูล (Entry/Form View)
 * ประกอบด้วย Sticky Header, ระบบ Tab สลับข้อมูล และ ฟอร์มบันทึกรายการจ่ายค้าง
 */
import React from 'react';
import {
    TbTruckDelivery, TbInfoCircle, TbBox, TbPlus, TbTrash, TbEdit, TbFileText
} from 'react-icons/tb';
import { StickyFormHeader, ScrollToTop, SectionTitle, BodyText, FormRow, InputNew, StepFormLayout, DashboardMainTable } from '@/features/premiums/components';

interface BacklogEntryProps {
    onBack: () => void;           // กลับไปหน้า List
    onSave: () => void;           // บันทึกข้อมูล
    onInquiry: () => void;        // เปิดหน้าต่างสอบถามประวัติ
    onEmployeeSelect: () => void; // เปิดหน้าต่างเลือกพนักงาน
    activeTab: 'info' | 'items';  // Tab ที่กำลังเลือก
    setActiveTab: (val: 'info' | 'items') => void;
    form: any;                    // ข้อมูลในฟอร์ม
    setForm: (val: any) => void;
    selectedEmployee: string;     // พนักงานที่เลือก
    items: any[];                 // รายการสินค้าในตาราง
    onChassisSelect: () => void;  // เปิดหน้าต่างเลือกเลขตัวถัง
}

export const BacklogEntry: React.FC<BacklogEntryProps> = ({
    onBack,
    onSave,
    onInquiry,
    onEmployeeSelect,
    activeTab,
    setActiveTab,
    form,
    setForm,
    selectedEmployee,
    items,
    onChassisSelect
}) => {
    const patch = (partial: any) => setForm({ ...form, ...partial });

    const steps = [
        {
            id: 'info',
            title: 'ข้อมูลการจ่ายของ',
            subtitle: 'รายละเอียดการจ่ายและลูกค้า',
            isActive: activeTab === 'info',
            onClick: () => setActiveTab('info'),
        },
        {
            id: 'items',
            title: 'รายการอุปกรณ์',
            subtitle: `${items.length} รายการ`,
            isActive: activeTab === 'items',
            onClick: () => setActiveTab('items'),
        }
    ];

    const tools = (
        <div className="bg-white rounded-xl shadow-sm border border-zinc-200 p-5">
            <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center text-lg">
                    <TbTruckDelivery />
                </div>
                <div className="min-w-0">
                    <BodyText className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-500">บันทึกจ่ายค้าง</BodyText>
                    <BodyText className="mt-2 text-sm font-semibold text-slate-900">จัดการของแถมค้างจ่าย</BodyText>
                    <BodyText className="mt-2 text-xs text-zinc-500">บันทึกรายละเอียดการส่งมอบสินค้าพรีเมียมที่ค้างจ่ายให้กับลูกค้า</BodyText>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <StepFormLayout
                header={
                    <StickyFormHeader
                        title="บันทึกจ่ายค้างของแถม"
                        icon={TbTruckDelivery}
                        onBack={onBack}
                        onSave={onSave}
                        onInquiry={onInquiry}
                        recorderName={form.recorder}
                        recordDate={form.date}
                        docNo={form.docNo}
                        docLabel="เลขที่ใบจ่ายค้าง"
                        topOffset="top-[64px]"
                    />
                }
                steps={steps}
                tools={tools}
            >
                <div className="w-full space-y-10">
                    {activeTab === 'info' ? (
                        <div className="bg-white rounded-[2.5rem] border border-zinc-200 shadow-sm p-10 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                                <TbTruckDelivery size={160} />
                            </div>

                            <div className="flex items-start gap-5 mb-12 pb-8 border-b border-zinc-100 relative z-10">
                                <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
                                    <TbInfoCircle size={32} />
                                </div>
                                <div>
                                    <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">ข้อมูลการจ่ายของแถม</SectionTitle>
                                    <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">
                                        Backlog Distribution Details & Receiver Info
                                    </BodyText>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-8 relative z-10">
                                <FormRow label="เลขตัวถัง" required>
                                    <InputNew 
                                        hasBtn 
                                        value={form.chassis} 
                                        placeholder="ระบุเลขตัวถังหรือค้นหา..." 
                                        onChange={(e) => patch({ chassis: e.target.value })}
                                        onBtnClick={onChassisSelect}
                                    />
                                </FormRow>

                                <FormRow label="วันที่">
                                    <InputNew
                                        type="date"
                                        value={form.date}
                                        onChange={(e) => patch({ date: e.target.value })}
                                    />
                                </FormRow>

                                <FormRow label="เลขที่สัญญา">
                                    <InputNew value={form.contractNo} readOnly className="text-slate-400" />
                                </FormRow>

                                <FormRow label="ชื่อลูกค้า / ผู้รับ" required>
                                    <InputNew
                                        value={form.customer || ''}
                                        onChange={(e) => patch({ customer: e.target.value })}
                                        placeholder="ใส่ชื่อลูกค้า/ผู้รับ..."
                                    />
                                </FormRow>

                                <FormRow label="สาเหตุที่ค้าง">
                                    <select
                                        value={form.reason || ''}
                                        onChange={(e) => patch({ reason: e.target.value })}
                                        className="w-full h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all appearance-none cursor-pointer"
                                    >
                                        <option value="">-- เลือกสาเหตุ --</option>
                                        <option value="ไม่พร้อม">สินค้าไม่พร้อม</option>
                                        <option value="รอจัดส่ง">รอจัดส่ง</option>
                                        <option value="รออนุมัติ">รออนุมัติ</option>
                                        <option value="อื่นๆ">อื่นๆ</option>
                                    </select>
                                </FormRow>

                                <FormRow label="สถานะการจ่าย">
                                    <select
                                        value={form.status || 'ยังไม่จ่าย'}
                                        onChange={(e) => patch({ status: e.target.value })}
                                        className="w-full h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all appearance-none cursor-pointer"
                                    >
                                        <option value="ยังไม่จ่าย">ยังไม่จ่าย</option>
                                        <option value="จ่ายแล้ว">จ่ายแล้ว</option>
                                        <option value="ยกเลิก">ยกเลิก</option>
                                    </select>
                                </FormRow>

                                <FormRow label="ผู้อนุมัติ">
                                    <InputNew
                                        value={form.approver || ''}
                                        onChange={(e) => patch({ approver: e.target.value })}
                                        placeholder="ชื่อผู้อนุมัติ..."
                                    />
                                </FormRow>

                                <FormRow label="พนักงานผู้ทำรายการ" required>
                                    <InputNew 
                                        hasBtn 
                                        readOnly 
                                        value={selectedEmployee} 
                                        onBtnClick={onEmployeeSelect}
                                        placeholder="เลือกพนักงาน..."
                                    />
                                </FormRow>

                                <FormRow label="สาขาที่เบิก">
                                    <InputNew value={form.branch} readOnly className="text-slate-400" />
                                </FormRow>

                                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-12 pt-6 border-t border-zinc-100">
                                    <FormRow label="รายละเอียดของแถม">
                                        <textarea
                                            value={form.giftDetails || ''}
                                            onChange={(e) => patch({ giftDetails: e.target.value })}
                                            className="w-full h-24 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all resize-none shadow-inner"
                                            placeholder="ระบุสินค้า, รุ่น, จำนวน"
                                        />
                                    </FormRow>

                                    <FormRow label="หมายเหตุ (Remarks)">
                                        <textarea
                                            value={form.remarks}
                                            onChange={(e) => patch({ remarks: e.target.value })}
                                            className="w-full h-24 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all resize-none shadow-inner"
                                            placeholder="ระบุรายละเอียดเพิ่มเติม..."
                                        />
                                    </FormRow>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-10">
                            <DashboardMainTable
                                title="รายการอุปกรณ์ที่จ่ายค้าง"
                                subtitle="ITEMIZED BACKLOG LIST"
                                icon={TbBox}
                                data={items}
                                columns={[
                                    {
                                        header: 'ลำดับ',
                                        render: (_item, index) => <span className="text-slate-300 font-bold">{index + 1}</span>,
                                        width: '70px',
                                        align: 'center',
                                    },
                                    {
                                        header: 'รหัสอุปกรณ์ / ชื่ออุปกรณ์',
                                        render: (item: any) => (
                                            <div className="flex flex-col">
                                                <span className="text-primary-600 font-bold">{item.code}</span>
                                                <span className="text-slate-400 text-xs font-bold">{item.name}</span>
                                            </div>
                                        ),
                                    },
                                    {
                                        header: 'แถม',
                                        render: (item: any) => (
                                            <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-bold border border-emerald-100">{item.isGift}</span>
                                        ),
                                        align: 'center',
                                        width: '80px',
                                    },
                                    {
                                        header: 'จำนวนเบิก',
                                        render: (item: any) => (
                                            <div className="inline-block px-4 py-2 bg-primary-50 rounded-xl text-primary-600 font-black">{item.qty.toFixed(2)}</div>
                                        ),
                                        align: 'center',
                                        width: '120px',
                                    },
                                    {
                                        header: 'ราคา/หน่วย',
                                        render: (item: any) => <span className="font-bold text-slate-700">฿{item.price.toLocaleString()}</span>,
                                        align: 'right',
                                        width: '140px',
                                    },
                                    {
                                        header: 'จัดการ',
                                        render: (_item: any, index: number) => (
                                            <div className="flex items-center justify-center gap-2">
                                                <button onClick={() => { setActiveTab('info'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-primary-600 hover:border-primary-200 rounded-xl transition-all shadow-sm">
                                                    <TbEdit size={18} />
                                                </button>
                                                <button className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 rounded-xl transition-all shadow-sm">
                                                    <TbTrash size={18} />
                                                </button>
                                            </div>
                                        ),
                                        align: 'center',
                                        width: '120px',
                                    }
                                ]}
                                headerActions={
                                    <button 
                                        onClick={() => { setActiveTab('info'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
                                        className="px-6 py-2.5 bg-primary-600 text-primary-text rounded-xl text-sm font-bold hover:bg-primary-700 transition-all active:scale-95 shadow-lg shadow-primary-100 flex items-center gap-2"
                                    >
                                        <TbPlus size={18} /> เพิ่มรายการ
                                    </button>
                                }
                            />
                        </div>
                    )}
                </div>
            </StepFormLayout>
            <ScrollToTop />
        </div>
    );
};
