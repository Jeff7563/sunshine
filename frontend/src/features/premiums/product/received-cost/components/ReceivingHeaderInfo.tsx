/**
 * คอมโพเนนต์: ข้อมูลส่วนหัวสำหรับการรับสินค้าลดต้นทุน (Receiving Header Info)
 * หน้าฟอร์มให้กรอกรายละเอียดใบรับสินค้าและอ้างอิง P/O
 */
import React from 'react';
import { TbFileText, TbFolder, TbUser, TbSearch, TbReceipt, TbBox } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface ReceivingHeaderInfoProps {
    onLookupBranch: () => void;
    onLookupEmployee: () => void;
    onLookupSupplier: () => void;
    onLookupPO: () => void;
    onLookupWarehouse: () => void;
}

const ReceivingHeaderInfo: React.FC<ReceivingHeaderInfoProps> = ({
    onLookupBranch,
    onLookupEmployee,
    onLookupSupplier,
    onLookupPO,
    onLookupWarehouse
}) => {
    return (
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-10 space-y-10 relative overflow-hidden">
            {/* Header inside card */}
            <div className="flex items-start gap-6 relative z-10">
                <div className="p-4 bg-primary-50 rounded-[1.5rem] border border-primary-100 text-primary-500 shadow-inner">
                    <TbFileText size={32} />
                </div>
                <div className="flex flex-col gap-1 mt-1">
                    <SectionTitle className="text-2xl font-black text-gray-900 tracking-tight leading-none">บันทึกข้อมูลเอกสารรับสินค้า</SectionTitle>
                    <span className="text-[10px] font-black text-primary-400 uppercase tracking-[0.2em]">Header Information & Vendor Data</span>
                </div>
            </div>

            {/* Form Grid */}
            <div className="grid grid-cols-2 gap-x-12 gap-y-6 relative z-10">
                {/* Left Column Fields */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between gap-4 group">
                        <label className="text-sm font-medium text-gray-400 uppercase tracking-wider shrink-0 w-32">สาขาที่รับสินค้า</label>
                        <div className="relative flex-1">
                            <input className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-base font-normal text-gray-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all" value="RT" readOnly />
                            <div className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary-500 text-white rounded-xl shadow-lg shadow-primary-200 cursor-pointer hover:bg-primary-600 active:scale-95 transition-all" onClick={onLookupBranch}>
                                <TbFolder size={18} />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 group">
                        <label className="text-sm font-medium text-gray-400 uppercase tracking-wider shrink-0 w-32">พนักงานรับ</label>
                        <div className="relative flex-1">
                            <input className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-base font-normal text-gray-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all" value="SP137" readOnly />
                            <div className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary-500 text-white rounded-xl shadow-lg shadow-primary-200 cursor-pointer hover:bg-primary-600 active:scale-95 transition-all" onClick={onLookupEmployee}>
                                <TbUser size={18} />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 group">
                        <label className="text-sm font-medium text-gray-400 uppercase tracking-wider shrink-0 w-32">ชื่อคลังที่เก็บ</label>
                        <div className="relative flex-1">
                            <input className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-base font-normal text-gray-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all" value="คลังหน้าร้าน (Main)" readOnly />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 group">
                        <label className="text-sm font-medium text-gray-400 uppercase tracking-wider shrink-0 w-32">เลขที่ใบกำกับ</label>
                        <div className="relative flex-1">
                            <input className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl text-base font-normal text-gray-700 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all" placeholder="ระบุเลขที่ใบกำกับภาษี..." />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 group">
                        <label className="text-sm font-medium text-gray-400 uppercase tracking-wider shrink-0 w-32">% ส่วนลด</label>
                        <div className="relative flex-1">
                            <input className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl text-base font-normal text-gray-700 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all" value="0" />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 group">
                        <label className="text-sm font-medium text-gray-400 uppercase tracking-wider shrink-0 w-32">รหัสเจ้าหนี้</label>
                        <div className="relative flex-1 flex gap-2">
                            <input className="flex-1 px-4 py-3 bg-white border border-gray-100 rounded-2xl text-base font-normal text-gray-700 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all" placeholder="เลือกเจ้าหนี้..." />
                            <button className="p-3 bg-primary-500 text-white rounded-2xl shadow-lg shadow-primary-200 hover:bg-primary-600 transition-all active:scale-95" onClick={onLookupSupplier}>
                                <TbSearch size={22} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column Fields */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between gap-4 group">
                        <label className="text-sm font-medium text-gray-400 uppercase tracking-wider shrink-0 w-32">เลขที่ P/O</label>
                        <div className="relative flex-1">
                            <input className="w-full pl-4 pr-12 py-3 bg-white border border-gray-100 rounded-2xl text-base font-normal text-gray-700 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all" placeholder="ระบุเลขที่ใบสั่งซื้อ..." />
                            <div className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary-500 text-white rounded-xl shadow-lg shadow-primary-200 cursor-pointer hover:bg-primary-600 active:scale-95 transition-all" onClick={onLookupPO}>
                                <TbReceipt size={18} />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 group">
                        <label className="text-sm font-medium text-gray-400 uppercase tracking-wider shrink-0 w-32">รหัสคลัง</label>
                        <div className="relative flex-1">
                            <input className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-base font-normal text-gray-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all" value="RT" readOnly />
                            <div className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary-500 text-white rounded-xl shadow-lg shadow-primary-200 cursor-pointer hover:bg-primary-600 active:scale-95 transition-all" onClick={onLookupWarehouse}>
                                <TbBox size={18} />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 group">
                        <label className="text-sm font-medium text-gray-400 uppercase tracking-wider shrink-0 w-32">เลขที่ใบส่งของ</label>
                        <div className="relative flex-1">
                            <input className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl text-base font-normal text-gray-700 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all" placeholder="ระบุเลขที่ใบส่งสินค้า..." />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 group">
                        <label className="text-sm font-medium text-gray-400 uppercase tracking-wider shrink-0 w-32">เครดิต (วัน)</label>
                        <div className="relative flex-1">
                            <input className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl text-base font-normal text-gray-700 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all" value="0" />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 group">
                        <label className="text-sm font-medium text-gray-400 uppercase tracking-wider shrink-0 w-32">วันที่รับสินค้า</label>
                        <div className="relative flex-1">
                            <input type="date" className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl text-base font-normal text-gray-700 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all" defaultValue="2026-05-12" />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 group">
                        <label className="text-sm font-medium text-gray-400 uppercase tracking-wider shrink-0 w-32">บริษัท</label>
                        <div className="relative flex-1">
                            <input className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-base font-normal text-gray-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all" value="-" readOnly />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReceivingHeaderInfo;
