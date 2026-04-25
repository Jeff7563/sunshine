/**
 * หน้า "สถานะคลังทั้งหมด" (Warehouse Status Overview)
 * ทำหน้าที่:
 * 1. แสดงรายการคลังสินค้าและสาขาที่จัดเก็บสินค้าพรีเมียม
 * 2. สรุปภาพรวมจำนวนสินค้าคงคลังและรายการที่สต๊อกต่ำ (Low Stock)
 * 3. ค้นหาและกรองข้อมูลคลังสินค้าตามชื่อหรือสถานที่
 * 4. เพิ่มคลังสินค้าใหม่เข้าระบบ
 */
import React, { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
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
    TbListDetails,
    TbPlus,
    TbX,
    TbCheck,
    TbArrowLeft,
    TbUser,
    TbMapPin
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
    const [view, setView] = useState<'list' | 'add'>('list');
    const [search, setSearch] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

    // Mock data for warehouses
    const [warehouses, setWarehouses] = useState<WarehouseStock[]>([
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
        }
    ]);

    const [newWarehouse, setNewWarehouse] = useState({
        name: '',
        location: '',
        manager: '',
        status: 'active' as const
    });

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

    const handleAddWarehouse = () => {
        if (!newWarehouse.name || !newWarehouse.location) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณาระบุชื่อคลังและสถานที่', 'warning');
            return;
        }

        const nw: WarehouseStock = {
            id: warehouses.length + 1,
            name: newWarehouse.name,
            location: newWarehouse.location,
            manager: newWarehouse.manager || 'ยังไม่ได้ระบุ',
            totalItems: 0,
            premiumsCount: 0,
            sparesCount: 0,
            lowStockCount: 0,
            lastMovement: '-',
            status: newWarehouse.status
        };

        setWarehouses([...warehouses, nw]);
        void Swal.fire('สำเร็จ', 'เพิ่มคลังสินค้าใหม่เรียบร้อยแล้ว', 'success');
        setView('list');
        setNewWarehouse({ name: '', location: '', manager: '', status: 'active' });
    };

    // --- VIEW: LIST ---
    if (view === 'list') {
        return (
            <div className="p-6 bg-gray-50 min-h-screen space-y-6">
                {/* Header Section */}
                <div className="flex justify-between items-center bg-white p-6 border border-gray-200 rounded-lg shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-orange-600 text-white rounded">
                            <TbBuildingWarehouse size={28} />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-800">สถานะคลังสินค้าพรีเมียม</h1>
                            <p className="text-xs text-gray-500">ตรวจสอบและจัดการคลังเก็บของแถม/อะไหล่ ทั้งหมด</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setView('add')} className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-sm">
                            <TbPlus size={18} /> เพิ่มคลังใหม่
                        </button>
                    </div>
                </div>

                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-sm">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">คลังทั้งหมด</p>
                        <p className="text-2xl font-bold text-gray-800">{stats.totalWarehouses} <span className="text-sm font-normal text-gray-400">แห่ง</span></p>
                    </div>
                    <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-sm">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">สินค้าคงคลังรวม</p>
                        <p className="text-2xl font-bold text-orange-600">{stats.totalItems.toLocaleString()} <span className="text-sm font-normal text-gray-400">รายการ</span></p>
                    </div>
                    <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-sm border-l-4 border-l-red-500">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">สต๊อกต่ำกว่าเกณฑ์</p>
                        <p className="text-2xl font-bold text-red-600">{stats.totalLowStock} <span className="text-sm font-normal text-gray-400">รายการ</span></p>
                    </div>
                    <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-sm">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">คลังที่เปิดใช้งาน</p>
                        <p className="text-2xl font-bold text-green-600">{stats.activeWarehouses} <span className="text-sm font-normal text-gray-400">แห่ง</span></p>
                    </div>
                </div>

                {/* Search & View Mode */}
                <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input 
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded text-sm focus:border-orange-500 outline-none"
                            placeholder="ค้นหาชื่อคลัง หรือสถานที่..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="flex bg-gray-200 p-1 rounded-lg">
                        <button onClick={() => setViewMode('grid')} className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${viewMode === 'grid' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Grid</button>
                        <button onClick={() => setViewMode('table')} className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${viewMode === 'table' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>Table</button>
                    </div>
                </div>

                {/* Main Content */}
                {viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredWarehouses.map(w => (
                            <div key={w.id} className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-all group overflow-hidden">
                                <div className="p-5 border-b border-gray-100 flex justify-between items-start">
                                    <div className="p-2 bg-orange-50 text-orange-600 rounded">
                                        <TbBuildingWarehouse size={24} />
                                    </div>
                                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${w.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                        {w.status}
                                    </span>
                                </div>
                                <div className="p-5 space-y-4">
                                    <div>
                                        <h3 className="font-bold text-gray-800 group-hover:text-orange-600 transition-colors">{w.name}</h3>
                                        <p className="text-xs text-gray-400 flex items-center gap-1 mt-1"><TbMapPin size={12} /> {w.location}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 pt-2">
                                        <div className="p-3 bg-gray-50 rounded">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase">ของแถม</p>
                                            <p className="text-lg font-bold text-gray-700">{w.premiumsCount}</p>
                                        </div>
                                        <div className="p-3 bg-gray-50 rounded">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase">อะไหล่</p>
                                            <p className="text-lg font-bold text-gray-700">{w.sparesCount}</p>
                                        </div>
                                    </div>
                                    {w.lowStockCount > 0 && (
                                        <div className="flex items-center gap-2 text-red-500 bg-red-50 p-2 rounded text-xs font-bold border border-red-100">
                                            <TbAlertTriangle size={16} /> สต๊อกต่ำ {w.lowStockCount} รายการ
                                        </div>
                                    )}
                                    <div className="pt-2 flex justify-between items-center border-t border-gray-50 mt-2">
                                        <div className="text-[11px] text-gray-400">
                                            ผู้ดูแล: <span className="text-gray-600 font-bold">{w.manager}</span>
                                        </div>
                                        <button className="text-orange-600 hover:underline text-xs font-bold">ดูรายละเอียด</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 text-gray-500 text-[11px] font-bold uppercase border-b border-gray-200">
                                    <th className="px-6 py-3">คลัง / สถานที่</th>
                                    <th className="px-6 py-3 text-right">ของแถม</th>
                                    <th className="px-6 py-3 text-right">อะไหล่</th>
                                    <th className="px-6 py-3 text-center">สต๊อกต่ำ</th>
                                    <th className="px-6 py-3">ผู้ดูแล</th>
                                    <th className="px-6 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {filteredWarehouses.map(w => (
                                    <tr key={w.id} className="hover:bg-orange-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <p className="font-bold text-gray-800">{w.name}</p>
                                            <p className="text-xs text-gray-400">{w.location}</p>
                                        </td>
                                        <td className="px-6 py-4 text-right font-bold">{w.premiumsCount}</td>
                                        <td className="px-6 py-4 text-right font-bold">{w.sparesCount}</td>
                                        <td className="px-6 py-4 text-center">
                                            {w.lowStockCount > 0 ? <span className="text-red-600 font-bold">{w.lowStockCount}</span> : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">{w.manager}</td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="text-orange-600 hover:text-orange-700 transition-colors"><TbChevronRight size={20} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        );
    }

    // --- VIEW: ADD ---
    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <div className="max-w-3xl mx-auto bg-white border border-gray-300 rounded shadow-md overflow-hidden flex flex-col">
                {/* Header Section */}
                <div className="bg-gray-200 px-4 py-2 border-b border-gray-300 flex justify-between items-center">
                    <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">เพิ่มคลังสินค้าใหม่</h2>
                    <button onClick={() => setView('list')} className="text-gray-500 hover:text-red-600 transition-colors">
                        <TbX size={18} />
                    </button>
                </div>

                <div className="p-8 space-y-6">
                    <div className="grid grid-cols-1 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-600">ชื่อคลังสินค้า <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <TbBuildingWarehouse className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input 
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded text-sm focus:border-orange-500 outline-none"
                                    placeholder="เช่น คลังสำนักงานใหญ่, Store A"
                                    value={newWarehouse.name}
                                    onChange={(e) => setNewWarehouse({...newWarehouse, name: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-600">สถานที่จัดเก็บ / ที่อยู่ <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <TbMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input 
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded text-sm focus:border-orange-500 outline-none"
                                    placeholder="ระบุอาคาร ชั้น หรือโซน"
                                    value={newWarehouse.location}
                                    onChange={(e) => setNewWarehouse({...newWarehouse, location: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-600">ผู้รับผิดชอบ / ผู้ดูแล</label>
                                <div className="relative">
                                    <TbUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input 
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded text-sm focus:border-orange-500 outline-none"
                                        placeholder="ชื่อพนักงานดูแลคลัง"
                                        value={newWarehouse.manager}
                                        onChange={(e) => setNewWarehouse({...newWarehouse, manager: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-600">สถานะเริ่มต้น</label>
                                <select 
                                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:border-orange-500 outline-none"
                                    value={newWarehouse.status}
                                    onChange={(e) => setNewWarehouse({...newWarehouse, status: e.target.value as any})}
                                >
                                    <option value="active">เปิดใช้งาน (Active)</option>
                                    <option value="full">คลังเต็ม (Full)</option>
                                    <option value="maintenance">ปิดปรับปรุง (Maintenance)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-gray-100 flex justify-end gap-3">
                        <button 
                            onClick={() => setView('list')}
                            className="px-6 py-2 border border-gray-300 text-gray-600 rounded font-bold hover:bg-gray-50 text-sm"
                        >
                            ยกเลิก
                        </button>
                        <button 
                            onClick={handleAddWarehouse}
                            className="flex items-center gap-2 px-8 py-2 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 shadow-md text-sm"
                        >
                            <TbCheck size={18} /> บันทึกเพิ่มคลัง
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WarehouseStatusPage;
