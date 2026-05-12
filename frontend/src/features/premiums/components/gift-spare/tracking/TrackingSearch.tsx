/**
 * ส่วนแสดงผล: แบบฟอร์มค้นหาการติดตาม (Tracking Search Form) - V4 Standard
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
        <div className="bg-white p-10 border border-gray-100 rounded-[2.5rem] shadow-sm sticky top-6 overflow-hidden">
            {/* Decorative background element */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            
            <div className="flex items-center justify-between mb-10 relative z-10">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 shadow-inner">
                        <TbSearch size={24} />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-gray-800 tracking-tight">ระบุข้อมูล</h3>
                        <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest">Search & Track</p>
                    </div>
                </div>
            </div>

            <form onSubmit={onSearch} className="space-y-8 relative z-10">
                {/* Order ID with Inquiry */}
                <div className="space-y-3 group">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] ml-1">หมายเลขคำสั่งซื้อ (Order ID) *</label>
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <input 
                                type="text"
                                required
                                value={searchForm.orderId}
                                onChange={(e) => setSearchForm({...searchForm, orderId: e.target.value})}
                                placeholder="เช่น PO-2024-001"
                                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-base font-bold text-gray-700 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 outline-none transition-all shadow-sm"
                            />
                            <TbFileText className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-orange-500 transition-colors" size={22} />
                        </div>
                        <button 
                            type="button"
                            onClick={onInquiryOrder}
                            className="w-14 h-14 shrink-0 bg-white border border-gray-100 rounded-2xl flex items-center justify-center text-gray-400 hover:text-orange-500 hover:border-orange-200 transition-all shadow-sm active:scale-95 group/btn"
                            title="เรียกดูรายการใบสั่งซื้อ"
                        >
                            <TbFolder size={24} className="group-hover/btn:scale-110 transition-transform" />
                        </button>
                    </div>
                </div>

                <div className="space-y-3 group">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] ml-1">อีเมลผู้สั่งซื้อ</label>
                    <div className="relative">
                        <input 
                            type="email"
                            value={searchForm.email}
                            onChange={(e) => setSearchForm({...searchForm, email: e.target.value})}
                            placeholder="example@email.com"
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-base font-bold text-gray-700 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 outline-none transition-all shadow-sm"
                        />
                        <TbMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-orange-500 transition-colors" size={22} />
                    </div>
                </div>

                <div className="space-y-3 group">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] ml-1">เบอร์โทรศัพท์</label>
                    <div className="relative">
                        <input 
                            type="tel"
                            value={searchForm.phone}
                            onChange={(e) => setSearchForm({...searchForm, phone: e.target.value})}
                            placeholder="08X-XXX-XXXX"
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-base font-bold text-gray-700 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 outline-none transition-all shadow-sm"
                        />
                        <TbPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-orange-500 transition-colors" size={22} />
                    </div>
                </div>

                {/* Tracking Number with Inquiry */}
                <div className="space-y-3 group">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] ml-1">รหัสติดตามพัสดุ (Tracking)</label>
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <input 
                                type="text"
                                value={searchForm.trackingNumber}
                                onChange={(e) => setSearchForm({...searchForm, trackingNumber: e.target.value})}
                                placeholder="เช่น TH1234..."
                                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-base font-bold text-gray-700 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 outline-none transition-all shadow-sm"
                            />
                            <TbTruckDelivery className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-orange-500 transition-colors" size={22} />
                        </div>
                        <button 
                            type="button"
                            onClick={onInquiryTracking}
                            className="w-14 h-14 shrink-0 bg-white border border-gray-100 rounded-2xl flex items-center justify-center text-gray-400 hover:text-orange-500 hover:border-orange-200 transition-all shadow-sm active:scale-95 group/btn"
                            title="ค้นหาจากรหัสติดตามพัสดุ"
                        >
                            <TbFolder size={24} className="group-hover/btn:scale-110 transition-transform" />
                        </button>
                    </div>
                </div>

                <div className="pt-4">
                    <button 
                        type="submit"
                        disabled={isSearching}
                        className="w-full py-5 bg-orange-500 text-white rounded-[1.5rem] text-lg font-black shadow-xl shadow-orange-100 hover:bg-orange-600 active:scale-[0.98] transition-all flex items-center justify-center gap-4 disabled:opacity-50 group"
                    >
                        {isSearching ? (
                            <>
                                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>กำลังค้นหา...</span>
                            </>
                        ) : (
                            <>
                                <TbSearch size={24} className="group-hover:scale-110 transition-transform" />
                                <span>ตรวจสอบสถานะ</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default TrackingSearch;
