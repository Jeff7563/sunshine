/**
 * ส่วนหน้าจอสำหรับบันทึกข้อมูล (Entry/Form View)
 * ประกอบด้วย Sticky Header, ระบบ Tab สลับข้อมูล และ ฟอร์มบันทึกรายการจ่ายค้าง
 */
import React from 'react';
import {
    TbTruckDelivery, TbBox, TbPlus, TbTrash, TbEdit, TbPrinter
} from 'react-icons/tb';
import { StickyFormHeader, ScrollToTop, StepFormLayout, DashboardMainTable } from '@/features/premiums/components';
import { FormSection, FormField, LookupField, InputField } from '@/components/forms';
import DatePicker from '@/components/forms/DatePicker';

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
        <div className="space-y-6">
            <button
                type="button"
                onClick={() => window.alert(`กำลังเตรียมไฟล์พิมพ์ใบจ่ายค้างของแถม: ${form.docNo}`)}
                className="w-full text-left p-3.5 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group bg-white shadow-sm"
            >
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPrinter size={20} />
                    </div>
                    <div className="text-left">
                        <span className="text-[13px] font-bold text-zinc-700 group-hover:text-primary-700 block">พิมพ์ ใบจ่ายค้างของแถม</span>
                        <span className="text-[11px] text-zinc-500 block">เลขที่: {form.docNo || '-'}</span>
                    </div>
                </div>
            </button>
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
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                    <main className="flex-1 p-6 md:p-10 overflow-auto text-left">
                    {activeTab === 'info' ? (
                        <div className="relative z-10">
                            <FormSection title="ข้อมูลการจ่ายของแถม" cols={3}>
                                <FormField label="เลขตัวถัง" required>
                                    <LookupField
                                        value={form.chassis}
                                        placeholder="ระบุเลขตัวถังหรือค้นหา..."
                                        onClick={onChassisSelect}
                                    />
                                </FormField>

                                <FormField label="วันที่" required>
                                    <DatePicker
                                        value={form.date}
                                        onChange={(val: string | null) => patch({ date: val ?? '' })}
                                    />
                                </FormField>

                                <FormField label="เลขที่สัญญา">
                                    <InputField value={form.contractNo} readOnly placeholder="---" />
                                </FormField>

                                <FormField label="ชื่อลูกค้า / ผู้รับ" required>
                                    <InputField
                                        value={form.customer || ''}
                                        onChange={(e) => patch({ customer: e.target.value })}
                                        placeholder="ใส่ชื่อลูกค้า/ผู้รับ..."
                                    />
                                </FormField>

                                <FormField label="สาเหตุที่ค้าง">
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
                                </FormField>

                                <FormField label="สถานะการจ่าย">
                                    <select
                                        value={form.status || 'ยังไม่จ่าย'}
                                        onChange={(e) => patch({ status: e.target.value })}
                                        className="w-full h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all appearance-none cursor-pointer"
                                    >
                                        <option value="ยังไม่จ่าย">ยังไม่จ่าย</option>
                                        <option value="จ่ายแล้ว">จ่ายแล้ว</option>
                                        <option value="ยกเลิก">ยกเลิก</option>
                                    </select>
                                </FormField>

                                <FormField label="ผู้อนุมัติ">
                                    <InputField
                                        value={form.approver || ''}
                                        onChange={(e) => patch({ approver: e.target.value })}
                                        placeholder="ชื่อผู้อนุมัติ..."
                                    />
                                </FormField>

                                <FormField label="พนักงานผู้ทำรายการ" required>
                                    <LookupField
                                        value={selectedEmployee}
                                        placeholder="เลือกพนักงาน..."
                                        onClick={onEmployeeSelect}
                                    />
                                </FormField>

                                <FormField label="สาขาที่เบิก">
                                    <InputField value={form.branch} readOnly placeholder="สาขา..." />
                                </FormField>

                                <FormField label="รายละเอียดของแถม" className="md:col-span-3">
                                    <InputField
                                        value={form.giftDetails || ''}
                                        onChange={(e) => patch({ giftDetails: e.target.value })}
                                        placeholder="ระบุสินค้า, รุ่น, จำนวน..."
                                    />
                                </FormField>

                                <FormField label="หมายเหตุ (Remarks)" className="md:col-span-3">
                                    <InputField
                                        value={form.remarks}
                                        onChange={(e) => patch({ remarks: e.target.value })}
                                        placeholder="ระบุรายละเอียดเพิ่มเติม..."
                                    />
                                </FormField>
                            </FormSection>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <DashboardMainTable
                                title="รายการอุปกรณ์ที่จ่ายค้าง"
                                subtitle="ITEMIZED BACKLOG LIST"
                                icon={TbBox}
                                data={items}
                                isWhiteHeader={true}
                                columns={[
                                    {
                                        header: 'ลำดับ',
                                        render: (_item, index) => <span className="text-slate-400">{index + 1}</span>,
                                        width: '50px',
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
                                            <span className="font-black text-primary-600">{item.qty.toFixed(2)}</span>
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
                                        render: (_item: any) => (
                                            <div className="flex items-center justify-center gap-1">
                                                <button onClick={() => { setActiveTab('info'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-primary-600 hover:border-primary-200 rounded-xl transition-all shadow-sm">
                                                    <TbEdit size={16} />
                                                </button>
                                                <button className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 rounded-xl transition-all shadow-sm">
                                                    <TbTrash size={16} />
                                                </button>
                                            </div>
                                        ),
                                        align: 'center',
                                        width: '100px',
                                    }
                                ]}
                                headerActions={
                                    <button
                                        onClick={() => { setActiveTab('info'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                        className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                                    >
                                        <TbPlus size={16} className="text-primary-500" /> เพิ่มรายการ
                                    </button>
                                }
                                footer={null}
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
