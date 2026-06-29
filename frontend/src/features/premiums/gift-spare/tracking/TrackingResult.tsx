/**
 * รายละเอียดผลการค้นหา — สไตล์เบา ไม่ใช้การ์ดพื้นขาวหนา
 */
import React from 'react';
import { SectionTitle, BodyText } from '@/features/premiums/components';
import {
    TbTruckDelivery, TbFileText, TbClock, TbCheck, TbUser, TbBox, TbSearch, TbCircleCheckFilled
} from 'react-icons/tb';

interface TrackingResultProps {
    order: any;
    isSearching: boolean;
}

const TrackingResult: React.FC<TrackingResultProps> = ({ order, isSearching }) => {
    if (isSearching) {
        return (
            <div className="border border-slate-200 rounded-2xl p-20 flex flex-col items-center justify-center text-center bg-white">
                <div className="relative mb-6">
                    <div className="w-16 h-16 border-4 border-primary-50 border-t-primary-500 rounded-full animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center text-primary-500">
                        <TbTruckDelivery size={22} />
                    </div>
                </div>
                <SectionTitle className="text-xl font-bold text-slate-800 tracking-tight">กำลังตรวจสอบข้อมูล</SectionTitle>
                <BodyText className="text-sm font-medium text-slate-400 mt-2">
                    ระบบกำลังดึงสถานะการจัดส่งล่าสุด...
                </BodyText>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="border border-dashed border-slate-200 rounded-2xl p-20 flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 rounded-2xl bg-primary-50 flex items-center justify-center text-primary-300 mb-6">
                    <TbSearch size={40} />
                </div>
                <SectionTitle className="text-xl font-bold text-slate-800 tracking-tight">ยังไม่มีข้อมูลการค้นหา</SectionTitle>
                <BodyText className="text-sm font-medium text-slate-400 mt-2 max-w-sm">
                    กรุณากรอกหมายเลขใบสั่งซื้อหรือรหัสติดตามพัสดุ แล้วกดตรวจสอบสถานะ
                </BodyText>
            </div>
        );
    }

    const activeCount = order.timeline.filter((s: { active: boolean }) => s.active).length;

    return (
        <div className="space-y-6">
            <div className="border border-slate-200 rounded-2xl p-4 sm:p-6 lg:p-8 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-6 mb-10">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center text-white shrink-0">
                            <TbTruckDelivery size={32} />
                        </div>
                        <div>
                            <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                                สถานะการจัดส่งปัจจุบัน
                            </BodyText>
                            <div className="flex items-center gap-3 flex-wrap">
                                <span className="text-2xl font-bold text-slate-900 tracking-tight">{order.statusLabel}</span>
                                <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                                    order.statusType === 'SUCCESS'
                                        ? 'bg-primary-100 text-primary-700'
                                        : 'bg-primary-100 text-primary-700'
                                }`}>
                                    {order.statusType}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="text-right">
                        <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                            รหัสติดตามพัสดุ
                        </BodyText>
                        <BodyText className="text-2xl font-medium text-primary-600 tracking-tight">{order.trackingNumber}</BodyText>
                    </div>
                </div>

                <div className="relative px-2 pb-2">
                    <div className="absolute top-[22px] left-[48px] right-[48px] h-1 bg-slate-100 z-0 rounded-full" />
                    <div
                        className="absolute top-[22px] left-[48px] h-1 bg-primary-500 z-0 rounded-full transition-all duration-500"
                        style={{
                            width: `${order.timeline.length > 1 ? ((activeCount - 1) / (order.timeline.length - 1)) * 100 : 0}%`,
                        }}
                    />
                    <div className="relative z-10 flex items-start justify-between">
                        {order.timeline.map((step: { label: string; time?: string; active: boolean }, i: number) => (
                            <div key={i} className="flex flex-col items-center">
                                <div
                                    className={`w-11 h-11 rounded-xl flex items-center justify-center border-2 border-white shadow-md ${
                                        step.active ? 'bg-primary-500 text-white' : 'bg-white text-slate-300'
                                    }`}
                                >
                                    {step.active && i < activeCount - 1 ? (
                                        <TbCircleCheckFilled size={22} />
                                    ) : i === 0 ? (
                                        <TbFileText size={22} />
                                    ) : i === 1 ? (
                                        <TbClock size={22} />
                                    ) : i === 2 ? (
                                        <TbTruckDelivery size={22} />
                                    ) : (
                                        <TbCheck size={22} />
                                    )}
                                </div>
                                <BodyText
                                    className={`text-xs font-medium mt-4 text-center ${step.active ? 'text-slate-800' : 'text-slate-400'}`}
                                >
                                    {step.label}
                                </BodyText>
                                <BodyText className="text-[10px] font-medium text-slate-400 mt-0.5 uppercase">
                                    {step.time || '--:--'}
                                </BodyText>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-slate-200 rounded-2xl p-4 sm:p-6 lg:p-8 bg-white">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-50">
                        <div className="p-2.5 bg-primary-50 rounded-xl text-primary-500">
                            <TbUser size={22} />
                        </div>
                        <SectionTitle className="text-lg font-bold text-slate-800">ข้อมูลผู้รับสินค้า</SectionTitle>
                    </div>
                    <div className="space-y-4">
                        {[
                            { label: 'ชื่อ-นามสกุล / บริษัท', value: order.customerName },
                            { label: 'อีเมล', value: order.email },
                            { label: 'เบอร์โทรศัพท์', value: order.phone },
                        ].map(row => (
                            <div key={row.label} className="py-2 border-b border-slate-50 last:border-0">
                                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{row.label}</BodyText>
                                <BodyText className="text-sm font-medium text-slate-800 mt-0.5">{row.value}</BodyText>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="border border-slate-200 rounded-2xl p-4 sm:p-6 lg:p-8 bg-white flex flex-col">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-50">
                        <div className="p-2.5 bg-primary-50 rounded-xl text-primary-500">
                            <TbBox size={22} />
                        </div>
                        <SectionTitle className="text-lg font-bold text-slate-800">รายละเอียดรายการ</SectionTitle>
                    </div>
                    <div className="space-y-3 flex-1 max-h-[160px] overflow-y-auto pr-1">
                        {order.items.map((item: { name: string; qty: number; price: number }, i: number) => (
                            <div key={i} className="flex justify-between items-center py-3 border-b border-slate-50 last:border-0">
                                <div>
                                    <BodyText className="text-sm font-medium text-slate-800">{item.name}</BodyText>
                                    <BodyText className="text-xs font-medium text-slate-400 mt-0.5">จำนวน {item.qty} หน่วย</BodyText>
                                </div>
                                <span className="text-sm font-bold text-slate-900">
                                    ฿{(item.price * item.qty).toLocaleString()}
                                </span>
                            </div>
                        ))}
                    </div>
                    <div className="mt-6 pt-6 border-t border-primary-100 flex justify-between items-end">
                        <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">ยอดรวมสุทธิ</BodyText>
                        <span className="text-2xl font-bold text-primary-600 tracking-tight">
                            ฿{order.total.toLocaleString()}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrackingResult;
