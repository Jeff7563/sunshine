/**
 * ส่วนแสดงผล: รายละเอียดผลการค้นหา (Tracking Results)
 * แสดงสถานะการจัดส่ง, รายการสินค้า และข้อมูลผู้รับ
 */
import React from 'react';
import { 
    TbTruckDelivery, TbFileText, TbClock, TbCheck, TbUser, TbBox, TbSearch 
} from 'react-icons/tb';

interface TrackingResultProps {
    order: any;
    isSearching: boolean;
}

const TrackingResult: React.FC<TrackingResultProps> = ({ order, isSearching }) => {
    if (!order && !isSearching) {
        return (
            <div className="bg-gray-50 border border-dashed border-gray-300 rounded-[32px] p-20 flex flex-col items-center justify-center text-center">
                <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center text-gray-200 mb-6 shadow-sm border border-gray-100">
                    <TbSearch size={48} />
                </div>
                <h4 className="text-xl font-bold text-gray-400">ยังไม่มีข้อมูลการค้นหา</h4>
                <p className="text-sm font-semibold text-gray-400 mt-2 max-w-xs">กรุณากรอกหมายเลขใบสั่งซื้อและข้อมูลที่เกี่ยวข้องเพื่อเริ่มต้นตรวจสอบสถานะ</p>
            </div>
        );
    }

    if (isSearching) {
        return (
            <div className="bg-white border border-gray-100 rounded-[32px] p-20 flex flex-col items-center justify-center text-center shadow-sm">
                <div className="w-16 h-16 border-4 border-orange-100 border-t-orange-600 rounded-full animate-spin mb-6" />
                <h4 className="text-xl font-bold text-slate-800">กำลังตรวจสอบข้อมูล</h4>
                <p className="text-sm font-semibold text-slate-400 mt-2">กรุณารอสักครู่ ระบบกำลังดึงข้อมูลสถานะล่าสุด...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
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
                                <span className="text-3xl font-black text-slate-800">{order.statusLabel}</span>
                                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                                    order.statusType === 'SUCCESS' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                                }`}>
                                    {order.statusType}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">รหัสติดตามพัสดุ</p>
                        <p className="text-2xl font-black text-orange-600">{order.trackingNumber}</p>
                    </div>
                </div>

                {/* Progress Stepper */}
                <div className="relative flex items-center justify-between px-10 mb-6">
                    <div className="absolute top-1/2 left-10 right-10 h-1 bg-gray-100 -translate-y-1/2 z-0" />
                    {order.timeline.map((step: any, i: number) => (
                        <div key={i} className="relative z-10 flex flex-col items-center">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-4 border-white shadow-xl transition-all ${
                                step.active ? 'bg-orange-600 text-white shadow-orange-200' : 'bg-gray-100 text-gray-400'
                            }`}>
                                {i === 0 ? <TbFileText size={24} /> : i === 1 ? <TbClock size={24} /> : i === 2 ? <TbTruckDelivery size={24} /> : <TbCheck size={24} />}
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
                            <span className="text-sm font-black text-gray-800">{order.customerName}</span>
                        </div>
                        <div className="flex justify-between items-center py-3 border-b border-gray-50">
                            <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">อีเมล</span>
                            <span className="text-sm font-black text-gray-800">{order.email}</span>
                        </div>
                        <div className="flex justify-between items-center py-3">
                            <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">เบอร์โทรศัพท์</span>
                            <span className="text-sm font-black text-gray-800">{order.phone}</span>
                        </div>
                    </div>
                </div>

                {/* Order Items */}
                <div className="bg-white border border-gray-200 rounded-[32px] p-8 shadow-sm">
                    <h4 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-3">
                        <TbBox size={20} className="text-orange-500" /> รายการสินค้า
                    </h4>
                    <div className="space-y-4 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                        {order.items.map((item: any, i: number) => (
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
                        <span className="text-2xl font-black text-orange-600">฿{order.total.toLocaleString()}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrackingResult;
