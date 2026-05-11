/**
 * หน้า "ติดตามใบสั่งซื้อ" (Order Tracking Page)
 * ทำหน้าที่:
 * 1. ค้นหาและตรวจสอบสถานะใบสั่งซื้อสินค้าพรีเมียม/อะไหล่
 * 2. ตรวจสอบข้อมูลผู้สั่งซื้อ, รายการสินค้า, และรหัสติดตามพัสดุ (Tracking Number)
 * 3. แสดงประวัติการสั่งซื้อและสถานะการจัดส่งแบบ Real-time
 */
import React, { useState } from 'react';
import { 
    TbSearch, TbArrowLeft, TbTruckDelivery, 
    TbMail, TbPhone, TbUser, TbFileText,
    TbCheck, TbClock, TbBox
} from 'react-icons/tb';

interface OrderTrackingPageProps {
    onBack: () => void;
}

const OrderTrackingPage = ({ onBack }: OrderTrackingPageProps) => {
    const [searchForm, setSearchForm] = useState({
        orderId: '',
        email: '',
        phone: '',
        customerName: '',
        trackingNumber: ''
    });

    const [isSearching, setIsSearching] = useState(false);
    const [orderResult, setOrderResult] = useState<any>(null);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSearching(true);
        
        // Mock API call
        setTimeout(() => {
            if (searchForm.orderId === 'PO-2024-001') {
                setOrderResult({
                    orderId: 'PO-2024-001',
                    customerName: 'สมชาย รักดี',
                    email: 'somchai@email.com',
                    phone: '081-234-5678',
                    status: 'shipped',
                    trackingNumber: 'TH1234567890',
                    orderDate: '2024-04-25 10:30',
                    items: [
                        { name: 'หมวกกันน็อกเต็มใบ', qty: 2, price: 1200 },
                        { name: 'ถุงมือการ์ด', qty: 1, price: 850 }
                    ],
                    total: 3250
                });
            } else {
                setOrderResult(null);
            }
            setIsSearching(false);
        }, 800);
    };

    return (
        <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header Section */}
            <div className="flex items-center justify-between bg-white p-6 border border-gray-200 rounded-3xl shadow-sm">
                <div className="flex items-center gap-5">
                    <button 
                        onClick={onBack} 
                        className="p-3 hover:bg-orange-50 rounded-2xl text-gray-400 hover:text-orange-600 transition-all border border-transparent hover:border-orange-100"
                    >
                        <TbArrowLeft size={24} />
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">ติดตามใบสั่งซื้อ</h2>
                        <p className="text-sm font-semibold text-gray-400 mt-1 uppercase tracking-wider">Purchase Order Tracking System</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Search Form Card */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-8 border border-gray-200 rounded-[32px] shadow-sm sticky top-6">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600">
                                <TbSearch size={20} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-800">ระบุข้อมูลเพื่อค้นหา</h3>
                        </div>

                        <form onSubmit={handleSearch} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">หมายเลขคำสั่งซื้อ (Order ID) *</label>
                                <div className="relative group">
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

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">ชื่อ-นามสกุล</label>
                                <div className="relative group">
                                    <input 
                                        type="text"
                                        value={searchForm.customerName}
                                        onChange={(e) => setSearchForm({...searchForm, customerName: e.target.value})}
                                        placeholder="ชื่อและนามสกุลผู้สั่งซื้อ"
                                        className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-800 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all"
                                    />
                                    <TbUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500" size={18} />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">รหัสติดตามพัสดุ (Tracking)</label>
                                <div className="relative group">
                                    <input 
                                        type="text"
                                        value={searchForm.trackingNumber}
                                        onChange={(e) => setSearchForm({...searchForm, trackingNumber: e.target.value})}
                                        placeholder="เช่น TH1234..."
                                        className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-800 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all"
                                    />
                                    <TbTruckDelivery className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500" size={18} />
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
                </div>

                {/* Result Section */}
                <div className="lg:col-span-2">
                    {!orderResult && !isSearching && (
                        <div className="bg-gray-50 border border-dashed border-gray-300 rounded-[32px] p-20 flex flex-col items-center justify-center text-center">
                            <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center text-gray-200 mb-6 shadow-sm border border-gray-100">
                                <TbSearch size={48} />
                            </div>
                            <h4 className="text-xl font-bold text-gray-400">ยังไม่มีข้อมูลการค้นหา</h4>
                            <p className="text-sm font-semibold text-gray-400 mt-2 max-w-xs">กรุณากรอกหมายเลขใบสั่งซื้อและข้อมูลที่เกี่ยวข้องเพื่อเริ่มต้นตรวจสอบสถานะ</p>
                        </div>
                    )}

                    {orderResult && (
                        <div className="space-y-6">
                            {/* Status Card */}
                            <div className="bg-white border border-gray-200 rounded-[32px] p-8 shadow-sm">
                                <div className="flex flex-wrap items-center justify-between gap-6 mb-10">
                                    <div className="flex items-center gap-6">
                                        <div className="w-20 h-20 rounded-[28px] bg-[#0f172a] flex items-center justify-center text-white shadow-2xl shadow-slate-200">
                                            <TbTruckDelivery size={40} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">สถานะปัจจุบัน</p>
                                            <div className="flex items-center gap-3">
                                                <span className="text-3xl font-black text-slate-800">จัดส่งเรียบร้อย</span>
                                                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-black uppercase tracking-wider">SUCCESS</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">รหัสติดตามพัสดุ</p>
                                        <p className="text-2xl font-black text-orange-600">{orderResult.trackingNumber}</p>
                                    </div>
                                </div>

                                {/* Progress Stepper */}
                                <div className="relative flex items-center justify-between px-10 mb-6">
                                    <div className="absolute top-1/2 left-10 right-10 h-1 bg-gray-100 -translate-y-1/2 z-0" />
                                    {[
                                        { label: 'รับคำสั่งซื้อ', icon: TbFileText, time: '25 เม.ย. 10:30', active: true },
                                        { label: 'กำลังเตรียมสินค้า', icon: TbClock, time: '25 เม.ย. 14:15', active: true },
                                        { label: 'จัดส่งแล้ว', icon: TbTruckDelivery, time: '26 เม.ย. 09:00', active: true },
                                        { label: 'ได้รับสินค้า', icon: TbCheck, time: '27 เม.ย. 15:40', active: true }
                                    ].map((step, i) => (
                                        <div key={i} className="relative z-10 flex flex-col items-center">
                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-4 border-white shadow-xl transition-all ${step.active ? 'bg-orange-600 text-white shadow-orange-200' : 'bg-gray-100 text-gray-400'}`}>
                                                <step.icon size={24} />
                                            </div>
                                            <p className={`text-sm font-bold mt-4 ${step.active ? 'text-slate-800' : 'text-gray-400'}`}>{step.label}</p>
                                            <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wider">{step.time}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Details Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Customer Info */}
                                <div className="bg-white border border-gray-200 rounded-[32px] p-8 shadow-sm">
                                    <h4 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-3">
                                        <TbUser size={20} className="text-orange-500" /> ข้อมูลผู้สั่งซื้อ
                                    </h4>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center py-3 border-b border-gray-50">
                                            <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">ชื่อ-นามสกุล</span>
                                            <span className="text-sm font-black text-gray-800">{orderResult.customerName}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-3 border-b border-gray-50">
                                            <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">อีเมล</span>
                                            <span className="text-sm font-black text-gray-800">{orderResult.email}</span>
                                        </div>
                                        <div className="flex justify-between items-center py-3">
                                            <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">เบอร์โทรศัพท์</span>
                                            <span className="text-sm font-black text-gray-800">{orderResult.phone}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Order Items */}
                                <div className="bg-white border border-gray-200 rounded-[32px] p-8 shadow-sm">
                                    <h4 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-3">
                                        <TbBox size={20} className="text-orange-500" /> รายการสินค้า
                                    </h4>
                                    <div className="space-y-4 max-h-[160px] overflow-y-auto pr-2">
                                        {orderResult.items.map((item: any, i: number) => (
                                            <div key={i} className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0">
                                                <div>
                                                    <p className="text-sm font-black text-gray-800">{item.name}</p>
                                                    <p className="text-[11px] font-bold text-gray-400">จำนวน {item.qty} ชิ้น</p>
                                                </div>
                                                <span className="text-sm font-black text-orange-600">฿{(item.price * item.qty).toLocaleString()}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-6 pt-6 border-t-2 border-gray-100 flex justify-between items-center">
                                        <span className="text-base font-black text-gray-800">ยอดรวมทั้งสิ้น</span>
                                        <span className="text-2xl font-black text-orange-600">฿{orderResult.total.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OrderTrackingPage;
