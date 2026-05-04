/**
 * หน้า "บันทึกส่งของคืนผู้จำหน่าย" (Premiums Return to Vendor)
 * ทำหน้าที่:
 * 1. บันทึกการส่งคืนสินค้าพรีเมียมหรืออะไหล่ให้กับผู้จำหน่าย (Vendor)
 * 2. อ้างอิงจากใบกำกับภาษี หรือ Invoice เดิม
 * 3. จัดการใบลดหนี้ (Credit Note) และคำนวณภาษีมูลค่าเพิ่ม (VAT)
 */
import React, { useState } from 'react';
import { 
    TbSearch, TbPlus, TbTrash, TbDeviceFloppy, 
    TbX, TbPrinter, TbArrowBackUp, TbCalendar,
    TbUser, TbFileText, TbTruckReturn, TbPackage,
    TbReceipt, TbNote, TbBuildingStore
} from 'react-icons/tb';
import Swal from 'sweetalert2';

const PremiumsReturnVendorPage: React.FC = () => {
    // Navigation & State
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');
    const [vatMode, setVatMode] = useState<'include' | 'exclude'>('exclude');

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก',
            text: 'คุณต้องการบันทึกใบส่งคืนผู้จำหน่ายฉบับนี้ใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'ตกลง',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({
                    title: 'สำเร็จ!',
                    text: 'บันทึกข้อมูลเรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: '#ea580c',
                });
            }
        });
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 font-sans text-slate-800">
            {/* Header Area */}
            <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
                        <TbTruckReturn size={24} />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900">บันทึกส่งของคืนผู้จำหน่าย</h1>
                        <p className="text-xs text-slate-500 font-medium">Purchase Return to Vendor Management</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors border border-slate-200">
                        <TbPrinter size={16} />
                        พิมพ์ใบส่งคืน
                    </button>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="px-6 mt-4">
                <div className="flex gap-1 p-1 bg-slate-200/50 rounded-xl w-fit">
                    <button 
                        onClick={() => setActiveTab('info')}
                        className={`px-6 py-2 text-sm font-bold rounded-lg transition-all flex items-center gap-2 ${activeTab === 'info' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}
                    >
                        <TbFileText size={18} />
                        ใบส่งคืนผู้จำหน่าย
                    </button>
                    <button 
                        onClick={() => setActiveTab('items')}
                        className={`px-6 py-2 text-sm font-bold rounded-lg transition-all flex items-center gap-2 ${activeTab === 'items' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:bg-slate-200'}`}
                    >
                        <TbPackage size={18} />
                        รายการสินค้าที่ส่งคืน
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-auto p-6 pt-4">
                {activeTab === 'info' ? (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Column 1 */}
                                <div className="space-y-4">
                                    <div className="group">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block ml-1">สาขาที่ส่งคืน</label>
                                        <div className="relative">
                                            <input type="text" className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm font-semibold" placeholder="ค้นหาสาขา..." defaultValue="01" />
                                            <TbBuildingStore className="absolute left-3 top-2.5 text-slate-400" size={18} />
                                        </div>
                                    </div>
                                    <div className="group">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block ml-1">เลขที่ Invoice</label>
                                        <div className="relative">
                                            <input type="text" className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm font-semibold" placeholder="ระบุเลขที่ Invoice..." />
                                            <TbReceipt className="absolute left-3 top-2.5 text-slate-400" size={18} />
                                        </div>
                                    </div>
                                    <div className="group">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block ml-1">วันที่ Invoice</label>
                                        <div className="relative">
                                            <input type="date" className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm font-semibold" />
                                            <TbCalendar className="absolute left-3 top-2.5 text-slate-400" size={18} />
                                        </div>
                                    </div>
                                    <div className="group">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block ml-1">รหัสพนักงาน</label>
                                        <div className="relative">
                                            <input type="text" className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm font-semibold" placeholder="ค้นหาพนักงาน..." />
                                            <TbUser className="absolute left-3 top-2.5 text-slate-400" size={18} />
                                        </div>
                                    </div>
                                    <div className="group">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block ml-1">วันครบดีล</label>
                                        <div className="relative">
                                            <input type="date" className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm font-semibold" />
                                            <TbCalendar className="absolute left-3 top-2.5 text-slate-400" size={18} />
                                        </div>
                                    </div>
                                </div>

                                {/* Column 2 */}
                                <div className="space-y-4">
                                    <div className="group">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block ml-1 text-orange-600">วันที่คืนสินค้า</label>
                                        <div className="relative">
                                            <input type="date" className="w-full pl-9 pr-4 py-2 bg-orange-50/50 border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm font-black text-orange-700" />
                                            <TbCalendar className="absolute left-3 top-2.5 text-orange-500" size={18} />
                                        </div>
                                    </div>
                                    <div className="group">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block ml-1">อ้างถึงใบกำกับ</label>
                                        <div className="relative">
                                            <input type="text" className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm font-semibold" placeholder="ระบุเลขที่ใบกำกับ..." />
                                            <TbFileText className="absolute left-3 top-2.5 text-slate-400" size={18} />
                                        </div>
                                    </div>
                                    <div className="group">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block ml-1">รหัสเจ้าหนี้</label>
                                        <div className="relative">
                                            <input type="text" className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm font-semibold" placeholder="เลือกเจ้าหนี้..." />
                                            <TbUser className="absolute left-3 top-2.5 text-slate-400" size={18} />
                                        </div>
                                    </div>
                                    <div className="group">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block ml-1">เลขที่ใบลดหนี้ (CN)</label>
                                        <div className="relative">
                                            <input type="text" className="w-full pl-9 pr-4 py-2 bg-blue-50 border border-blue-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm font-bold text-blue-700" placeholder="Auto Generate หรือระบุเอง..." />
                                            <TbFileText className="absolute left-3 top-2.5 text-blue-400" size={18} />
                                        </div>
                                    </div>
                                </div>

                                {/* Column 3 */}
                                <div className="space-y-4">
                                    <div className="group">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block ml-1">เลขที่ใบส่งคืน</label>
                                        <div className="relative">
                                            <input type="text" className="w-full px-4 py-2 bg-slate-100 border border-slate-200 rounded-lg text-sm font-black text-slate-700" defaultValue="01R2-150300002" readOnly />
                                        </div>
                                    </div>
                                    <div className="group">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block ml-1">วันที่ใบกำกับ</label>
                                        <div className="relative">
                                            <input type="date" className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm font-semibold" />
                                            <TbCalendar className="absolute left-3 top-2.5 text-slate-400" size={18} />
                                        </div>
                                    </div>
                                    <div className="group">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block ml-1">อัตราภาษี (%)</label>
                                        <div className="relative">
                                            <input type="number" className="w-full pl-9 pr-12 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm font-semibold text-right" defaultValue="7.00" />
                                            <span className="absolute left-3 top-2.5 text-slate-400 text-sm font-bold">%</span>
                                            <span className="absolute right-3 top-2.5 text-slate-400 text-[10px] font-bold">VAT</span>
                                        </div>
                                    </div>
                                    <div className="group">
                                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block ml-1 text-blue-600">วันที่ใบลดหนี้</label>
                                        <div className="relative">
                                            <input type="date" className="w-full pl-9 pr-4 py-2 bg-blue-50/50 border border-blue-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm font-semibold" />
                                            <TbCalendar className="absolute left-3 top-2.5 text-blue-400" size={18} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Bottom Fields (Reason & VAT Mode) */}
                            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col md:flex-row gap-8">
                                <div className="flex-1">
                                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 block ml-1">สาเหตุการส่งคืน</label>
                                    <div className="relative">
                                        <textarea 
                                            rows={4} 
                                            className="w-full pl-9 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-sm font-medium leading-relaxed" 
                                            placeholder="ระบุสาเหตุการส่งคืนสินค้า เช่น สินค้าชำรุด, สั่งรหัสผิด ฯลฯ"
                                        ></textarea>
                                        <TbNote className="absolute left-3 top-3.5 text-slate-400" size={20} />
                                    </div>
                                </div>
                                <div className="w-full md:w-72">
                                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 block ml-1 text-center md:text-left">ป้อนจำนวนเงินแบบ</label>
                                    <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl flex flex-col gap-2">
                                        <button 
                                            onClick={() => setVatMode('include')}
                                            className={`flex items-center justify-between px-4 py-3 rounded-lg border transition-all ${vatMode === 'include' ? 'bg-white border-orange-500 text-orange-700 shadow-sm ring-1 ring-orange-500' : 'bg-transparent border-transparent text-slate-500 hover:bg-white/50'}`}
                                        >
                                            <span className="text-sm font-bold">รวม VAT</span>
                                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${vatMode === 'include' ? 'border-orange-500 bg-orange-500' : 'border-slate-300'}`}>
                                                {vatMode === 'include' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                            </div>
                                        </button>
                                        <button 
                                            onClick={() => setVatMode('exclude')}
                                            className={`flex items-center justify-between px-4 py-3 rounded-lg border transition-all ${vatMode === 'exclude' ? 'bg-white border-orange-500 text-orange-700 shadow-sm ring-1 ring-orange-500' : 'bg-transparent border-transparent text-slate-500 hover:bg-white/50'}`}
                                        >
                                            <span className="text-sm font-bold">แยก VAT</span>
                                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${vatMode === 'exclude' ? 'border-orange-500 bg-orange-500' : 'border-slate-300'}`}>
                                                {vatMode === 'exclude' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center">
                        <div className="mx-auto w-24 h-24 bg-slate-100 text-slate-300 rounded-full flex items-center justify-center mb-4">
                            <TbPackage size={48} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">ยังไม่มีรายการสินค้า</h3>
                        <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">กดปุ่ม "เพิ่ม" ที่แถบเมนูด้านล่าง เพื่อเริ่มใส่รายการสินค้าที่ต้องการส่งคืน</p>
                        <button className="mt-6 px-6 py-2 bg-orange-600 text-white rounded-lg text-sm font-bold hover:bg-orange-700 transition-all flex items-center gap-2 mx-auto">
                            <TbPlus size={18} />
                            เพิ่มรายการสินค้า
                        </button>
                    </div>
                )}
            </div>

            {/* Bottom Sticky Action Bar */}
            <div className="bg-white border-t border-slate-200 px-6 py-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                <div className="flex flex-wrap items-center justify-center md:justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <button className="p-2.5 text-slate-500 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all border border-slate-200" title="พิมพ์">
                            <TbPrinter size={22} />
                        </button>
                    </div>

                    <div className="flex items-center gap-2">
                        <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-800 text-white rounded-xl text-sm font-bold hover:bg-slate-900 transition-all shadow-sm">
                            <TbPlus size={18} />
                            เพิ่ม
                        </button>
                        <button className="flex items-center gap-2 px-6 py-2.5 bg-white text-rose-600 border border-rose-100 rounded-xl text-sm font-bold hover:bg-rose-50 transition-all shadow-sm">
                            <TbTrash size={18} />
                            ลบ
                        </button>
                        <button className="flex items-center gap-2 px-6 py-2.5 bg-white text-blue-600 border border-blue-100 rounded-xl text-sm font-bold hover:bg-blue-50 transition-all shadow-sm">
                            <TbSearch size={18} />
                            สอบถาม
                        </button>
                        <div className="h-8 w-px bg-slate-200 mx-2"></div>
                        <button 
                            onClick={handleSave}
                            className="flex items-center gap-2 px-8 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-bold hover:bg-orange-700 transition-all shadow-md shadow-orange-200"
                        >
                            <TbDeviceFloppy size={18} />
                            บันทึก
                        </button>
                        <button className="flex items-center gap-2 px-6 py-2.5 bg-white text-slate-500 border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-100 transition-all">
                            <TbX size={18} />
                            ยกเลิก
                        </button>
                        <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all border border-slate-200">
                            <TbArrowBackUp size={18} />
                            ออก
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PremiumsReturnVendorPage;
