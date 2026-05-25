/**
 * Component "หน้ารายละเอียดคลังสินค้า" (Warehouse Detail View)
 * ทำหน้าที่แสดงข้อมูลเชิงลึกของคลังสินค้าที่ถูกเลือก
 * คุณสมบัติหลัก:
 * 1. แสดงสถานะและข้อมูลเบื้องต้นของคลัง (ผู้รับผิดชอบ, สถานที่ตั้ง, สถานะการใช้งาน)
 * 2. แดชบอร์ดแสดงจำนวนสินค้าคงคลังแยกตามประเภท (ของแถม, อะไหล่) และสินค้าที่ต้องเติมด่วน
 * 3. ตารางรายการสินค้าภายในคลัง
 * 4. Timeline แสดงประวัติการเคลื่อนไหวของสต๊อกภายในคลัง (รับเข้า, จ่ายออก, โอนย้าย)
 */
import React from 'react';
import {
    TbMapPin,
    TbUser,
    TbArrowLeft,
    TbDotsVertical,
    TbPackage,
    TbAlertTriangle,
    TbExternalLink,
    TbHistory
} from 'react-icons/tb';
import { WarehouseStock, getWarehouseStatusLabel } from '../types';
import {
    warehousePrimaryButtonClass,
    warehouseIconButtonClass,
    warehousePageTitleClass,
    warehouseSubTitleClass
} from './buttonStyles';

import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface WarehouseDetailViewProps {
    warehouse: WarehouseStock;
    onBack: () => void;
}

export const WarehouseDetailView: React.FC<WarehouseDetailViewProps> = ({ warehouse, onBack }) => {
    return (
        <div className="space-y-6 animate-in slide-in-from-right-8 duration-700">
            {/* Header Section */}
            <section className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                        <button
                            onClick={onBack}
                            className={`p-4 rounded-xl ${warehouseIconButtonClass}`}
                        >
                            <TbArrowLeft size={28} />
                        </button>
                        <div>
                            <PageTitle className={warehousePageTitleClass}>{warehouse.name}</PageTitle>
                            <div className="mt-2 flex items-center gap-4 text-sm font-semibold text-gray-500">
                                <span className="flex items-center gap-1.5"><TbMapPin size={16} className="text-orange-500" /> {warehouse.location}</span>
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-200" />
                                <span className="flex items-center gap-1.5"><TbUser size={16} className="text-orange-500" /> ผู้รับผิดชอบ: {warehouse.manager}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <span className={`px-6 py-2.5 rounded-xl text-sm font-semibold shadow-sm ${warehouse.status === 'active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-gray-100 text-gray-500 border border-gray-200'}`}>
                            สถานะ: {getWarehouseStatusLabel(warehouse.status)}
                        </span>
                        <button className={`p-3 rounded-xl ${warehouseIconButtonClass}`}>
                            <TbDotsVertical size={24} />
                        </button>
                    </div>
                </div>
            </section>

            {/* Detailed Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative group overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <BodyText className="text-sm font-semibold text-gray-500">สินค้าทั้งหมด</BodyText>
                        <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><TbPackage size={20} /></div>
                    </div>
                    <BodyText className="text-4xl font-bold text-gray-800">{warehouse.totalItems.toLocaleString()}</BodyText>
                    <BodyText className="text-sm font-semibold text-gray-400 mt-2">จำนวนรายการทั้งหมด (Global SKUs)</BodyText>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden group">
                    <BodyText className="text-sm font-semibold text-gray-500 mb-4">ของแถมคงคลัง</BodyText>
                    <BodyText className="text-4xl font-bold text-emerald-600">{warehouse.premiumsCount.toLocaleString()}</BodyText>
                    <div className="w-full bg-gray-50 h-2 mt-6 rounded-full overflow-hidden border border-gray-100">
                        <div className="bg-emerald-500 h-full transition-all duration-1000" style={{ width: `${warehouse.totalItems ? (warehouse.premiumsCount / warehouse.totalItems) * 100 : 0}%` }} />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden group">
                    <BodyText className="text-sm font-semibold text-gray-500 mb-4">อะไหล่คงคลัง</BodyText>
                    <BodyText className="text-4xl font-bold text-indigo-600">{warehouse.sparesCount.toLocaleString()}</BodyText>
                    <div className="w-full bg-gray-50 h-2 mt-6 rounded-full overflow-hidden border border-gray-100">
                        <div className="bg-indigo-500 h-full transition-all duration-1000" style={{ width: `${warehouse.totalItems ? (warehouse.sparesCount / warehouse.totalItems) * 100 : 0}%` }} />
                    </div>
                </div>

                <div className="bg-rose-600 p-6 rounded-2xl shadow-xl shadow-rose-100 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 text-rose-400/30 group-hover:scale-110 transition-transform"><TbAlertTriangle size={64} /></div>
                    <BodyText className="text-sm font-semibold text-rose-200 mb-4">ต้องเติมด่วน</BodyText>
                    <BodyText className="text-4xl font-bold text-white">{warehouse.lowStockCount}</BodyText>
                    <BodyText className="text-sm font-semibold text-rose-100 mt-2 flex items-center gap-1.5"><TbAlertTriangle size={16} /> Urgent Refill</BodyText>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Inventory Table */}
                <div className="lg:col-span-2 flex flex-col">
                    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                        <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-slate-50/50">
                            <SectionTitle className={warehouseSubTitleClass}>รายการสินค้าภายในคลัง</SectionTitle>
                            <button className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold ${warehousePrimaryButtonClass}`}>
                                <TbExternalLink size={16} /> ดูทั้งหมด
                            </button>
                        </div>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-gray-600 text-sm font-semibold border-b border-gray-100">
                                    <th className="px-6 py-4">รหัสสินค้า (SKU)</th>
                                    <th className="px-6 py-4">ชื่อรายการสินค้า</th>
                                    <th className="px-6 py-4 text-right">คงเหลือ</th>
                                    <th className="px-6 py-4 text-center">ความปลอดภัย</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-sm font-semibold">
                                {[
                                    { code: 'PRM-001', name: 'หมวกกันน็อกเต็มใบ', qty: 150, status: 'Healthy' },
                                    { code: 'PRM-005', name: 'เสื้อแจ็คเก็ตลายพราง', qty: 8, status: 'Critical' },
                                    { code: 'SPR-102', name: 'โซ่ขับเคลื่อน (DID)', qty: 45, status: 'Healthy' },
                                    { code: 'SPR-204', name: 'ผ้าเบรกหน้าดิสก์', qty: 12, status: 'Healthy' },
                                ].map((item, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="px-6 py-4 text-orange-600">{item.code}</td>
                                        <td className="px-6 py-4 text-gray-800">{item.name}</td>
                                        <td className="px-6 py-4 text-right text-gray-900">{item.qty}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-3 py-1 rounded-full text-sm font-semibold border shadow-sm ${item.status === 'Healthy' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                                                {item.status === 'Healthy' ? 'ปกติ' : 'วิกฤต'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="p-4 bg-gray-50/50 text-center border-t border-gray-50">
                            <button className={`px-4 py-2 rounded-lg text-sm font-semibold ${warehousePrimaryButtonClass}`}>โหลดข้อมูลเพิ่มเติม</button>
                        </div>
                    </div>
                </div>

                {/* Movement History */}
                <div className="flex flex-col">
                    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full">
                        <div className="p-6 border-b border-gray-50 flex items-center gap-3 bg-slate-50/50">
                            <div className="p-2 bg-white border border-gray-100 rounded-lg text-orange-600 shadow-sm"><TbHistory size={20} /></div>
                            <SectionTitle className={warehouseSubTitleClass}>Timeline การเคลื่อนไหว</SectionTitle>
                        </div>
                        <div className="p-6 space-y-8 flex-1 relative overflow-y-auto">
                            <div className="absolute left-[39px] top-6 bottom-6 w-0.5 bg-gray-100" />
                            {[
                                { type: 'รับเข้า', detail: 'รับสินค้าจาก สนญ. (PO-670401)', time: '2 ชั่วโมงที่แล้ว', qty: '+50' },
                                { type: 'เบิกจ่าย', detail: 'เบิกจ่ายให้ลูกค้า (INV-9902)', time: '4 ชั่วโมงที่แล้ว', qty: '-1' },
                                { type: 'โอนย้าย', detail: 'โอนไปคลังของแถม (TR-1024)', time: 'เมื่อวานนี้ 16:45', qty: '-10' },
                                { type: 'รับเข้า', detail: 'คืนสินค้าจากลูกค้า (RTN-001)', time: '23 เม.ย. 10:20', qty: '+2' },
                            ].map((log, idx) => (
                                <div key={idx} className="flex gap-4 relative group">
                                    <div className={`w-8 h-8 rounded-xl border-4 flex-shrink-0 z-10 bg-white flex items-center justify-center transition-all shadow-sm ${log.type === 'รับเข้า' ? 'border-emerald-100' :
                                        log.type === 'เบิกจ่าย' ? 'border-orange-100' : 'border-indigo-100'
                                        }`}>
                                        <div className={`w-2 h-2 rounded-full ${log.type === 'รับเข้า' ? 'bg-emerald-500' :
                                            log.type === 'เบิกจ่าย' ? 'bg-orange-500' : 'bg-indigo-500'
                                            }`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start gap-3">
                                            <BodyText className="text-base font-semibold text-gray-800 leading-tight">{log.detail}</BodyText>
                                            <BodyText className={`text-base font-semibold whitespace-nowrap ${log.qty.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'}`}>{log.qty}</BodyText>
                                        </div>
                                        <BodyText className="text-sm font-semibold text-gray-500 mt-1">{log.type} • {log.time}</BodyText>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
