/**
 * ส่วนแสดงผล: หน้าต่าง Pop-up (Modals) สำหรับระบบติดตามใบสั่งซื้อ
 * รวมหน้าต่างค้นหาใบสั่งซื้อ และข้อมูลอ้างอิง
 */
import React from 'react';
import { TbSearch, TbFileText, TbX, TbTruckDelivery } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

interface ModalProps {
    show: boolean;
    onClose: () => void;
}

interface OrderInquiryModalProps extends ModalProps {
    search: string;
    setSearch: (val: string) => void;
    orders: any[];
    onSelect: (order: any) => void;
}

export const OrderInquiryModal: React.FC<OrderInquiryModalProps> = ({
    show, onClose, search, setSearch, orders, onSelect
}) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between px-8 py-6 bg-[#0f172a]">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 flex items-center justify-center bg-slate-800 rounded-xl border border-primary-500/40">
                            <TbFileText size={22} className="text-primary-500" />
                        </div>
                        <div>
                            <SectionTitle as="h3" className="text-lg font-bold text-white tracking-tight">ค้นหาใบสั่งซื้อ (Purchase Orders)</SectionTitle>
                            <BodyText className="text-[11px] text-slate-400 mt-0.5">เลือกรายการใบสั่งซื้อที่ต้องการตรวจสอบสถานะ</BodyText>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-1">
                        <TbX size={22} />
                    </button>
                </div>
                <div className="p-8 space-y-6">
                    <div className="relative group">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500" size={20} />
                        <input 
                            autoFocus
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-sm transition-all" 
                            placeholder="ค้นหาด้วยรหัสใบสั่งซื้อ หรือชื่อลูกค้า..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        <table className="w-full text-left">
                            <thead className="sticky top-0 bg-white z-10 border-b border-slate-100">
                                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    <th className="px-6 py-4">รหัสใบสั่งซื้อ</th>
                                    <th className="px-6 py-4">วันที่สั่งซื้อ</th>
                                    <th className="px-6 py-4">ชื่อลูกค้า</th>
                                    <th className="px-6 py-4 text-center">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {orders.filter(o => 
                                    o.orderId.toLowerCase().includes(search.toLowerCase()) || 
                                    o.customerName.toLowerCase().includes(search.toLowerCase())
                                ).map((order, i) => (
                                    <tr 
                                        key={i} 
                                        className="hover:bg-primary-50/50 cursor-pointer transition-all group"
                                        onClick={() => onSelect(order)}
                                    >
                                        <td className="px-6 py-5 font-bold text-primary-600">{order.orderId}</td>
                                        <td className="px-6 py-5 text-sm font-semibold text-slate-500">{order.orderDate}</td>
                                        <td className="px-6 py-5 text-sm font-bold text-slate-800">{order.customerName}</td>
                                        <td className="px-6 py-5 text-center">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                                order.status === 'shipped' ? 'bg-primary-50 text-primary-600 border border-primary-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                                            }`}>
                                                {order.statusLabel}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

interface TrackingInquiryModalProps extends ModalProps {
    search: string;
    setSearch: (val: string) => void;
    orders: any[];
    onSelect: (order: any) => void;
}

export const TrackingInquiryModal: React.FC<TrackingInquiryModalProps> = ({
    show, onClose, search, setSearch, orders, onSelect
}) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="flex items-center justify-between px-8 py-6 bg-[#0f172a]">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 flex items-center justify-center bg-slate-800 rounded-xl border border-primary-500/40">
                            <TbTruckDelivery size={22} className="text-primary-500" />
                        </div>
                        <div>
                            <SectionTitle as="h3" className="text-lg font-bold text-white tracking-tight">ค้นหารหัสติดตามพัสดุ (Tracking Number)</SectionTitle>
                            <BodyText className="text-[11px] text-slate-400 mt-0.5">เลือกรายการรหัสติดตามเพื่อตรวจสอบสถานะการจัดส่ง</BodyText>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-1">
                        <TbX size={22} />
                    </button>
                </div>
                <div className="p-8 space-y-6">
                    <div className="relative group">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500" size={20} />
                        <input 
                            autoFocus
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-sm transition-all" 
                            placeholder="ค้นหาด้วยรหัสติดตามพัสดุ หรือหมายเลขใบสั่งซื้อ..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        <table className="w-full text-left border-separate border-spacing-y-2">
                            <tbody>
                                {orders.filter(o => 
                                    o.trackingNumber.toLowerCase().includes(search.toLowerCase()) || 
                                    o.orderId.toLowerCase().includes(search.toLowerCase())
                                ).map((order, i) => (
                                    <tr 
                                        key={i} 
                                        className="hover:bg-primary-50 cursor-pointer group transition-all"
                                        onClick={() => onSelect(order)}
                                    >
                                        <td className="px-6 py-5 rounded-l-2xl bg-slate-50 group-hover:bg-white border-y border-l border-transparent group-hover:border-primary-200 text-sm font-black text-primary-600">{order.trackingNumber}</td>
                                        <td className="px-6 py-5 bg-slate-50 group-hover:bg-white border-y border-transparent group-hover:border-primary-200 text-sm font-bold text-slate-800">อ้างอิง: {order.orderId}</td>
                                        <td className="px-6 py-5 rounded-r-2xl bg-slate-50 group-hover:bg-white border-y border-r border-transparent group-hover:border-primary-200 text-xs font-bold text-slate-400">{order.customerName}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};