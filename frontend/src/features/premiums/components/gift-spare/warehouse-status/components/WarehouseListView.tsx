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
import { PageHeader, SearchBar, ScrollToTop } from '../../../../../stock/components';
import { WarehouseStock } from '../types';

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
            {/* Header Section Standard V4 */}
            <section className="bg-white rounded-[2rem] border border-slate-100 p-8 shadow-sm relative overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <PageHeader 
                        icon={TbBuildingWarehouse} 
                        title="สถานะคลังสินค้าทั้งหมด" 
                        onBack={onBack}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'สถานะคลังสินค้า', active: true }
                        ]} 
                    />
                    <div className="flex items-center gap-3">
                        <div className="flex bg-gray-100 p-1.5 rounded-xl border border-gray-200 shadow-inner shrink-0">
                            <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}><TbLayoutGrid size={20} /></button>
                            <button onClick={() => setViewMode('table')} className={`p-2 rounded-lg transition-all ${viewMode === 'table' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}><TbLayoutList size={20} /></button>
                        </div>
                        <button onClick={onAdd} className="flex items-center gap-2 px-6 py-3.5 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95">
                            <TbPlus size={22} /> เพิ่มคลังสินค้าใหม่
                        </button>
                    </div>
                </div>

                <div className="mt-8 flex flex-col md:flex-row gap-6 items-center justify-between border-t border-slate-50 pt-8">
                    <div className="w-full md:w-96">
                        <SearchBar 
                            value={search}
                            onChange={(val) => setSearch(val)}
                            placeholder="พิมพ์ชื่อคลัง หรือสถานที่..."
                        />
                    </div>
                    
                    <div className="flex items-center gap-8">
                        <div className="flex flex-col items-end gap-1">
                        <span className="text-xs font-medium text-gray-400">สต๊อกต่ำกว่าเกณฑ์</span>
                            <span className="text-lg font-semibold text-rose-500">{stats.totalLowStock} <span className="text-xs text-gray-300">รายการ</span></span>
                        </div>
                        <div className="w-px h-8 bg-gray-100" />
                        <div className="flex flex-col items-end gap-1">
                            <span className="text-xs font-medium text-gray-400">คลังที่ใช้งานอยู่</span>
                            <span className="text-lg font-semibold text-emerald-500">{stats.activeWarehouses} <span className="text-xs text-gray-300">แห่ง</span></span>
                        </div>
                    </div>
                </div>
            </section>

            <div className="mt-2 pb-12">
                {viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-4">
                        {filteredWarehouses.map(w => (
                            <div key={w.id} className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-xl transition-all group overflow-hidden flex flex-col">
                                <div className="p-8 border-b border-gray-50 flex justify-between items-start bg-slate-50/50 relative">
                                    <div className="p-4 bg-white text-orange-600 rounded-xl shadow-sm border border-gray-100 group-hover:scale-105 transition-transform">
                                        <TbBuildingWarehouse size={28} />
                                    </div>
                                    <span className={`px-4 py-1.5 rounded-full text-sm font-semibold shadow-sm ${w.status === 'active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-gray-100 text-gray-500 border border-gray-200'}`}>
                                        {w.status}
                                    </span>
                                </div>
                                <div className="p-8 flex-1 flex flex-col">
                                    <h2 className="text-base font-semibold text-gray-800 mb-1.5 group-hover:text-orange-600 transition-colors">{w.name}</h2>
                                    <div className="flex items-center gap-2 text-gray-400 mb-6">
                                        <TbMapPin size={14} />
                                        <span className="text-xs font-normal">{w.location}</span>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4 mt-auto">
                                        <div className="p-4 bg-orange-50/40 rounded-xl border border-orange-100/50">
                                            <p className="text-xs font-medium text-orange-400 mb-1 leading-none">ของแถม</p>
                                            <p className="text-lg font-semibold text-orange-600 leading-none">{w.premiumsCount}</p>
                                        </div>
                                        <div className="p-4 bg-blue-50/40 rounded-xl border border-blue-100/50">
                                            <p className="text-xs font-medium text-blue-400 mb-1 leading-none">อะไหล่</p>
                                            <p className="text-lg font-semibold text-blue-600 leading-none">{w.sparesCount}</p>
                                        </div>
                                    </div>

                                    {w.lowStockCount > 0 ? (
                                        <div className="mt-4 p-4 bg-rose-50 rounded-xl border border-rose-100 flex items-center justify-between group/alert">
                                            <div className="flex items-center gap-3">
                                                <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.5)]" />
                                                <span className="text-sm font-semibold text-rose-600">สต๊อกต่ำ {w.lowStockCount}</span>
                                            </div>
                                            <TbChevronRight className="text-rose-300 group-hover/alert:translate-x-1 transition-transform" size={16} />
                                        </div>
                                    ) : (
                                        <div className="mt-4 p-4 bg-emerald-50/50 rounded-xl border border-emerald-100/30 flex items-center gap-3">
                                            <TbCheck className="text-emerald-500" size={16} />
                                            <span className="text-sm font-semibold text-emerald-600">ปกติ</span>
                                        </div>
                                    )}
                                    
                                    <button 
                                        onClick={() => onSelect(w)}
                                        className="mt-8 w-full py-4 bg-[#0f172a] text-white rounded-xl text-sm font-semibold hover:bg-orange-600 transition-all shadow-lg active:scale-95 group/btn overflow-hidden relative"
                                    >
                                        <span className="relative z-10">จัดการคลังสินค้า</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden border-b-2 border-b-slate-100">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-slate-600 text-sm font-semibold border-b border-gray-200">
                                    <th className="px-8 py-4">คลังสินค้า / สถานที่ตั้ง</th>
                                    <th className="px-8 py-4 text-right">จำนวนสินค้า</th>
                                    <th className="px-8 py-4 text-center">สถานะสต๊อก</th>
                                    <th className="px-8 py-4">ผู้รับผิดชอบ</th>
                                    <th className="px-8 py-4 text-center">จัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {filteredWarehouses.map(w => (
                                    <tr key={w.id} className="hover:bg-orange-50/50 transition-all group border-b border-gray-50 last:border-0">
                                        <td className="px-8 py-5">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-gray-800 text-sm leading-none mb-1.5 group-hover:text-orange-600 transition-colors">{w.name}</span>
                                                <div className="flex items-center gap-2 text-gray-400">
                                                    <TbMapPin size={12} />
                                                    <span className="text-xs font-normal">{w.location}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <div className="flex flex-col items-end gap-1">
                                                <span className="text-sm font-semibold text-gray-900">{w.totalItems.toLocaleString()}</span>
                                                <div className="flex gap-2">
                                                    <span className="text-xs font-normal text-orange-400">P: {w.premiumsCount}</span>
                                                    <span className="text-xs font-normal text-blue-400">S: {w.sparesCount}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-center">
                                            {w.lowStockCount > 0 ? (
                                                <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-50 text-rose-600 rounded-full border border-rose-100">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                                                    <span className="text-sm font-semibold">{w.lowStockCount} สต๊อกต่ำ</span>
                                                </div>
                                            ) : (
                                                <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100 text-sm font-semibold">ปกติ</span>
                                            )}
                                        </td>
                                        <td className="px-8 py-5 font-semibold text-gray-600">{w.manager}</td>
                                        <td className="px-8 py-5 text-center">
                                            <button 
                                                onClick={() => onSelect(w)}
                                                className="p-3 bg-gray-50 rounded-xl text-gray-400 group-hover:bg-orange-600 group-hover:text-white transition-all shadow-inner"
                                            >
                                                <TbChevronRight size={20} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Dark Footer Summary */}
                <div className="bg-[#0f172a] rounded-2xl px-10 py-6 flex items-center justify-between text-white border-t border-slate-700 shadow-xl mt-8">
                    <div className="flex items-center gap-12">
                        <div className="flex flex-col gap-1">
                            <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">จำนวนคลังทั้งหมด</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-bold tracking-tight text-sky-400">{stats.totalWarehouses}</span>
                                <span className="text-sm font-normal text-slate-300 ml-0.5">คลัง</span>
                            </div>
                        </div>
                        <div className="w-px h-10 bg-slate-700" />
                        <div className="flex flex-col gap-1">
                            <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">จำนวนรายการสต๊อกต่ำ</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-bold tracking-tight text-rose-500">{stats.totalLowStock}</span>
                                <span className="text-sm font-normal text-slate-300 ml-0.5">รายการ</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                        <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">ยอดรวมสินค้าคงคลังทุกคลัง</span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-4xl font-bold text-orange-500 tracking-tight">
                                {stats.totalItems.toLocaleString()}
                            </span>
                            <span className="text-lg font-semibold text-orange-500">ชิ้น</span>
                        </div>
                    </div>
                </div>
            </div>
            <ScrollToTop />
        </div>
    );
};
