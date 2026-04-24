/**
 * หน้า "สถานะคลังทั้งหมด" (Warehouse Status Overview)
 * ทำหน้าที่:
 * 1. แสดงรายการคลังสินค้าและสาขาที่จัดเก็บสินค้าพรีเมียม
 * 2. สรุปภาพรวมจำนวนสินค้าคงคลังและรายการที่สต๊อกต่ำ (Low Stock)
 * 3. ค้นหาและกรองข้อมูลคลังสินค้าตามชื่อหรือสถานที่
 */
import React, { useState, useMemo } from 'react';
import { 
    TbBuildingWarehouse, 
    TbBox, 
    TbAlertTriangle, 
    TbTruckDelivery, 
    TbSearch, 
    TbFilter,
    TbChevronRight,
    TbArrowRight,
    TbLayoutGrid,
    TbListDetails
} from 'react-icons/tb';

interface WarehouseStock {
    id: number;
    name: string;
    location: string;
    totalItems: number;
    premiumsCount: number;
    sparesCount: number;
    lowStockCount: number;
    lastMovement: string;
    manager: string;
    status: 'active' | 'full' | 'maintenance';
}

const WarehouseStatusPage: React.FC = () => {
    const [search, setSearch] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

    // Mock data for warehouses
    const warehouses: WarehouseStock[] = [
        {
            id: 1,
            name: 'คลังสินค้าหลัก (Main Warehouse)',
            location: 'อาคาร A ชั้น 1',
            totalItems: 1250,
            premiumsCount: 800,
            sparesCount: 450,
            lowStockCount: 12,
            lastMovement: '2024-04-24 10:30',
            manager: 'สมชาย สายลม',
            status: 'active'
        },
        {
            id: 2,
            name: 'คลังของแถม (Gift Storage)',
            location: 'อาคาร B ชั้น 2',
            totalItems: 3420,
            premiumsCount: 3420,
            sparesCount: 0,
            lowStockCount: 5,
            lastMovement: '2024-04-24 09:15',
            manager: 'วิภาวี สุขใจ',
            status: 'active'
        },
        {
            id: 3,
            name: 'คลังอะไหล่ (Spare Parts Storage)',
            location: 'อาคาร C ชั้น 1',
            totalItems: 890,
            premiumsCount: 0,
            sparesCount: 890,
            lowStockCount: 28,
            lastMovement: '2024-04-23 16:45',
            manager: 'ธวัชชัย แข็งแรง',
            status: 'active'
        },
        {
            id: 4,
            name: 'คลังหน้าร้าน (Showroom Display)',
            location: 'โชว์รูม ชั้น 1',
            totalItems: 120,
            premiumsCount: 120,
            sparesCount: 0,
            lowStockCount: 2,
            lastMovement: '2024-04-24 11:00',
            manager: 'รุ่งนภา แจ่มใส',
            status: 'active'
        },
        {
            id: 5,
            name: 'คลังพักสินค้า (Buffer Zone)',
            location: 'โซนรับสินค้า D',
            totalItems: 450,
            premiumsCount: 300,
            sparesCount: 150,
            lowStockCount: 0,
            lastMovement: '2024-04-24 13:20',
            manager: 'ปิยะ พัฒนา',
            status: 'active'
        }
    ];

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
        <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Section */}
            <header className="bg-white rounded-[24px] border border-gray-100 p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-5">
                    <div className="p-4 bg-orange-50 text-orange-600 rounded-[20px] shadow-inner">
                        <TbBuildingWarehouse size={32} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-gray-800 tracking-tight">สถานะคลังทั้งหมด</h1>
                        <p className="text-sm text-gray-500 mt-1 font-medium">ภาพรวมการจัดเก็บของแถมและอะไหล่ทุกสาขา</p>
                    </div>
                </div>
                <div className="flex gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-80">
                        <TbSearch size={22} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input 
                            type="text"
                            placeholder="ค้นหาชื่อคลัง หรือสถานที่..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:border-teal-500 outline-none transition-all text-base font-bold shadow-sm"
                        />
                    </div>
                    <button className="p-4 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-teal-600 hover:border-teal-100 transition-all shadow-sm group">
                        <TbFilter size={24} className="group-hover:rotate-12 transition-transform" />
                    </button>
                </div>
            </header>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                    <div className="absolute -right-4 -top-4 text-gray-50 group-hover:text-teal-50 group-hover:scale-110 transition-all duration-500">
                        <TbBuildingWarehouse size={120} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-sm font-black text-gray-400 uppercase tracking-[2px]">คลังสินค้าทั้งหมด</p>
                        <div className="mt-4 flex items-baseline gap-2">
                            <span className="text-2xl font-black text-gray-800">{stats.totalWarehouses}</span>
                            <span className="text-lg font-bold text-gray-400">แห่ง</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                    <div className="absolute -right-4 -top-4 text-gray-50 group-hover:text-teal-50 group-hover:scale-110 transition-all duration-500">
                        <TbBox size={120} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-sm font-black text-gray-400 uppercase tracking-[2px]">จำนวนสินค้าคงคลัง</p>
                        <div className="mt-4 flex items-baseline gap-2">
                            <span className="text-2xl font-black text-orange-600">{stats.totalItems.toLocaleString()}</span>
                            <span className="text-lg font-bold text-gray-400">รายการ</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-[32px] border border-rose-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                    <div className="absolute -right-4 -top-4 text-rose-50 group-hover:text-rose-100 group-hover:scale-110 transition-all duration-500">
                        <TbAlertTriangle size={120} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-sm font-black text-rose-400 uppercase tracking-[2px]">รายการที่สต๊อกต่ำ</p>
                        <div className="mt-4 flex items-baseline gap-2">
                            <span className="text-2xl font-black text-rose-600">{stats.totalLowStock}</span>
                            <span className="text-lg font-bold text-gray-400">รายการ</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                    <div className="absolute -right-4 -top-4 text-gray-50 group-hover:text-amber-50 group-hover:scale-110 transition-all duration-500">
                        <TbTruckDelivery size={120} />
                    </div>
                    <div className="relative z-10">
                        <p className="text-sm font-black text-gray-400 uppercase tracking-[2px]">สถานะเปิดใช้งาน</p>
                        <div className="mt-4 flex items-baseline gap-2">
                            <span className="text-2xl font-black text-amber-500">{stats.activeWarehouses}</span>
                            <span className="text-lg font-bold text-gray-400">ปกติ</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* View Mode & Filter */}
            <div className="flex justify-between items-center px-2">
                <div className="flex gap-4">
                    <button 
                        onClick={() => setViewMode('grid')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-sm transition-all ${viewMode === 'grid' ? 'bg-teal-600 text-white shadow-lg shadow-teal-100' : 'bg-white text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                    >
                        <TbLayoutGrid size={20} /> แบบตารางการ์ด
                    </button>
                    <button 
                        onClick={() => setViewMode('table')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-sm transition-all ${viewMode === 'table' ? 'bg-teal-600 text-white shadow-lg shadow-teal-100' : 'bg-white text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                    >
                        <TbListDetails size={20} /> แบบรายการละเอียด
                    </button>
                </div>
            </div>

            {/* Warehouse List */}
            {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {filteredWarehouses.map((warehouse) => (
                        <div 
                            key={warehouse.id}
                            className="bg-white rounded-[40px] border border-gray-100 shadow-sm hover:shadow-2xl hover:border-teal-500/20 transition-all duration-500 group flex flex-col"
                        >
                            <div className="p-8 pb-4">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="p-4 bg-teal-50 text-teal-600 rounded-2xl group-hover:bg-teal-600 group-hover:text-white transition-all duration-500">
                                        <TbBuildingWarehouse size={28} />
                                    </div>
                                    <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-xs font-black uppercase tracking-wider">
                                        {warehouse.status}
                                    </span>
                                </div>
                                <h3 className="text-xl font-black text-gray-800 mb-2 group-hover:text-teal-600 transition-colors line-clamp-1">{warehouse.name}</h3>
                                <p className="text-gray-400 font-bold flex items-center gap-2 text-sm">
                                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                                    {warehouse.location}
                                </p>
                            </div>

                            <div className="px-8 py-6 border-y border-gray-50 grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ของแถมคงเหลือ</p>
                                    <p className="text-2xl font-black text-gray-800">{warehouse.premiumsCount.toLocaleString()}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">อะไหล่คงเหลือ</p>
                                    <p className="text-2xl font-black text-gray-800">{warehouse.sparesCount.toLocaleString()}</p>
                                </div>
                            </div>

                            <div className="p-8 pt-6 flex flex-col gap-6">
                                {warehouse.lowStockCount > 0 && (
                                    <div className="flex items-center gap-3 bg-rose-50 p-4 rounded-2xl border border-rose-100 animate-pulse">
                                        <TbAlertTriangle className="text-rose-600 flex-shrink-0" size={20} />
                                        <p className="text-sm font-black text-rose-700">มีสินค้า {warehouse.lowStockCount} รายการที่ต้องเติมด่วน</p>
                                    </div>
                                )}
                                
                                <div className="flex justify-between items-center text-sm font-bold text-gray-400">
                                    <p>ผู้จัดการ: <span className="text-gray-700">{warehouse.manager}</span></p>
                                    <p className="text-[11px] font-medium">{warehouse.lastMovement}</p>
                                </div>

                                <button className="w-full py-4 bg-gray-50 text-gray-600 rounded-2xl font-black text-sm hover:bg-teal-600 hover:text-white hover:shadow-xl hover:shadow-teal-100 transition-all duration-300 flex items-center justify-center gap-2 group/btn">
                                    ดูรายละเอียดสต๊อก <TbArrowRight className="group-hover/btn:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white rounded-[32px] border border-gray-100 shadow-xl overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50/50 border-b border-gray-100">
                            <tr>
                                <th className="px-8 py-6 text-sm font-black text-gray-400 uppercase tracking-widest">ชื่อคลังสินค้า / สถานที่</th>
                                <th className="px-8 py-6 text-sm font-black text-gray-400 uppercase tracking-widest text-right">ของแถม</th>
                                <th className="px-8 py-6 text-sm font-black text-gray-400 uppercase tracking-widest text-right">อะไหล่</th>
                                <th className="px-8 py-6 text-sm font-black text-gray-400 uppercase tracking-widest text-right">สต๊อกต่ำ</th>
                                <th className="px-8 py-6 text-sm font-black text-gray-400 uppercase tracking-widest">การเคลื่อนไหวล่าสุด</th>
                                <th className="px-8 py-6"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredWarehouses.map((warehouse) => (
                                <tr key={warehouse.id} className="hover:bg-teal-50/30 transition-colors group">
                                    <td className="px-8 py-6">
                                        <p className="text-base font-black text-gray-800 group-hover:text-teal-600 transition-colors">{warehouse.name}</p>
                                        <p className="text-sm font-bold text-gray-400 mt-1">{warehouse.location}</p>
                                    </td>
                                    <td className="px-8 py-6 text-right font-black text-gray-700 text-lg">{warehouse.premiumsCount.toLocaleString()}</td>
                                    <td className="px-8 py-6 text-right font-black text-gray-700 text-lg">{warehouse.sparesCount.toLocaleString()}</td>
                                    <td className="px-8 py-6 text-right">
                                        {warehouse.lowStockCount > 0 ? (
                                            <span className="px-4 py-1 bg-rose-100 text-rose-600 rounded-lg text-sm font-black">{warehouse.lowStockCount}</span>
                                        ) : (
                                            <span className="text-emerald-500 font-bold text-sm">ปกติ</span>
                                        )}
                                    </td>
                                    <td className="px-8 py-6 text-sm font-bold text-gray-400">{warehouse.lastMovement}</td>
                                    <td className="px-8 py-6 text-right">
                                        <button className="p-3 hover:bg-teal-600 hover:text-white rounded-xl text-gray-300 transition-all">
                                            <TbChevronRight size={24} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default WarehouseStatusPage;
