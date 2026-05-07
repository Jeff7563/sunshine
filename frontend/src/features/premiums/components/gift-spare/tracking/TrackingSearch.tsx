/**
 * ส่วนแสดงผล: แบบฟอร์มค้นหาการติดตาม (Tracking Search Form)
 * ทำหน้าที่รับข้อมูลหมายเลขสั่งซื้อ, อีเมล, โทรศัพท์ และรองรับการเรียกใช้หน้าต่างค้นหา (Inquiry)
 */
import React from 'react';
import { 
    TbSearch, TbFileText, TbMail, TbPhone, TbTruckDelivery, TbFolder 
} from 'react-icons/tb';

interface TrackingSearchProps {
    searchForm: any;
    setSearchForm: (form: any) => void;
    onSearch: (e: React.FormEvent) => void;
    isSearching: boolean;
    onInquiryOrder: () => void;
    onInquiryTracking: () => void;
}

const TrackingSearch: React.FC<TrackingSearchProps> = ({
    searchForm, setSearchForm, onSearch, isSearching, onInquiryOrder, onInquiryTracking
}) => {
    return (
        <div className="bg-white p-8 border border-gray-200 rounded-[32px] shadow-sm sticky top-6">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600">
                        <TbSearch size={20} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-800">ระบุข้อมูลเพื่อค้นหา</h3>
                </div>
            </div>

            <form onSubmit={onSearch} className="space-y-6">
                {/* Order ID with Inquiry */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">หมายเลขคำสั่งซื้อ (Order ID) *</label>
                    <div className="flex gap-2">
                        <div className="relative group flex-1">
                            <input 
                                type="text"
                                required
                                value={searchForm.orderId}
                                onChange={(e) => setSearchForm({...searchForm, orderId: e.target.value})}
                                placeholder="เช่น PO-2024-001"
                                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-800 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all"
                            />
                            <TbFileText className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500" size={18} />
                        </div>
                        <button 
                            type="button"
                            onClick={onInquiryOrder}
                            className="w-12 h-12 shrink-0 bg-white border border-gray-200 rounded-2xl flex items-center justify-center text-slate-400 hover:text-orange-500 hover:border-orange-200 transition-all shadow-sm active:scale-95"
                            title="เรียกดูรายการใบสั่งซื้อ"
                        >
                            <TbFolder size={22} />
                        </button>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">อีเมลผู้สั่งซื้อ</label>
                    <div className="relative group">
                        <input 
                            type="email"
                            value={searchForm.email}
                            onChange={(e) => setSearchForm({...searchForm, email: e.target.value})}
                            placeholder="example@email.com"
                            className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-800 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all"
                        />
                        <TbMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500" size={18} />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">เบอร์โทรศัพท์</label>
                    <div className="relative group">
                        <input 
                            type="tel"
                            value={searchForm.phone}
                            onChange={(e) => setSearchForm({...searchForm, phone: e.target.value})}
                            placeholder="08X-XXX-XXXX"
                            className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-800 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all"
                        />
                        <TbPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500" size={18} />
                    </div>
                </div>

                {/* Tracking Number with Inquiry */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">รหัสติดตามพัสดุ (Tracking)</label>
                    <div className="flex gap-2">
                        <div className="relative group flex-1">
                            <input 
                                type="text"
                                value={searchForm.trackingNumber}
                                onChange={(e) => setSearchForm({...searchForm, trackingNumber: e.target.value})}
                                placeholder="เช่น TH1234..."
                                className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-800 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all"
                            />
                            <TbTruckDelivery className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500" size={18} />
                        </div>
                        <button 
                            type="button"
                            onClick={onInquiryTracking}
                            className="w-12 h-12 shrink-0 bg-white border border-gray-200 rounded-2xl flex items-center justify-center text-slate-400 hover:text-orange-500 hover:border-orange-200 transition-all shadow-sm active:scale-95"
                            title="ค้นหาจากรหัสติดตามพัสดุ"
                        >
                            <TbFolder size={22} />
                        </button>
                    </div>
                </div>

                <button 
                    type="submit"
                    disabled={isSearching}
                    className="w-full py-4 bg-orange-600 text-white rounded-2xl text-base font-bold shadow-xl shadow-orange-200 hover:bg-orange-700 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                >
                    {isSearching ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            กำลังค้นหา...
                        </>
                    ) : (
                        <>
                            <TbSearch size={20} />
                            ตรวจสอบสถานะ
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};

export default TrackingSearch;
