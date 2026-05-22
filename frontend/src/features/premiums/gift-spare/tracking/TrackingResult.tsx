/**
 * ส่วนแสดงผล: รายละเอียดผลการค้นหา (Tracking Results) - V4 Standard
 * แสดงสถานะการจัดส่ง, รายการสินค้า และข้อมูลผู้รับ
 */
import React from 'react';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

import { 
    TbTruckDelivery, TbFileText, TbClock, TbCheck, TbUser, TbBox, TbSearch, TbCircleCheckFilled
} from 'react-icons/tb';

interface TrackingResultProps {
    order: any;
    isSearching: boolean;
}

const TrackingResult: React.FC<TrackingResultProps> = ({ order, isSearching }) => {
    if (!order && !isSearching) {
        return (
            <div className="bg-white border border-gray-100 rounded-[2.5rem] p-24 flex flex-col items-center justify-center text-center shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-orange-200 to-transparent opacity-50" />
                <div className="w-28 h-28 rounded-[2rem] bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-200 mb-8 shadow-inner">
                    <TbSearch size={56} />
                </div>
                <h4 className="text-2xl font-black text-gray-800 tracking-tight">ยังไม่มีข้อมูลการค้นหา</h4>
                <BodyText className="text-sm font-bold text-gray-400 mt-3 max-w-xs leading-relaxed">
                    กรุณากรอกหมายเลขใบสั่งซื้อหรือรหัสติดตามพัสดุ <br />
                    ในเมนูด้านซ้ายเพื่อเริ่มต้นตรวจสอบสถานะล่าสุด
                </BodyText>
            </div>
        );
    }

    if (isSearching) {
        return (
            <div className="bg-white border border-gray-100 rounded-[2.5rem] p-24 flex flex-col items-center justify-center text-center shadow-sm">
                <div className="relative mb-8">
                    <div className="w-20 h-20 border-4 border-orange-50 border-t-orange-500 rounded-full animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center text-orange-500">
                        <TbTruckDelivery size={24} className="animate-pulse" />
                    </div>
                </div>
                <h4 className="text-2xl font-black text-gray-800 tracking-tight">กำลังตรวจสอบข้อมูล</h4>
                <BodyText className="text-sm font-bold text-gray-400 mt-3 leading-relaxed">
                    กรุณารอสักครู่ ระบบกำลังเชื่อมต่อฐานข้อมูล <br />
                    เพื่อดึงสถานะการจัดส่งแบบ Real-time...
                </BodyText>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            {/* Status Card */}
            <div className="bg-white border border-gray-100 rounded-[2.5rem] p-10 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                
                <div className="flex flex-wrap items-center justify-between gap-8 mb-12 relative z-10">
                    <div className="flex items-center gap-8">
                        <div className="w-24 h-24 rounded-[2rem] bg-slate-900 flex items-center justify-center text-white shadow-2xl shadow-slate-200 border-4 border-white">
                            <TbTruckDelivery size={48} />
                        </div>
                        <div>
                            <BodyText className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-2">สถานะการจัดส่งปัจจุบัน</BodyText>
                            <div className="flex items-center gap-4">
                                <span className="text-4xl font-black text-gray-900 tracking-tighter">{order.statusLabel}</span>
                                <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                                    order.statusType === 'SUCCESS' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'
                                }`}>
                                    {order.statusType}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="text-right">
                        <BodyText className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-2">รหัสติดตามพัสดุ</BodyText>
                        <BodyText className="text-3xl font-black text-orange-500 tracking-tighter select-all cursor-pointer hover:scale-105 transition-transform">{order.trackingNumber}</BodyText>
                    </div>
                </div>

                {/* Progress Stepper V4 */}
                <div className="relative px-4 pb-4">
                    <div className="absolute top-[28px] left-[60px] right-[60px] h-1.5 bg-gray-50 z-0 rounded-full" />
                    <div 
                        className="absolute top-[28px] left-[60px] h-1.5 bg-orange-500 z-0 rounded-full transition-all duration-1000 ease-out" 
                        style={{ width: `${(order.timeline.filter((s: any) => s.active).length - 1) / (order.timeline.length - 1) * 100}%` }}
                    />
                    
                    <div className="relative z-10 flex items-start justify-between">
                        {order.timeline.map((step: any, i: number) => (
                            <div key={i} className="flex flex-col items-center group">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-4 border-white shadow-xl transition-all duration-500 ${
                                    step.active 
                                        ? 'bg-orange-500 text-white shadow-orange-100 scale-110' 
                                        : 'bg-white text-gray-300'
                                }`}>
                                    {step.active && i < order.timeline.filter((s: any) => s.active).length - 1 ? (
                                        <TbCircleCheckFilled size={28} />
                                    ) : (
                                        i === 0 ? <TbFileText size={28} /> : i === 1 ? <TbClock size={28} /> : i === 2 ? <TbTruckDelivery size={28} /> : <TbCheck size={28} />
                                    )}
                                </div>
                                <div className="mt-6 text-center">
                                    <BodyText className={`text-sm font-black tracking-tight transition-colors ${step.active ? 'text-gray-900' : 'text-gray-400'}`}>
                                        {step.label}
                                    </BodyText>
                                    <BodyText className="text-[10px] font-black text-gray-400 mt-1 uppercase tracking-widest leading-none">
                                        {step.time || '--:--'}
                                    </BodyText>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Customer Info Card */}
                <div className="bg-white border border-gray-100 rounded-[2.5rem] p-10 shadow-sm flex flex-col relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="p-3 bg-orange-50 rounded-xl text-orange-500 shadow-inner">
                            <TbUser size={24} />
                        </div>
                        <h4 className="text-xl font-black text-gray-800 tracking-tight">ข้อมูลผู้รับสินค้า</h4>
                    </div>
                    
                    <div className="space-y-6 flex-1">
                        <div className="flex flex-col gap-1 py-2 border-b border-gray-50">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ชื่อ-นามสกุล</span>
                            <span className="text-lg font-bold text-gray-800">{order.customerName}</span>
                        </div>
                        <div className="flex flex-col gap-1 py-2 border-b border-gray-50">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ช่องทางติดต่อ / อีเมล</span>
                            <span className="text-lg font-bold text-gray-800">{order.email}</span>
                        </div>
                        <div className="flex flex-col gap-1 py-2">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">เบอร์โทรศัพท์</span>
                            <span className="text-lg font-bold text-gray-800 tracking-tight">{order.phone}</span>
                        </div>
                    </div>
                </div>

                {/* Order Items Card */}
                <div className="bg-white border border-gray-100 rounded-[2.5rem] p-10 shadow-sm flex flex-col relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="p-3 bg-orange-50 rounded-xl text-orange-500 shadow-inner">
                            <TbBox size={24} />
                        </div>
                        <h4 className="text-xl font-black text-gray-800 tracking-tight">รายละเอียดรายการ</h4>
                    </div>
                    
                    <div className="space-y-4 flex-1 max-h-[180px] overflow-y-auto pr-2 custom-scrollbar">
                        {order.items.map((item: any, i: number) => (
                            <div key={i} className="flex justify-between items-center py-4 border-b border-gray-50 last:border-0 group">
                                <div className="flex flex-col">
                                    <BodyText className="text-base font-black text-gray-800 group-hover:text-orange-600 transition-colors">{item.name}</BodyText>
                                    <BodyText className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-0.5">จำนวน {item.qty} หน่วย</BodyText>
                                </div>
                                <div className="text-right">
                                    <span className="text-lg font-black text-gray-900 tracking-tight">฿{(item.price * item.qty).toLocaleString()}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 pt-8 border-t-2 border-orange-50 flex justify-between items-end">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">ยอดรวมสุทธิ</span>
                            <span className="text-sm font-bold text-gray-400 leading-none">Total Amount</span>
                        </div>
                        <span className="text-3xl font-black text-orange-500 tracking-tighter">฿{order.total.toLocaleString()}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrackingResult;
