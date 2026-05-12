/**
 * หน้า "บันทึกต้นทุนสินค้ารับเข้า" (Premiums Received Cost Page) - V4 Standard
 * ทำหน้าที่จัดการข้อมูลเอกสารการรับสินค้าพรีเมียมและอะไหล่เข้าสต็อก
 */
import React, { useState } from 'react';
import { 
    TbBox, 
    TbUser, 
    TbFileText, 
    TbTruck, 
    TbCreditCard, 
    TbReceipt, 
    TbPercentage, 
    TbFolder,
    TbInfoCircle,
    TbSearch
} from 'react-icons/tb';
import { StickyFormHeader } from '@/features/stock/components';

interface PremiumsReceivedCostPageProps {
    onBack?: () => void;
}

const PremiumsReceivedCostPage: React.FC<PremiumsReceivedCostPageProps> = ({ onBack }) => {
    const [activeTab, setActiveTab] = useState('receiving');
    const [paymentType, setPaymentType] = useState('credit');
    const [vatType, setVatType] = useState('exclude');

    const handleSave = () => {
        // Implementation for saving data
    };

    return (
        <div className="min-h-screen bg-slate-50/50 -mt-6 -mx-6 animate-in fade-in slide-in-from-bottom-4 duration-700 flex flex-col">
            {/* V4 Standard Sticky Header */}
            <StickyFormHeader
                title="บันทึกรับสินค้าเข้าสต็อก"
                icon={TbTruck}
                breadcrumbs={[
                    { label: 'พรีเมียม' },
                    { label: 'รับสินค้า' },
                    { label: 'บันทึกรับเข้าสต็อก', active: true }
                ]}
                onBack={() => onBack ? onBack() : window.history.back()}
                onSave={handleSave}
                onExit={() => onBack ? onBack() : window.history.back()}
                onNew={() => {}}
                onInquiry={() => {}}
                recorderName="SP137 (แอดมิน)"
                recordDate="12/5/2569 13:37:35"
                docNo="--"
                docLabel="เลขที่เอกสารรับ"
            />

            {/* Sub-Navigation Tabs */}
            <div className="bg-white border-b border-gray-100 px-8 py-1 flex items-center gap-8 shadow-sm relative z-10">
                <button 
                    onClick={() => setActiveTab('receiving')}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-black transition-all relative ${activeTab === 'receiving' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    <TbTruck size={18} />
                    <span>รับสินค้าเข้าสต็อก</span>
                    {activeTab === 'receiving' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-t-full" />}
                </button>
                <button 
                    onClick={() => setActiveTab('items')}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-black transition-all relative ${activeTab === 'items' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    <TbBox size={18} />
                    <span>รายการสินค้า</span>
                    {activeTab === 'items' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-t-full" />}
                </button>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 p-8 overflow-y-auto">
                <div className="max-w-[1600px] mx-auto grid grid-cols-12 gap-8 pb-12">
                    
                    {/* Left Panel: Header Information & Vendor Data */}
                    <div className="col-span-12 lg:col-span-8 space-y-6">
                        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-10 space-y-10 relative overflow-hidden">
                            {/* Header inside card */}
                            <div className="flex items-start gap-6 relative z-10">
                                <div className="p-4 bg-orange-50 rounded-[1.5rem] border border-orange-100 text-orange-500 shadow-inner">
                                    <TbFileText size={32} />
                                </div>
                                <div className="flex flex-col gap-1 mt-1">
                                    <h2 className="text-2xl font-black text-gray-900 tracking-tight leading-none">บันทึกข้อมูลเอกสารรับสินค้า</h2>
                                    <span className="text-[10px] font-black text-orange-400 uppercase tracking-[0.2em]">Header Information & Vendor Data</span>
                                </div>
                            </div>

                            {/* Form Grid */}
                            <div className="grid grid-cols-2 gap-x-12 gap-y-6 relative z-10">
                                {/* Left Column Fields */}
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between gap-4 group">
                                        <label className="text-sm font-black text-gray-400 uppercase tracking-wider shrink-0 w-32">สาขาที่รับสินค้า</label>
                                        <div className="relative flex-1">
                                            <input className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-base font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" value="RT" readOnly />
                                            <div className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-orange-500 text-white rounded-xl shadow-lg shadow-orange-200">
                                                <TbFolder size={18} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 group">
                                        <label className="text-sm font-black text-gray-400 uppercase tracking-wider shrink-0 w-32">พนักงานรับ</label>
                                        <div className="relative flex-1">
                                            <input className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-base font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" value="SP137" readOnly />
                                            <div className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-orange-500 text-white rounded-xl shadow-lg shadow-orange-200">
                                                <TbUser size={18} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 group">
                                        <label className="text-sm font-black text-gray-400 uppercase tracking-wider shrink-0 w-32">ชื่อคลังที่เก็บ</label>
                                        <div className="relative flex-1">
                                            <input className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-base font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" value="คลังหน้าร้าน (Main)" readOnly />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 group">
                                        <label className="text-sm font-black text-gray-400 uppercase tracking-wider shrink-0 w-32">เลขที่ใบกำกับ</label>
                                        <div className="relative flex-1">
                                            <input className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl text-base font-bold text-gray-700 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" placeholder="ระบุเลขที่ใบกำกับภาษี..." />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 group">
                                        <label className="text-sm font-black text-gray-400 uppercase tracking-wider shrink-0 w-32">% ส่วนลด</label>
                                        <div className="relative flex-1">
                                            <input className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl text-base font-bold text-gray-700 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" value="0" />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 group">
                                        <label className="text-sm font-black text-gray-400 uppercase tracking-wider shrink-0 w-32">รหัสเจ้าหนี้</label>
                                        <div className="relative flex-1 flex gap-2">
                                            <input className="flex-1 px-4 py-3 bg-white border border-gray-100 rounded-2xl text-base font-bold text-gray-700 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" placeholder="เลือกเจ้าหนี้..." />
                                            <button className="p-3 bg-orange-500 text-white rounded-2xl shadow-lg shadow-orange-200 hover:bg-orange-600 transition-all active:scale-95">
                                                <TbSearch size={22} />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column Fields */}
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between gap-4 group">
                                        <label className="text-sm font-black text-gray-400 uppercase tracking-wider shrink-0 w-32">เลขที่ P/O</label>
                                        <div className="relative flex-1">
                                            <input className="w-full pl-4 pr-12 py-3 bg-white border border-gray-100 rounded-2xl text-base font-bold text-gray-700 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" placeholder="ระบุเลขที่ใบสั่งซื้อ..." />
                                            <div className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-orange-500 text-white rounded-xl shadow-lg shadow-orange-200">
                                                <TbReceipt size={18} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 group">
                                        <label className="text-sm font-black text-gray-400 uppercase tracking-wider shrink-0 w-32">รหัสคลัง</label>
                                        <div className="relative flex-1">
                                            <input className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-base font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" value="RT" readOnly />
                                            <div className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-orange-500 text-white rounded-xl shadow-lg shadow-orange-200">
                                                <TbBox size={18} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 group">
                                        <label className="text-sm font-black text-gray-400 uppercase tracking-wider shrink-0 w-32">เลขที่ใบส่งของ</label>
                                        <div className="relative flex-1">
                                            <input className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl text-base font-bold text-gray-700 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" placeholder="ระบุเลขที่ใบส่งสินค้า..." />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 group">
                                        <label className="text-sm font-black text-gray-400 uppercase tracking-wider shrink-0 w-32">เครดิต (วัน)</label>
                                        <div className="relative flex-1">
                                            <input className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl text-base font-bold text-gray-700 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" value="0" />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 group">
                                        <label className="text-sm font-black text-gray-400 uppercase tracking-wider shrink-0 w-32">วันที่รับสินค้า</label>
                                        <div className="relative flex-1">
                                            <input type="date" className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl text-base font-bold text-gray-700 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" value="2026-05-12" />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 group">
                                        <label className="text-sm font-black text-gray-400 uppercase tracking-wider shrink-0 w-32">บริษัท</label>
                                        <div className="relative flex-1">
                                            <input className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-base font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" value="-" readOnly />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Panel: Sidebar Metadata */}
                    <div className="col-span-12 lg:col-span-4 space-y-6">
                        <div className="bg-gradient-to-br from-orange-50/50 to-white rounded-[2.5rem] border border-orange-100 shadow-sm p-8 space-y-8 relative overflow-hidden">
                            {/* Doc No display */}
                            <div className="flex flex-col gap-2 relative z-10">
                                <span className="text-xs font-black text-orange-400 uppercase tracking-[0.2em]">เลขที่เอกสารรับ</span>
                                <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col gap-4 shadow-inner relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                        <TbFileText size={80} />
                                    </div>
                                    <span className="text-3xl font-black text-gray-900 tracking-tighter">--</span>
                                </div>
                            </div>

                            {/* Payment Type Toggle */}
                            <div className="space-y-4 relative z-10">
                                <div className="flex items-center gap-2">
                                    <TbCreditCard size={18} className="text-orange-500" />
                                    <span className="text-sm font-black text-gray-400 uppercase tracking-widest">ประเภทการชำระ</span>
                                </div>
                                <div className="bg-orange-50/50 p-1 rounded-2xl flex gap-1 border border-orange-100">
                                    <button 
                                        onClick={() => setPaymentType('cash')}
                                        className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${paymentType === 'cash' ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' : 'text-orange-600 hover:bg-orange-100'}`}
                                    >
                                        เงินสด
                                    </button>
                                    <button 
                                        onClick={() => setPaymentType('credit')}
                                        className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${paymentType === 'credit' ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' : 'text-orange-600 hover:bg-orange-100'}`}
                                    >
                                        เครดิต
                                    </button>
                                </div>
                            </div>

                            {/* VAT Type Toggle */}
                            <div className="space-y-4 relative z-10">
                                <div className="flex items-center gap-2">
                                    <TbPercentage size={18} className="text-orange-500" />
                                    <span className="text-sm font-black text-gray-400 uppercase tracking-widest">ป้อนจำนวนเงินแบบ</span>
                                </div>
                                <div className="bg-orange-50/50 p-1 rounded-2xl flex gap-1 border border-orange-100">
                                    <button 
                                        onClick={() => setVatType('include')}
                                        className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${vatType === 'include' ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' : 'text-orange-600 hover:bg-orange-100'}`}
                                    >
                                        รวม VAT
                                    </button>
                                    <button 
                                        onClick={() => setVatType('exclude')}
                                        className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${vatType === 'exclude' ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' : 'text-orange-600 hover:bg-orange-100'}`}
                                    >
                                        แยก VAT
                                    </button>
                                </div>
                            </div>

                            {/* Remarks */}
                            <div className="space-y-4 relative z-10">
                                <div className="flex items-center gap-2">
                                    <TbInfoCircle size={18} className="text-orange-500" />
                                    <span className="text-sm font-black text-gray-400 uppercase tracking-widest">หมายเหตุเพิ่มเติม</span>
                                </div>
                                <textarea 
                                    className="w-full p-6 bg-white border border-gray-100 rounded-[2rem] text-base font-bold text-gray-700 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all min-h-[150px] shadow-sm"
                                    placeholder="ระบุข้อความ..."
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PremiumsReceivedCostPage;
