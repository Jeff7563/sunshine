/**
 * ส่วนหน้าจอสำหรับบันทึกข้อมูล (Entry/Form View)
 * ประกอบด้วย Header, ระบบ Tab, ฟอร์มกรอกข้อมูล และ ส่วนสรุปยอดเงิน
 */
import React from 'react';
import { 
    TbTruckReturn, TbFileText, TbPackage, TbBuildingStore, TbUser, TbReceipt, TbNote, TbSearch, TbPlus
} from 'react-icons/tb';
import { StickyFormHeader, ScrollToTop } from '../../../../../stock/components';
import { FormRow, InputNew } from './FormElements';

interface ReturnVendorEntryProps {
    onBack: () => void;              // กลับไปหน้า List
    onSave: () => void;              // บันทึกข้อมูล
    onNew: () => void;               // เริ่มรายการใหม่
    onInquiry: () => void;           // เปิดหน้าต่างสอบถามประวัติ
    activeTab: 'info' | 'items';     // Tab ที่กำลังเลือก
    setActiveTab: (val: 'info' | 'items') => void;
    selectedBranch: string;          // สาขาที่เลือก
    setShowBranchModal: (val: boolean) => void;
    selectedEmployee: string;        // พนักงานที่เลือก
    setSelectedEmployee: (val: string) => void;
    setShowEmployeeModal: (val: boolean) => void;
    selectedSupplier: string;        // ผู้จำหน่ายที่เลือก
    setSelectedSupplier: (val: string) => void;
    setShowSupplierModal: (val: boolean) => void;
    vatMode: 'include' | 'exclude';  // รูปแบบภาษี
    setVatMode: (val: 'include' | 'exclude') => void;
    items: any[];                    // รายการสินค้าในตาราง
}

export const ReturnVendorEntry: React.FC<ReturnVendorEntryProps> = ({
    onBack,
    onSave,
    onNew,
    onInquiry,
    activeTab,
    setActiveTab,
    selectedBranch,
    setShowBranchModal,
    selectedEmployee,
    setSelectedEmployee,
    setShowEmployeeModal,
    selectedSupplier,
    setSelectedSupplier,
    setShowSupplierModal,
    vatMode,
    setVatMode,
    items
}) => {
    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans text-slate-800">
            {/* Header ที่ติดขอบบน (Sticky) สำหรับควบคุมการทำงานหลัก */}
            <StickyFormHeader 
                title="บันทึกส่งของคืนผู้จำหน่าย"
                icon={TbTruckReturn}
                onBack={onBack}
                onSave={onSave}
                onExit={onBack}
                onNew={onNew}
                onInquiry={onInquiry}
                recorderName="SP137 (แอดมิน)"
                recordDate="30 เม.ย. 2569 07:00"
                docNo="01R2-150300002"
                docLabel="เลขที่ใบส่งคืน"
                topOffset="top-[64px]"
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ส่งคืนผู้จำหน่าย', onClick: onBack },
                    { label: 'ส่งคืนผู้จำหน่าย', active: true }
                ]}
            />

            {/* ส่วนสลับ Tab ระหว่าง 'ข้อมูลเอกสาร' และ 'รายการสินค้า' */}
            <div className="flex gap-8 px-14 border-b border-slate-200 bg-white shadow-sm">
                {[
                    { id: 'info', label: 'ใบส่งคืนผู้จำหน่าย', icon: TbFileText },
                    { id: 'items', label: 'รายการสินค้าที่ส่งคืน', icon: TbPackage }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => {
                            setActiveTab(tab.id as any);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${activeTab === tab.id ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                    >
                        <tab.icon size={20} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* เนื้อหาหลักภายในหน้าบันทึก */}
            <main className="flex-1 p-10 overflow-auto">
                <div className="max-w-[1600px] mx-auto">
                    {activeTab === 'info' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                            
                            {/* ส่วนซ้าย: ข้อมูลเอกสารและผู้จำหน่าย */}
                            <div className="lg:col-span-8 flex flex-col gap-8">
                                <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden p-12 relative">
                                    <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                                        <TbTruckReturn size={160} />
                                    </div>
                                    
                                    <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                                        <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                                            <TbFileText size={32} />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">บันทึกข้อมูลเอกสารส่งคืน</h2>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">Return Header Information & Vendor Details</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                                        <FormRow label="สาขาที่ส่งคืน">
                                            <InputNew 
                                                value={selectedBranch === '01' ? '01 - สำนักงานใหญ่' : selectedBranch === '02' ? '02 - สาขาบางแค' : '03 - สาขารังสิต'} 
                                                readOnly 
                                                actionIcon={TbBuildingStore} 
                                                onAction={() => setShowBranchModal(true)} 
                                            />
                                        </FormRow>
                                        <FormRow label="วันที่ส่งคืน">
                                            <InputNew type="date" />
                                        </FormRow>
                                        <FormRow label="เลขที่ Invoice">
                                            <InputNew placeholder="ระบุเลขที่ Invoice..." />
                                        </FormRow>
                                        <FormRow label="อ้างถึงใบกำกับ">
                                            <InputNew placeholder="ระบุเลขที่ใบกำกับ..." />
                                        </FormRow>
                                        <FormRow label="วันที่ Invoice">
                                            <InputNew type="date" />
                                        </FormRow>
                                        <FormRow label="เลขที่ใบลดหนี้">
                                            <InputNew placeholder="ระบุเลขที่ใบลดหนี้..." />
                                        </FormRow>
                                    </div>

                                    <div className="mt-12 pt-10 border-t border-slate-50 grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                                        <FormRow label="ผู้ส่งคืนสินค้า">
                                            <InputNew 
                                                placeholder="ค้นหาชื่อพนักงาน..." 
                                                value={selectedEmployee} 
                                                onChange={(e: any) => setSelectedEmployee(e.target.value)}
                                                actionIcon={TbUser}
                                                onAction={() => setShowEmployeeModal(true)}
                                            />
                                        </FormRow>
                                        <FormRow label="รหัสผู้จำหน่าย">
                                            <InputNew 
                                                placeholder="ค้นหาผู้จำหน่าย..." 
                                                value={selectedSupplier}
                                                onChange={(e: any) => setSelectedSupplier(e.target.value)}
                                                actionIcon={TbSearch}
                                                onAction={() => setShowSupplierModal(true)}
                                            />
                                        </FormRow>
                                    </div>

                                    <div className="mt-8 relative z-10">
                                        <FormRow label="หมายเหตุ">
                                            <textarea className="w-full h-32 px-6 py-4 bg-slate-50/50 border border-slate-100 rounded-2xl text-sm font-medium text-slate-600 placeholder:text-slate-300 outline-none focus:bg-white focus:border-orange-500 transition-all resize-none" placeholder="ระบุหมายเหตุการส่งคืนสินค้า..." />
                                        </FormRow>
                                    </div>
                                </div>
                            </div>

                            {/* ส่วนขวา: สรุปยอดเงินและภาษี (VAT) */}
                            <div className="lg:col-span-4 flex flex-col gap-8">
                                <div className="bg-slate-900 rounded-[40px] p-10 text-white shadow-2xl relative overflow-hidden group">
                                    <TbReceipt className="absolute -right-8 -bottom-8 text-white/5 group-hover:scale-110 transition-transform duration-700" size={240} />
                                    
                                    <div className="relative z-10 space-y-8">
                                        <div className="flex items-center justify-between border-b border-white/10 pb-6">
                                            <h3 className="text-lg font-bold tracking-tight uppercase">สรุปยอดเงิน</h3>
                                            <span className="px-4 py-1 bg-orange-500/10 text-orange-400 rounded-full text-[10px] font-bold uppercase tracking-widest border border-orange-500/20">Tax Summary</span>
                                        </div>

                                        <div className="space-y-5">
                                            <div className="flex justify-between items-center">
                                                <span className="text-slate-400 text-sm font-medium uppercase tracking-wider">ยอดรวมสินค้า</span>
                                                <span className="text-xl font-bold">1,920.00</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-slate-400 text-sm font-medium uppercase tracking-wider">ภาษีมูลค่าเพิ่ม</span>
                                                    <select 
                                                        className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-[10px] font-bold outline-none focus:border-orange-500"
                                                        value={vatMode}
                                                        onChange={(e) => setVatMode(e.target.value as any)}
                                                    >
                                                        <option value="exclude" className="bg-slate-800">แยกนอก (7%)</option>
                                                        <option value="include" className="bg-slate-800">รวมใน (7%)</option>
                                                    </select>
                                                </div>
                                                <span className="text-xl font-bold text-orange-400">134.40</span>
                                            </div>
                                            <div className="pt-6 border-t border-white/10 flex justify-between items-end">
                                                <div className="flex flex-col">
                                                    <span className="text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-1">ยอดสุทธิ (Total)</span>
                                                    <span className="text-4xl font-black text-white tracking-tighter">2,054.40</span>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-[10px] font-bold text-slate-500 block mb-1">บาท (THB)</span>
                                                    <div className="w-12 h-1 bg-emerald-500 rounded-full" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* ส่วนข้อมูลระบบ */}
                                <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm p-10 flex flex-col gap-6">
                                    <div className="flex items-center gap-3 text-slate-400">
                                        <TbNote size={20} />
                                        <span className="text-[10px] font-black uppercase tracking-widest">System Information</span>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex flex-col gap-1">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">สถานะเอกสาร</span>
                                            <span className="text-sm font-bold text-emerald-600 flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                                พร้อมส่งคืน (Ready)
                                            </span>
                                        </div>
                                        <div className="flex flex-col gap-1">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">บันทึกโดย</span>
                                            <span className="text-sm font-bold text-slate-700">SP137 (แอดมินระบบ)</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* รายการสินค้า (Items Table) */
                        <div className="bg-white rounded-[40px] border border-slate-200 p-24 text-center shadow-sm">
                            <TbPackage size={100} className="mx-auto text-slate-100 mb-6" />
                            <h3 className="text-2xl font-bold text-slate-800 mb-2 tracking-tight">รายการสินค้าที่ส่งคืน</h3>
                            <p className="text-sm font-bold text-slate-400 max-w-sm mx-auto italic leading-relaxed">ระบบจัดการรายการสินค้าอะไหล่และของแถมที่ส่งคืนผู้จำหน่าย เพื่อลดหนี้และปรับปรุงยอดสต็อก</p>
                            
                            <div className="mt-12 overflow-hidden border border-slate-50 rounded-[32px] shadow-inner bg-slate-50/20">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest">
                                        <tr>
                                            <th className="px-6 py-5 text-center w-16">#</th>
                                            <th className="px-6 py-5">รหัส / รายการสินค้า</th>
                                            <th className="px-6 py-5 text-center">จำนวน</th>
                                            <th className="px-6 py-5 text-right">ราคา/หน่วย</th>
                                            <th className="px-6 py-5 text-right">ส่วนลด</th>
                                            <th className="px-6 py-5 text-right">ยอดรวม</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700">
                                        {items.map((item, idx) => (
                                            <tr key={item.id} className="border-b border-slate-50 hover:bg-white transition-colors group">
                                                <td className="px-6 py-6 text-center text-slate-300">{idx + 1}</td>
                                                <td className="px-6 py-6">
                                                    <div className="text-orange-600 font-bold">{item.code}</div>
                                                    <div className="text-xs text-slate-400 mt-1 font-medium">{item.name}</div>
                                                </td>
                                                <td className="px-6 py-6 text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <span className="text-lg">{item.qty}</span>
                                                        <span className="text-[10px] text-slate-400 uppercase tracking-widest">{item.unit}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-6 text-right font-medium">{item.price.toLocaleString()}</td>
                                                <td className="px-6 py-6 text-right font-medium text-rose-500">{item.discount > 0 ? `-${item.discount.toLocaleString()}` : '-'}</td>
                                                <td className="px-6 py-6 text-right font-black text-slate-900">{item.total.toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="mt-12 flex justify-center">
                                <button className="flex items-center gap-3 px-10 py-4 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95 group">
                                    <TbPlus size={22} className="group-hover:rotate-90 transition-transform duration-300" /> 
                                    เพิ่มรายการสินค้า
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <ScrollToTop />
        </div>
    );
};
