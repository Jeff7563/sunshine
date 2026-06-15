/**
 * Component "หน้ารายละเอียดคลังสินค้า" (Warehouse Detail View)
 * ทำหน้าที่แสดงข้อมูลเชิงลึกของคลังสินค้าที่ถูกเลือก
 * คุณสมบัติหลัก:
 * 1. แสดงสถานะและข้อมูลเบื้องต้นของคลัง (ผู้รับผิดชอบ, สถานที่ตั้ง, สถานะการใช้งาน)
 * 2. แดชบอร์ดแสดงจำนวนสินค้าคงคลังแยกตามประเภท (ของแถม, อะไหล่) และสินค้าที่ต้องเติมด่วน
 * 3. ตารางรายการสินค้าภายในคลัง (สามารถปรับปรุงยอดสต็อกได้)
 * 4. Timeline แสดงประวัติการเคลื่อนไหวของสต๊อกภายในคลัง
 */
import React, { useState } from 'react';
import {
    TbMapPin,
    TbUser,
    TbArrowLeft,
    TbDotsVertical,
    TbPackage,
    TbAlertTriangle,
    TbExternalLink,
    TbHistory,
    TbEdit
} from 'react-icons/tb';
import { WarehouseStock, getWarehouseStatusLabel } from '../types';
import {
    warehouseIconButtonClass,
    warehousePageTitleClass,
    warehouseSubTitleClass,
    warehouseSecondaryButtonClass
} from './buttonStyles';

import { SectionTitle, BodyText } from '@/features/premiums/components';
import { StockAdjustmentModal } from './StockAdjustmentModal';
import { fireWarehouseAlert } from '../alertTheme';


interface WarehouseDetailViewProps {
    warehouse: WarehouseStock;
    onBack: () => void;
}

export const WarehouseDetailView: React.FC<WarehouseDetailViewProps> = ({ warehouse, onBack }) => {
    // รายการสินค้าจำลองภายในคลัง
    const [items, setItems] = useState([
        { code: 'PRM-001', name: 'หมวกกันน็อกเต็มใบ สไตล์สปอร์ต', qty: 150, status: 'Healthy' },
        { code: 'PRM-005', name: 'เสื้อแจ็คเก็ตลายพราง กันลม (Limited)', qty: 8, status: 'Critical' },
        { code: 'SPR-102', name: 'โซ่ขับเคลื่อน (DID) ชุบทอง', qty: 45, status: 'Healthy' },
        { code: 'SPR-204', name: 'ผ้าเบรกหน้าดิสก์ (Premium Grade)', qty: 12, status: 'Healthy' },
    ]);

    const [selectedItem, setSelectedItem] = useState<any>(null);
    const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);

    const handleAdjustClick = (item: any) => {
        setSelectedItem(item);
        setIsAdjustModalOpen(true);
    };

    const handleSaveAdjustment = (newQty: number) => {
        setItems(prev => prev.map(it => 
            it.code === selectedItem.code 
                ? { ...it, qty: newQty, status: newQty > 50 ? 'Healthy' : 'Critical' } 
                : it
        ));
        setIsAdjustModalOpen(false);
        
        void fireWarehouseAlert({
            title: 'ปรับปรุงสต็อกสำเร็จ',
            text: `รายการ ${selectedItem.name} ถูกปรับปรุงยอดเป็น ${newQty.toLocaleString()} ชิ้นเรียบร้อยแล้ว`,
            icon: 'success',
            confirmButtonText: 'รับทราบ'
        });
    };

    return (
        <div className="space-y-6 animate-in slide-in-from-right-8 duration-700 pb-10">
            {/* Header Section - Modern Fit */}
            <section className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm relative overflow-hidden">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 relative z-10">
                    <div className="flex items-center gap-6">
                        <button
                            onClick={onBack}
                            className={`p-4 rounded-xl ${warehouseIconButtonClass}`}
                        >
                            <TbArrowLeft size={28} />
                        </button>
                        <div>
                            <SectionTitle className={warehousePageTitleClass}>
                                {warehouse.name}
                            </SectionTitle>
                            <div className="flex flex-wrap items-center gap-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                                <span className="flex items-center gap-2 bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-100">
                                    <TbMapPin size={14} className="text-primary-500" /> {warehouse.location}
                                </span>
                                <span className="flex items-center gap-2 bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-100">
                                    <TbUser size={14} className="text-gray-300" /> ผู้รับผิดชอบ: {warehouse.manager}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className={`px-5 py-2.5 rounded-xl text-[9px] font-bold uppercase tracking-[0.15em] shadow-sm border ${warehouse.status === 'active' ? 'bg-primary-50 text-primary-600 border-primary-100' : 'bg-gray-100 text-gray-400 border-gray-200'}`}>
                            สถานะระบบ: {getWarehouseStatusLabel(warehouse.status)}
                        </span>
                        <button className={`p-3 rounded-xl ${warehouseIconButtonClass}`}>
                            <TbDotsVertical size={20} />
                        </button>
                    </div>
                </div>
            </section>

            {/* Detailed Stats - Clean Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative group overflow-hidden hover:border-gray-200 transition-all">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">สต๊อกสินค้าทั้งหมด</span>
                        <div className="p-2.5 bg-gray-50 text-gray-400 rounded-xl group-hover:text-primary-500 transition-colors"><TbPackage size={20} /></div>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-black text-gray-900 tracking-tighter group-hover:text-primary-600 transition-colors">{warehouse.totalItems.toLocaleString()}</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase">รายการ</span>
                    </div>
                    <p className="text-[9px] font-bold text-gray-300 mt-3 uppercase tracking-widest border-t border-gray-50 pt-3">Global SKU Inventory</p>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group hover:border-primary-100 transition-all">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-4 block">พรีเมียม / ของแถม</span>
                    <div className="flex items-baseline gap-2 mb-6">
                        <span className="text-4xl font-black text-primary-600 tracking-tighter">{warehouse.premiumsCount.toLocaleString()}</span>
                        <span className="text-[10px] font-bold text-gray-300 uppercase">ชิ้น</span>
                    </div>
                    <div className="w-full bg-gray-50 h-1.5 rounded-full overflow-hidden border border-gray-100 shadow-inner">
                        <div className="bg-primary-500 h-full transition-all duration-1000 group-hover:bg-primary-400" style={{ width: `${warehouse.totalItems ? (warehouse.premiumsCount / warehouse.totalItems) * 100 : 0}%` }} />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group hover:border-blue-100 transition-all">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-4 block">อะไหล่คงคลัง</span>
                    <div className="flex items-baseline gap-2 mb-6">
                        <span className="text-4xl font-black text-blue-600 tracking-tighter">{warehouse.sparesCount.toLocaleString()}</span>
                        <span className="text-[10px] font-bold text-gray-300 uppercase">ชิ้น</span>
                    </div>
                    <div className="w-full bg-gray-50 h-1.5 rounded-full overflow-hidden border border-gray-100 shadow-inner">
                        <div className="bg-blue-500 h-full transition-all duration-1000 group-hover:bg-blue-400" style={{ width: `${warehouse.totalItems ? (warehouse.sparesCount / warehouse.totalItems) * 100 : 0}%` }} />
                    </div>
                </div>

                <div className="bg-rose-50/50 p-6 rounded-3xl border border-rose-100 shadow-sm relative overflow-hidden group hover:border-rose-100 transition-all">
                    <div className="absolute top-0 right-0 p-4 text-rose-500/10 group-hover:scale-110 transition-transform duration-500"><TbAlertTriangle size={80} /></div>
                    <span className="text-[9px] font-bold text-rose-400 uppercase tracking-widest mb-4 block">รายการวิกฤต (Low Stock)</span>
                    <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-black text-rose-600 tracking-tighter">{warehouse.lowStockCount}</span>
                        <span className="text-[10px] font-bold text-rose-400 uppercase">แจ้งเตือน</span>
                    </div>
                    <div className="mt-6 flex items-center gap-2">
                        <div className="flex -space-x-1.5">
                            {[1, 2, 3].map(i => <div key={i} className="w-5 h-5 rounded-full border border-white bg-rose-200" />)}
                        </div>
                        <span className="text-[9px] font-bold text-rose-400 uppercase tracking-widest leading-none">+ ต้องเติมสินค้าด่วน</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
                {/* Inventory Table */}
                <div className="lg:col-span-2 flex flex-col">
                    <div className="bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden flex flex-col h-full border-b-4 border-b-gray-100 hover:border-gray-200 transition-colors">
                        <div className="px-6 py-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/20">
                            <div className="flex items-center gap-3">
                                <div className="w-1 h-5 bg-gray-900 rounded-full" />
                                <SectionTitle className="text-base font-bold text-gray-800 tracking-tight uppercase">รายการสินค้าภายในคลัง</SectionTitle>
                            </div>
                            <button className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider ${warehouseSecondaryButtonClass}`}>
                                <TbExternalLink size={14} /> ดูรายการทั้งหมด
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[600px]">
                                <thead>
                                    <tr className="bg-gray-50/30 text-gray-400 text-[9px] font-bold uppercase tracking-widest border-b border-gray-100">
                                        <th className="px-6 py-4">รหัสสินค้า (SKU)</th>
                                        <th className="px-6 py-4">ชื่อรายการสินค้า</th>
                                        <th className="px-6 py-4 text-right">คงเหลือ</th>
                                        <th className="px-6 py-4 text-center">สถานะ</th>
                                        <th className="px-6 py-4 text-center">จัดการ</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 text-sm">
                                    {items.map((item, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50/50 transition-colors group text-xs font-semibold">
                                            <td className="px-6 py-4 font-bold text-primary-600 tracking-tight">{item.code}</td>
                                            <td className="px-6 py-4 text-gray-700">{item.name}</td>
                                            <td className="px-6 py-4 text-right font-black text-gray-900 tracking-tighter text-sm">{item.qty.toLocaleString()}</td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider border shadow-sm ${item.status === 'Healthy' ? 'bg-primary-50 text-primary-600 border-primary-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                                                    {item.status === 'Healthy' ? 'ปกติ' : 'วิกฤต'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <button 
                                                    onClick={() => handleAdjustClick(item)}
                                                    className="p-2 bg-white border border-gray-100 rounded-lg text-gray-400 hover:text-primary-600 hover:border-primary-200 transition-all shadow-sm hover:shadow-primary-100 active:scale-90"
                                                    title="ปรับปรุงยอดสต็อก"
                                                >
                                                    <TbEdit size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-4 bg-gray-50/20 text-center border-t border-gray-50 mt-auto">
                            <button className="text-[10px] font-bold text-gray-300 uppercase tracking-widest hover:text-gray-900 transition-colors">
                                + Load More Items
                            </button>
                        </div>
                    </div>
                </div>

                {/* Movement History */}
                <div className="flex flex-col">
                    <div className="bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden flex flex-col h-full border-b-4 border-b-gray-100 hover:border-gray-200 transition-colors">
                        <div className="px-6 py-6 border-b border-gray-50 flex items-center gap-3 bg-gray-50/20">
                            <div className="p-2 bg-white border border-gray-100 rounded-lg text-gray-400 shadow-sm"><TbHistory size={18} /></div>
                            <SectionTitle as="h3" className="text-base font-bold text-gray-800 tracking-tight uppercase">Timeline กิจกรรม</SectionTitle>
                        </div>
                        <div className="p-6 space-y-8 flex-1 relative overflow-y-auto custom-scrollbar">
                            <div className="absolute left-[37px] top-8 bottom-8 w-0.5 bg-gray-100" />
                            {[
                                { type: 'รับเข้า', detail: 'รับสินค้าจาก สนญ.', time: '2 ชม. ที่แล้ว', qty: '+50' },
                                { type: 'เบิกจ่าย', detail: 'เบิกจ่ายให้ลูกค้า', time: '4 ชม. ที่แล้ว', qty: '-1' },
                                { type: 'โอนย้าย', detail: 'โอนไปคลังของแถม', time: 'เมื่อวาน 16:45', qty: '-10' },
                                { type: 'รับเข้า', detail: 'คืนสินค้าจากลูกค้า', time: '23 เม.ย. 10:20', qty: '+2' },
                            ].map((log, idx) => (
                                <div key={idx} className="flex gap-5 relative group">
                                    <div className={`w-8 h-8 rounded-xl border-2 flex-shrink-0 z-10 bg-white flex items-center justify-center transition-all duration-300 shadow-sm ${
                                        log.type === 'รับเข้า' ? 'border-primary-50' :
                                        log.type === 'เบิกจ่าย' ? 'border-primary-50' : 'border-blue-50'
                                        }`}>
                                        <div className={`w-2 h-2 rounded-full ${
                                            log.type === 'รับเข้า' ? 'bg-primary-500' :
                                            log.type === 'เบิกจ่าย' ? 'bg-primary-500' : 'bg-blue-500'
                                            }`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start gap-3 mb-0.5">
                                            <SectionTitle as="h4" className="text-xs font-bold text-gray-900 tracking-tight leading-snug group-hover:text-primary-600 transition-colors">{log.detail}</SectionTitle>
                                            <span className={`text-xs font-black tracking-tighter whitespace-nowrap ${log.qty.startsWith('+') ? 'text-primary-600' : 'text-rose-600'}`}>{log.qty}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                                            <span>{log.type}</span>
                                            <span className="w-0.5 h-0.5 rounded-full bg-primary-100" />
                                            <span>{log.time}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Stock Adjustment Modal */}
            <StockAdjustmentModal 
                isOpen={isAdjustModalOpen}
                onClose={() => setIsAdjustModalOpen(false)}
                item={selectedItem}
                onSave={handleSaveAdjustment}
            />
        </div>
    );
};