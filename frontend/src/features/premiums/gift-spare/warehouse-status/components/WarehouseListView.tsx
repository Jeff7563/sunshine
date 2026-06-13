/**
 * Component "หน้ารายการคลังสินค้า" (Warehouse List View)
 * ทำหน้าที่แสดงภาพรวมของคลังสินค้าทั้งหมด สามารถสลับมุมมองได้ทั้งแบบ Grid (การ์ด) และ Table (ตาราง)
 * คุณสมบัติหลัก:
 * 1. แสดงสถิติรวม (จำนวนคลัง, สินค้าทั้งหมด, รายการที่สต๊อกต่ำ)
 * 2. ค้นหาคลังสินค้าจากชื่อหรือสถานที่
 * 3. ปุ่มสำหรับเพิ่มคลังสินค้าใหม่ และเข้าสู่หน้ารายละเอียดของแต่ละคลัง
 */
import React, { useState, useMemo } from 'react';
import {
    TbBuildingWarehouse,
    TbMapPin,
    TbChevronRight,
    TbCheck,
    TbLayoutGrid,
    TbLayoutList,
    TbPlus
} from 'react-icons/tb';
import { SearchBar, ScrollToTop } from '../../../../stock/components';
import { PremiumsPageHeader } from '../../../components';
import { WarehouseStock, getWarehouseStatusLabel } from '../types';
import {
    warehousePrimaryButtonClass,
    warehouseIconButtonClass,
    getWarehouseToggleButtonClass,
    warehouseSubTitleClass
} from './buttonStyles';

import { SectionTitle, BodyText } from '@/features/premiums/components';


interface WarehouseListViewProps {
    warehouses: WarehouseStock[];
    onBack?: () => void;
    onAdd: () => void;
    onSelect: (warehouse: WarehouseStock) => void;
}

export const WarehouseListView: React.FC<WarehouseListViewProps> = ({ warehouses, onBack, onAdd, onSelect }) => {
    const [search, setSearch] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

    const stats = useMemo(() => {
        return {
            totalWarehouses: warehouses.length,
            totalItems: warehouses.reduce((sum, w) => sum + w.totalItems, 0),
            totalLowStock: warehouses.reduce((sum, w) => sum + w.lowStockCount, 0),
            activeWarehouses: warehouses.filter(w => w.status === 'active').length
        };
    }, [warehouses]);

    const filteredWarehouses = warehouses.filter(w =>
        w.name.toLowerCase().includes(search.toLowerCase()) ||
        w.location.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            {/* Header Section */}
            <div className="bg-[#0A0A0A] px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-white/10 text-primary-400">
                        <TbBuildingWarehouse size={22} />
                    </div>
                    <div>
                        <SectionTitle as="h3" className="text-base font-semibold leading-tight text-white">
                            สถานะคลังสินค้าทั้งหมด
                        </SectionTitle>
                    </div>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                    <SearchBar
                        value={search}
                        onChange={(val) => setSearch(val)}
                        placeholder="พิมพ์ชื่อคลัง หรือสถานที่..."
                    />

                    <div className="flex bg-white/10 p-1 rounded-lg border border-white/10">
                        <button onClick={() => setViewMode('grid')} className={getWarehouseToggleButtonClass(viewMode === 'grid')}><TbLayoutGrid size={16} /></button>
                        <button onClick={() => setViewMode('table')} className={getWarehouseToggleButtonClass(viewMode === 'table')}><TbLayoutList size={16} /></button>
                    </div>
                    
                    <button onClick={onAdd} className="bg-white text-gray-900 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary-500 hover:text-white transition-all">
                        <TbPlus size={18} className="mr-1 inline" /> เพิ่มคลัง
                    </button>
                </div>
            </div>

            <section className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm relative overflow-hidden transition-all duration-300">
                <div className="flex items-center justify-end">
                    <div className="flex items-center gap-10">
                        <div className="flex flex-col items-end gap-1">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">สต๊อกต่ำกว่าเกณฑ์</span>
                            <span className="text-xl font-black text-rose-500 tracking-tight">{stats.totalLowStock} <span className="text-xs text-gray-300 font-bold">รายการ</span></span>
                        </div>
                        <div className="w-px h-10 bg-gray-100" />
                        <div className="flex flex-col items-end gap-1">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">คลังที่ใช้งานอยู่</span>
                            <span className="text-xl font-black text-primary-500 tracking-tight">{stats.activeWarehouses} <span className="text-xs text-gray-300 font-bold">แห่ง</span></span>
                        </div>
                    </div>
                </div>
            </section>

            <div className="mt-4 pb-12">
                {viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                        {filteredWarehouses.map(w => (
                            <div key={w.id} className="bg-white border border-gray-100 rounded-[2rem] shadow-sm hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-500 group overflow-hidden flex flex-col relative border-b-[3px] hover:border-b-primary-500">
                                <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50 relative">
                                    <div className="p-3.5 bg-white text-gray-400 rounded-2xl shadow-inner border border-gray-100 group-hover:text-primary-500 group-hover:bg-primary-50 transition-all duration-300">
                                        <TbBuildingWarehouse size={28} />
                                    </div>
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm border ${w.status === 'active' ? 'bg-primary-50 text-primary-600 border-primary-100' : 'bg-gray-100 text-gray-400 border-gray-200'}`}>
                                        {getWarehouseStatusLabel(w.status)}
                                    </span>
                                </div>

                                <div className="p-8 flex-1 flex flex-col">
                                    <SectionTitle as="h3" className="text-xl font-black text-gray-900 mb-1.5 tracking-tight group-hover:text-primary-600 transition-colors">
                                        {w.name}
                                    </SectionTitle>
                                    <div className="flex items-center gap-2 text-gray-400 mb-8">
                                        <TbMapPin size={16} className="text-gray-300" />
                                        <span className="text-xs font-bold uppercase tracking-wide">{w.location}</span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mt-auto mb-6">
                                        <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 group-hover:border-primary-100 group-hover:bg-primary-50/30 transition-colors">
                                            <BodyText className="text-[10px] font-medium text-gray-400 mb-1 uppercase tracking-widest">ของแถม</BodyText>
                                            <BodyText className="text-2xl font-medium text-gray-800 tracking-tighter">{w.premiumsCount.toLocaleString()}</BodyText>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 group-hover:border-blue-100 group-hover:bg-blue-50/30 transition-colors">
                                            <BodyText className="text-[10px] font-medium text-gray-400 mb-1 uppercase tracking-widest">อะไหล่</BodyText>
                                            <BodyText className="text-2xl font-medium text-gray-800 tracking-tighter">{w.sparesCount.toLocaleString()}</BodyText>
                                        </div>
                                    </div>

                                    {w.lowStockCount > 0 ? (
                                        <div className="p-4 bg-rose-50/50 rounded-2xl border border-rose-100 flex items-center justify-between group/alert">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                                                <span className="text-[11px] font-black uppercase tracking-widest text-rose-600">วิกฤต {w.lowStockCount} SKU</span>
                                            </div>
                                            <TbChevronRight className="text-rose-400" size={18} />
                                        </div>
                                    ) : (
                                        <div className="p-4 bg-primary-50/30 rounded-2xl border border-primary-100 flex items-center gap-2">
                                            <TbCheck className="text-primary-500" size={18} />
                                            <span className="text-[11px] font-black uppercase tracking-widest text-primary-600">สถานะปกติ</span>
                                        </div>
                                    )}

                                    <button
                                        onClick={() => onSelect(w)}
                                        className={`mt-6 w-full py-4 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] transition-all duration-300 bg-gray-900 text-white hover:bg-primary-500 shadow-lg shadow-gray-200 hover:shadow-primary-200`}
                                    >
                                        จัดการคลังสินค้า
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50/30 text-gray-400 text-[10px] font-bold uppercase tracking-widest border-b border-gray-100">
                                    <th className="px-8 py-5">คลังสินค้า / สถานที่ตั้ง</th>
                                    <th className="px-8 py-5 text-right">จำนวนสินค้าคงคลัง</th>
                                    <th className="px-8 py-5 text-center">สถานะสต็อก</th>
                                    <th className="px-8 py-5">ผู้รับผิดชอบ</th>
                                    <th className="px-8 py-5 text-center">จัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-sm">
                                {filteredWarehouses.map(w => (
                                    <tr key={w.id} className="hover:bg-gray-50/50 transition-all group last:border-0">
                                        <td className="px-8 py-5">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-gray-800 text-sm tracking-tight mb-1 group-hover:text-primary-600 transition-colors">{w.name}</span>
                                                <div className="flex items-center gap-2 text-gray-400 font-semibold text-xs uppercase tracking-wide">
                                                    <TbMapPin size={12} className="text-gray-300" />
                                                    <span>{w.location}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <div className="flex flex-col items-end gap-1">
                                                <span className="text-lg font-black text-gray-900 tracking-tighter">{w.totalItems.toLocaleString()}</span>
                                                <div className="flex gap-3">
                                                    <span className="text-[10px] font-bold text-primary-400 uppercase">ของแถม: {w.premiumsCount}</span>
                                                    <span className="text-[10px] font-bold text-blue-400 uppercase">อะไหล่: {w.sparesCount}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-center">
                                            {w.lowStockCount > 0 ? (
                                                <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-50 text-rose-600 rounded-full border border-rose-100 font-bold text-[10px] uppercase tracking-wider">
                                                    <div className="w-1 h-1 rounded-full bg-rose-500 animate-pulse" />
                                                    <span>{w.lowStockCount} สต็อกต่ำ</span>
                                                </div>
                                            ) : (
                                                <span className="px-3 py-1 bg-primary-50 text-primary-600 rounded-full border border-primary-100 text-[10px] font-bold uppercase tracking-wider">ปกติ</span>
                                            )}
                                        </td>
                                        <td className="px-8 py-5 font-semibold text-gray-600">{w.manager}</td>
                                        <td className="px-8 py-5 text-center">
                                            <button
                                                onClick={() => onSelect(w)}
                                                className={`p-2.5 rounded-xl ${warehouseIconButtonClass}`}
                                            >
                                                <TbChevronRight size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Minimalist Summary Footer */}
                <div className="bg-white rounded-3xl border border-gray-100 px-10 py-8 flex flex-col md:flex-row items-center justify-between shadow-sm mt-8 relative overflow-hidden group">
                    <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
                        <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">จำนวนคลังทั้งหมด</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-black tracking-tighter text-gray-900 group-hover:text-primary-500 transition-colors">{stats.totalWarehouses}</span>
                                <span className="text-xs font-bold text-gray-300 uppercase tracking-widest">Units</span>
                            </div>
                        </div>
                        <div className="hidden md:block w-px h-12 bg-gray-100 group-hover:bg-primary-100 transition-colors" />
                        <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">รายการสต๊อกต่ำ</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-black tracking-tighter text-rose-500">{stats.totalLowStock}</span>
                                <span className="text-xs font-bold text-gray-300 uppercase tracking-widest">Alerts</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 md:mt-0 flex flex-col items-center md:items-end gap-1.5 relative z-10">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">ยอดรวมสินค้าคงคลังรวม</span>
                        <div className="flex items-baseline gap-3">
                            <span className="text-5xl font-black text-gray-900 tracking-tighter leading-none group-hover:text-primary-600 transition-colors duration-500">
                                {stats.totalItems.toLocaleString()}
                            </span>
                            <span className="text-xl font-bold text-gray-300 uppercase tracking-tighter">ชิ้น</span>
                        </div>
                    </div>
                </div>
            </div>
            <ScrollToTop />
        </div>
    );
};