/**
 * ส่วนหน้าจอสำหรับบันทึกข้อมูล (Entry/Form View)
 * ประกอบด้วย Sticky Header, ข้อมูลพื้นฐานการปรับปรุง และ ตารางรายการสินค้า
 */
import React from 'react';
import { 
    TbAdjustments, TbSearch, TbUser, TbCalendar, TbFileText, 
    TbAlertCircle, TbTrendingUp, TbDeviceFloppy, TbPackage, 
    TbPlus, TbTrash, TbReceipt, TbInfoCircle 
} from 'react-icons/tb';
import { StickyFormHeader, ScrollToTop } from '../../../../../stock/components';
import { FormRow } from '../../shared/components/FormRow';

interface AdjustmentEntryProps {
    onBack: () => void;           // กลับไปหน้า List
    onSave: () => void;           // บันทึกข้อมูล
    onInquiry: () => void;        // เปิดหน้าต่างสอบถามประวัติ
    items: any[];                 // รายการสินค้าในตาราง
}

export const AdjustmentEntry: React.FC<AdjustmentEntryProps> = ({
    onBack,
    onSave,
    onInquiry,
    items
}) => {
    return (
        <div className="bg-[#f8fafc] min-h-screen font-sans">
            {/* Header ควบคุมการบันทึกและสถานะเอกสาร */}
            <StickyFormHeader 
                title="บันทึกการปรับปรุงสินค้า (Stock Adjustment)"
                icon={TbAdjustments}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ปรับปรุงสต๊อกสินค้า', onClick: onBack },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={onBack}
                onSave={onSave}
                onInquiry={onInquiry}
                onExit={onBack}
                onNew={() => {}} 
                recorderName="SP137 (แอดมิน)"
                recordDate="24 เม.ย. 2569"
                docNo="AJ-2404XXXX"
                docLabel="เลขที่ใบปรับปรุง"
                topOffset="top-[64px]"
            />

            <main className="max-w-[1600px] mx-auto p-10 space-y-10">
                {/* ส่วนข้อมูลพื้นฐาน (Header Info) และสรุปมูลค่า (Cockpit) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    <div className="lg:col-span-8">
                        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-12 relative overflow-hidden h-full">
                            <div className="flex items-center gap-4 mb-10">
                                <div className="w-1.5 h-6 bg-orange-600 rounded-full" />
                                <h3 className="text-xl font-black text-slate-800 tracking-tight uppercase">ข้อมูลพื้นฐานการปรับปรุง</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8">
                                <FormRow label="สาขาที่ทำรายการ" icon={TbSearch}>
                                    <input className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:border-orange-500 transition-all" value="01 (สำนักงานใหญ่)" readOnly />
                                </FormRow>
                                <FormRow label="พนักงานผู้รับผิดชอบ" icon={TbUser}>
                                    <input className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" defaultValue="C0151 (สาวิตรี มาลจบ)" />
                                </FormRow>
                                <FormRow label="วันที่ปรับปรุง" icon={TbCalendar}>
                                    <input type="date" className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" defaultValue="2026-04-24" />
                                </FormRow>
                                <FormRow label="อ้างอิงเอกสาร" icon={TbFileText}>
                                    <input className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all" placeholder="ระบุเลขที่เอกสารอ้างอิง (ถ้ามี)..." />
                                </FormRow>
                            </div>

                            {/* แถบแจ้งเตือนความปลอดภัยข้อมูล */}
                            <div className="mt-10 p-6 bg-amber-50 border border-amber-100 rounded-[2rem] flex items-start gap-4">
                                <div className="p-2.5 bg-white rounded-xl text-amber-500 shadow-sm border border-amber-50 shrink-0">
                                    <TbAlertCircle size={22} />
                                </div>
                                <p className="text-xs font-bold text-amber-700 leading-relaxed">
                                    การปรับปรุงยอดสต๊อกด้วยมือ (Manual Adjustment) จะมีผลต่อมูลค่าสต๊อกและการคำนวณยอดคงเหลือทันที กรุณาระบุเหตุผลในการปรับปรุงให้ชัดเจนเพื่อการตรวจสอบย้อนหลัง
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* ส่วนแสดงสรุปยอดสุทธิ (Cockpit Dashboard) */}
                    <div className="lg:col-span-4">
                        <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-slate-200 relative overflow-hidden h-full group">
                            <TbAdjustments className="absolute -right-6 -bottom-6 text-white/5 group-hover:scale-110 transition-transform duration-700" size={240} />
                            <div className="relative z-10 space-y-8">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-orange-500 border border-white/5 shadow-inner">
                                        <TbTrendingUp size={24} />
                                    </div>
                                    <h4 className="text-lg font-black tracking-tight uppercase">สรุปมูลค่าปรับยอด</h4>
                                </div>
                                <div className="space-y-6">
                                    <div className="flex justify-between items-end border-b border-white/10 pb-5">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">ยอดมูลค่าสุทธิ</span>
                                            <span className="text-4xl font-black text-emerald-400 tracking-tighter">฿542.03</span>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">จำนวนรายการ</span>
                                            <span className="text-xl font-black text-white">{items.length} รายการ</span>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between text-xs font-bold">
                                            <span className="text-slate-400">พนักงานบันทึก:</span>
                                            <span className="text-slate-200">SP137 (สมพร)</span>
                                        </div>
                                        <div className="flex items-center justify-between text-xs font-bold">
                                            <span className="text-slate-400">สถานะ:</span>
                                            <span className="px-3 py-1 bg-amber-400/10 text-amber-400 rounded-full text-[10px] uppercase tracking-widest">รอดำเนินการ</span>
                                        </div>
                                    </div>
                                    <div className="pt-4">
                                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5 flex items-center gap-3">
                                            <TbDeviceFloppy className="text-emerald-500" size={20} />
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Auto-Save Active</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ส่วนตารางรายการสินค้า (Items Table) */}
                <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-slate-900 p-8 flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            <div className="w-14 h-14 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center text-orange-500 shadow-inner">
                                <TbPackage size={32} />
                            </div>
                            <div>
                                <h4 className="text-xl font-black text-white uppercase tracking-tight">รายการสินค้าที่ปรับยอด</h4>
                                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1 italic">Stock Increment/Decrement List & Cost Calculation</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="relative group hidden md:block">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-orange-500 transition-colors" />
                                <input type="text" placeholder="ค้นหา Part No / ชื่อสินค้า..." className="pl-12 pr-6 py-3 bg-white/5 border border-white/10 rounded-2xl text-white text-sm font-bold outline-none focus:border-orange-500/50 w-72 transition-all" />
                            </div>
                            <button className="flex items-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl text-sm font-black hover:bg-orange-700 transition-all active:scale-95 shadow-xl shadow-orange-900/20 group">
                                <TbPlus size={20} className="group-hover:rotate-90 transition-transform" /> เพิ่มรายการ (F2)
                            </button>
                        </div>
                    </div>

                    <div className="p-10">
                        <div className="overflow-x-auto border border-slate-100 rounded-[2.5rem] shadow-inner bg-slate-50/20">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="bg-slate-800 text-white text-[10px] font-black uppercase tracking-[0.2em] border-b border-white/5">
                                        <th className="px-8 py-6 w-24 text-center">ลำดับ</th>
                                        <th className="px-8 py-6 text-left border-r border-white/5">รหัสสินค้า / รายการ</th>
                                        <th className="px-8 py-6 text-center border-r border-white/5">จำนวนปรับ (+/-)</th>
                                        <th className="px-8 py-6 text-right border-r border-white/5">ต้นทุน/หน่วย</th>
                                        <th className="px-8 py-6 text-right border-r border-white/5">มูลค่ารวม</th>
                                        <th className="px-8 py-6 w-28 text-center">จัดการ</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white/50">
                                    {items.map((item, idx) => (
                                        <tr key={item.id} className="border-b border-slate-100 group hover:bg-orange-50/40 transition-all">
                                            <td className="px-8 py-10 text-center text-slate-300 font-black">{idx + 1}</td>
                                            <td className="px-8 py-10 border-r border-slate-100">
                                                <div className="flex gap-2 items-center">
                                                    <span className="text-orange-600 font-black tracking-tight text-base">{item.code}</span>
                                                    <TbSearch className="text-slate-300 group-hover:text-orange-400 cursor-pointer" />
                                                </div>
                                                <p className="text-[11px] font-black text-slate-400 mt-1 uppercase tracking-tight">{item.name}</p>
                                            </td>
                                            <td className="px-8 py-10 text-center border-r border-slate-100">
                                                <div className="flex items-center justify-center gap-3">
                                                    <input type="text" defaultValue={item.qty.toFixed(2)} className="w-24 px-4 py-3 bg-orange-50/50 border border-orange-100 rounded-xl text-center text-orange-600 font-black text-lg outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 transition-all shadow-inner" />
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.unit}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-10 text-right border-r border-slate-100 text-slate-400 font-black">{item.cost.toLocaleString()}</td>
                                            <td className="px-8 py-10 text-right border-r border-slate-100 text-slate-900 font-black text-lg">{item.total.toLocaleString()}</td>
                                            <td className="px-8 py-10 text-center">
                                                <button className="w-12 h-12 flex items-center justify-center text-slate-200 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all active:scale-90 mx-auto">
                                                    <TbTrash size={24} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {[...Array(2)].map((_, i) => (
                                        <tr key={i} className="border-b border-slate-50 h-28">
                                            <td className="px-8 text-center text-slate-100 font-black">{items.length + i + 1}</td>
                                            <td className="px-8 border-r border-slate-50"></td>
                                            <td className="px-8 border-r border-slate-50"></td>
                                            <td className="px-8 border-r border-slate-50"></td>
                                            <td className="px-8 border-r border-slate-50"></td>
                                            <td className="px-8 text-center"></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* ช่องระบุเหตุผลการปรับปรุง (Reasoning Textarea) */}
                        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
                             <div className="lg:col-span-12">
                                <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-xl relative overflow-hidden group">
                                    <TbFileText className="absolute -right-4 -bottom-4 text-white/5 group-hover:scale-110 transition-transform duration-700" size={160} />
                                    <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-8">
                                        <div className="flex items-center gap-4 shrink-0">
                                            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-orange-500 border border-white/5">
                                                <TbReceipt size={24} />
                                            </div>
                                            <h4 className="text-lg font-black tracking-tight uppercase whitespace-nowrap">เหตุผลการปรับปรุงยอด</h4>
                                        </div>
                                        <textarea 
                                            className="flex-1 w-full h-24 px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold text-white placeholder:text-slate-600 outline-none focus:ring-4 focus:ring-orange-500/20 focus:border-orange-500/40 transition-all resize-none shadow-inner"
                                            placeholder="ระบุสาเหตุหรือรายละเอียดการปรับปรุงยอดสต๊อกในครั้งนี้..."
                                        />
                                    </div>
                                </div>
                             </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-4 opacity-30 py-4">
                    <TbInfoCircle className="text-slate-400" size={20} />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Premium Stock Adjustment Module • Sunshine System V4</p>
                </div>
            </main>
            <ScrollToTop />
        </div>
    );
};
