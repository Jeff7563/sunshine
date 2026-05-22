/**
 * ส่วนหน้าจอสำหรับบันทึกข้อมูล (Entry/Form View)
 * ประกอบด้วย Sticky Header, ระบบ Tab สลับข้อมูล และ ฟอร์มบันทึกรายการจ่ายค้าง
 */
import React from 'react';
import { 
    TbTruckDelivery, TbInfoCircle, TbBox, TbFolder, TbSearch, TbPlus, TbTrash 
} from 'react-icons/tb';
import { StickyFormHeader, ScrollToTop } from '../../../../stock/components';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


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
    return (
        <div className="bg-[#f8fafc] min-h-screen pb-20 font-sans">
            {/* Header ควบคุมการบันทึกและจัดการเอกสาร */}
            <StickyFormHeader 
                title="บันทึกจ่ายค้างของแถม"
                icon={TbTruckDelivery}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'จ่ายค้างของแถม', onClick: onBack },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={onBack}
                onSave={onSave}
                onInquiry={onInquiry}
                onExit={onBack}
                recorderName={form.recorder}
                recordDate={form.date}
                docNo={form.docNo}
                docLabel="เลขที่ใบจ่ายค้าง"
                topOffset="top-[64px]"
            />

            <div className="max-w-[1400px] mx-auto p-10 space-y-10">
                {/* ส่วนการเลือก Tab (ข้อมูลทั่วไป / รายการอุปกรณ์) */}
                <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-2xl w-fit shadow-sm">
                    {[
                        { id: 'info', label: 'ข้อมูลการจ่ายของ', icon: TbInfoCircle },
                        { id: 'items', label: 'รายการอุปกรณ์', icon: TbBox }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`flex items-center gap-2 px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="bg-white border border-slate-200 shadow-sm rounded-[32px] p-12 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                        <TbTruckDelivery size={140} />
                    </div>

                    {activeTab === 'info' ? (
                        <>
                            {/* ข้อมูลพื้นฐานและการอ้างอิงลูกค้า */}
                            <div className="flex items-start gap-5 mb-10 pb-6 border-b border-slate-50 relative z-10">
                                <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0">
                                    <TbInfoCircle size={32} />
                                </div>
                                <div>
                                    <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">ข้อมูลการจ่ายของแถม</SectionTitle>
                                    <BodyText className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1 italic leading-none">BACKLOG DISTRIBUTION & CUSTOMER REFERENCE</BodyText>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-10 relative z-10">
                                <div className="flex flex-col gap-2.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">เลขตัวถัง</label>
                                    <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500 transition-all bg-white shadow-sm group">
                                        <input 
                                            type="text"
                                            value={form.chassis}
                                            onChange={(e) => setForm({...form, chassis: e.target.value})}
                                            className="flex-1 px-6 py-3.5 text-sm font-bold border-none outline-none bg-transparent text-slate-800 placeholder:text-slate-300"
                                            placeholder="ใส่เลขตัวถัง..."
                                        />
                                        <button onClick={onChassisSelect} className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0 shadow-sm">
                                            <TbFolder size={22} />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">วันที่</label>
                                    <input 
                                        type="date"
                                        value={form.date}
                                        onChange={(e) => setForm({...form, date: e.target.value})}
                                        className="w-full px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all"
                                    />
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">เลขที่สัญญา</label>
                                    <div className="w-full px-6 py-3.5 text-sm font-bold border border-slate-50 rounded-2xl bg-slate-50/50 text-slate-400 flex items-center">
                                        {form.contractNo}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">พนักงานผู้ทำรายการ</label>
                                    <div className="flex border border-slate-100 rounded-2xl overflow-hidden bg-slate-50/50 shadow-sm group">
                                        <div 
                                            className="flex-1 px-6 py-3.5 text-sm font-bold text-slate-400 flex items-center cursor-pointer"
                                            onClick={onEmployeeSelect}
                                        >
                                            {selectedEmployee}
                                        </div>
                                        <button onClick={onEmployeeSelect} className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0">
                                            <TbFolder size={22} />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1">สาขาที่เบิกของแถม</label>
                                    <div className="w-full px-6 py-3.5 text-sm font-bold border border-slate-50 rounded-2xl bg-slate-50/50 text-slate-400 flex items-center">
                                        {form.branch}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    <label className="text-sm font-bold text-slate-700 ml-1 italic underline decoration-orange-300">ผู้บันทึก</label>
                                    <div className="w-64 px-6 py-3.5 text-sm font-bold border border-slate-50 rounded-2xl bg-slate-50/50 text-orange-600 flex items-center">
                                        {form.recorder}
                                    </div>
                                </div>

                                <div className="md:col-span-3 flex flex-col gap-2">
                                    <label className="text-sm font-bold text-slate-600 ml-1">หมายเหตุ (Remarks)</label>
                                    <textarea 
                                        value={form.remarks}
                                        onChange={(e) => setForm({...form, remarks: e.target.value})}
                                        className="w-full px-6 py-5 bg-white border border-slate-200 rounded-[2rem] text-sm font-bold text-slate-800 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-400 transition-all resize-none h-36 shadow-inner"
                                        placeholder="ระบุรายละเอียดเพิ่มเติม..."
                                    />
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            {/* รายการอุปกรณ์ที่จ่ายค้าง */}
                            <div className="flex items-start gap-5 mb-10 pb-6 border-b border-slate-50 relative z-10">
                                <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0">
                                    <TbBox size={32} />
                                </div>
                                <div className="flex-1 flex flex-col md:flex-row justify-between items-center gap-6">
                                    <div>
                                        <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">รายการอุปกรณ์ที่จ่ายค้าง</SectionTitle>
                                        <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">Gift Item Distribution List</BodyText>
                                    </div>
                                    <div className="flex items-center gap-3 w-full md:w-auto">
                                        <div className="relative group w-full md:w-64">
                                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
                                            <input className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-inner" placeholder="ค้นหารหัส/ชื่อ..." />
                                        </div>
                                        <button className="px-6 py-3 bg-orange-600 text-white rounded-2xl text-sm font-bold hover:bg-orange-700 transition-all active:scale-95 shadow-lg shadow-orange-100 flex items-center gap-2 shrink-0">
                                            <TbPlus size={18} /> เพิ่มรายการ
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="border border-slate-100 rounded-[2.5rem] overflow-hidden shadow-inner bg-slate-50/20">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-white border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                            <th className="px-10 py-6 text-center w-20">#</th>
                                            <th className="px-10 py-6">รหัสอุปกรณ์ / ชื่ออุปกรณ์</th>
                                            <th className="px-10 py-6 text-center">แถม</th>
                                            <th className="px-10 py-6 text-center">จำนวนเบิก</th>
                                            <th className="px-10 py-6 text-right">ราคา/หน่วย</th>
                                            <th className="px-10 py-6 text-center w-24">จัดการ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {items.map((item, idx) => (
                                            <tr key={item.id} className="hover:bg-orange-50/30 transition-all">
                                                <td className="px-10 py-8 text-center text-slate-300 font-bold">{idx + 1}</td>
                                                <td className="px-10 py-8">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-slate-800 font-bold">{item.code}</span>
                                                        <span className="text-slate-400 text-xs font-bold">{item.name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-10 py-8 text-center">
                                                    <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-bold border border-emerald-100">{item.isGift}</span>
                                                </td>
                                                <td className="px-10 py-8 text-center">
                                                    <div className="inline-block px-4 py-2 bg-orange-50 rounded-xl text-orange-600 font-bold">{item.qty.toFixed(2)}</div>
                                                </td>
                                                <td className="px-10 py-8 text-right text-slate-800 font-bold">{item.price.toLocaleString()}</td>
                                                <td className="px-10 py-8 text-center">
                                                    <button className="p-3 text-slate-300 hover:text-rose-600 transition-all rounded-2xl hover:bg-rose-50">
                                                        <TbTrash size={20} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>
            </div>
            <ScrollToTop />
        </div>
    );
};
