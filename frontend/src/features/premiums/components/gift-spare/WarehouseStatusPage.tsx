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
    TbAlertTriangle, 
    TbSearch, 
    TbChevronRight,
    TbPlus,
    TbCheck,
    TbUser,
    TbMapPin,
    TbArrowLeft,
    TbHistory,
    TbPackage,
    TbLayoutGrid,
    TbLayoutList,
    TbDotsVertical,
    TbExternalLink,
    TbInfoCircle,
    TbX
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
    const [view, setView] = useState<'list' | 'add' | 'detail'>('list');
    const [selectedWarehouse, setSelectedWarehouse] = useState<WarehouseStock | null>(null);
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
            void Swal.fire({ title: 'ข้อมูลไม่ครบ', text: 'กรุณาระบุชื่อคลังและสถานที่', icon: 'warning', confirmButtonColor: '#ea580c' });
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
        void Swal.fire({ title: 'สำเร็จ', text: 'เพิ่มคลังสินค้าใหม่เรียบร้อยแล้ว', icon: 'success', confirmButtonColor: '#ea580c' });
        setView('list');
        setNewWarehouse({ name: '', location: '', manager: '', status: 'active' });
    };

    // --- VIEW: LIST ---
    if (view === 'list') {
        return (
            <div className="space-y-6 animate-in fade-in duration-700">
                {/* Header Section */}
                <section className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm relative overflow-hidden">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div className="flex items-center gap-5">
                            <div className="p-4 bg-[#0f172a] text-orange-500 rounded-xl shadow-lg">
                                <TbBuildingWarehouse size={32} />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-gray-900 tracking-tight">สถานะคลังสินค้าทั้งหมด</h1>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mt-1">ภาพรวมสุขภาพคลังสินค้าและการกระจายสต๊อก (Warehouse Health & Distribution)</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200 shadow-inner">
                                <button onClick={() => setViewMode('grid')} className={`p-2 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}><TbLayoutGrid size={18} /></button>
                                <button onClick={() => setViewMode('table')} className={`p-2 rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}><TbLayoutList size={18} /></button>
                            </div>
                            <button onClick={() => setView('add')} className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl font-black text-sm hover:bg-orange-700 transition-all shadow-lg active:scale-95">
                                <TbPlus size={20} /> เพิ่มคลังสินค้าใหม่
                            </button>
                        </div>
                    </div>

                    <div className="mt-8 flex flex-col md:flex-row gap-6 items-end justify-between border-t border-gray-100 pt-8">
                        <div className="flex flex-col gap-2 w-full md:w-80">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">ค้นหาคลังสินค้า</span>
                            <div className="relative group">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500 transition-colors" size={18} />
                                <input 
                                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 bg-gray-50 focus:bg-white focus:border-orange-500 outline-none text-sm font-bold shadow-sm transition-all"
                                    placeholder="พิมพ์ชื่อคลัง หรือสถานที่..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-8">
                            <div className="flex flex-col items-end gap-1">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">สต๊อกต่ำกว่าเกณฑ์</span>
                                <span className="text-xl font-black text-rose-500">{stats.totalLowStock} <span className="text-[10px] text-gray-300">รายการ</span></span>
                            </div>
                            <div className="w-px h-8 bg-gray-100" />
                            <div className="flex flex-col items-end gap-1">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">คลังที่ใช้งานอยู่</span>
                                <span className="text-xl font-black text-emerald-500">{stats.activeWarehouses} <span className="text-[10px] text-gray-300">แห่ง</span></span>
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
                                        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] shadow-sm ${w.status === 'active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-gray-100 text-gray-400 border border-gray-200'}`}>
                                            {w.status}
                                        </span>
                                    </div>
                                    <div className="p-8 flex-1 flex flex-col">
                                        <h2 className="text-xl font-black text-gray-800 tracking-tight mb-1.5 group-hover:text-orange-600 transition-colors">{w.name}</h2>
                                        <div className="flex items-center gap-2 text-gray-400 mb-6">
                                            <TbMapPin size={14} />
                                            <span className="text-[10px] font-bold uppercase tracking-[0.1em]">{w.location}</span>
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-4 mt-auto">
                                            <div className="p-4 bg-orange-50/40 rounded-xl border border-orange-100/50">
                                                <p className="text-[9px] font-black text-orange-400 uppercase tracking-widest mb-1 leading-none">ของแถม (Premiums)</p>
                                                <p className="text-xl font-black text-orange-600 leading-none">{w.premiumsCount}</p>
                                            </div>
                                            <div className="p-4 bg-blue-50/40 rounded-xl border border-blue-100/50">
                                                <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-1 leading-none">อะไหล่ (Spares)</p>
                                                <p className="text-xl font-black text-blue-600 leading-none">{w.sparesCount}</p>
                                            </div>
                                        </div>

                                        {w.lowStockCount > 0 ? (
                                            <div className="mt-4 p-4 bg-rose-50 rounded-xl border border-rose-100 flex items-center justify-between group/alert">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.5)]" />
                                                    <span className="text-[10px] font-black text-rose-600 uppercase tracking-widest">สต๊อกต่ำ {w.lowStockCount}</span>
                                                </div>
                                                <TbChevronRight className="text-rose-300 group-hover/alert:translate-x-1 transition-transform" size={16} />
                                            </div>
                                        ) : (
                                            <div className="mt-4 p-4 bg-emerald-50/50 rounded-xl border border-emerald-100/30 flex items-center gap-3">
                                                <TbCheck className="text-emerald-500" size={16} />
                                                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">ปกติ</span>
                                            </div>
                                        )}
                                        
                                        <button 
                                            onClick={() => { setSelectedWarehouse(w); setView('detail'); }}
                                            className="mt-8 w-full py-4 bg-[#0f172a] text-white rounded-xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-orange-600 transition-all shadow-lg active:scale-95 group/btn overflow-hidden relative"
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
                                    <tr className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-gray-200">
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
                                                    <span className="font-black text-gray-800 text-base tracking-tight leading-none mb-1.5 group-hover:text-orange-600 transition-colors">{w.name}</span>
                                                    <div className="flex items-center gap-2 text-gray-400">
                                                        <TbMapPin size={12} />
                                                        <span className="text-[10px] font-bold uppercase tracking-tight">{w.location}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <div className="flex flex-col items-end gap-1">
                                                    <span className="text-base font-black text-gray-900">{w.totalItems.toLocaleString()}</span>
                                                    <div className="flex gap-2">
                                                        <span className="text-[9px] font-black text-orange-400 uppercase tracking-tighter">P: {w.premiumsCount}</span>
                                                        <span className="text-[9px] font-black text-blue-400 uppercase tracking-tighter">S: {w.sparesCount}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 text-center">
                                                {w.lowStockCount > 0 ? (
                                                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-50 text-rose-600 rounded-full border border-rose-100">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                                                        <span className="text-[10px] font-black uppercase tracking-widest">{w.lowStockCount} LOW STOCK</span>
                                                    </div>
                                                ) : (
                                                    <span className="px-3 py-1 bg-gray-50 text-gray-400 rounded-full border border-gray-100 text-[10px] font-black uppercase tracking-widest">NORMAL</span>
                                                )}
                                            </td>
                                            <td className="px-8 py-5 font-bold text-gray-600">{w.manager}</td>
                                            <td className="px-8 py-5 text-center">
                                                <button 
                                                    onClick={() => { setSelectedWarehouse(w); setView('detail'); }}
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
                    <div className="bg-[#0f172a] rounded-2xl px-10 py-6 flex items-center justify-between text-white border-t border-slate-800 shadow-xl mt-8">
                        <div className="flex items-center gap-12">
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">จำนวนคลังทั้งหมด</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-black tracking-tighter text-white">{stats.totalWarehouses}</span>
                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-0.5">คลัง</span>
                                </div>
                            </div>
                            <div className="w-px h-10 bg-slate-800" />
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">จำนวนรายการสต๊อกต่ำ</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-black tracking-tighter text-rose-500">{stats.totalLowStock}</span>
                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-0.5">รายการ</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">ยอดรวมสินค้าคงคลังทุกคลัง</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-black text-orange-400 tracking-tighter">
                                    {stats.totalItems.toLocaleString()}
                                </span>
                                <span className="text-lg font-black text-orange-600">ชิ้น</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // --- VIEW: DETAIL ---
    if (view === 'detail' && selectedWarehouse) {
        return (
            <div className="space-y-6 animate-in slide-in-from-right-8 duration-700">
                {/* Header Section */}
                <section className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
                    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                        <div className="flex items-center gap-6">
                            <button 
                                onClick={() => setView('list')}
                                className="p-4 bg-gray-50 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all shadow-inner border border-gray-100"
                            >
                                <TbArrowLeft size={28} />
                            </button>
                            <div>
                                <h1 className="text-2xl font-black text-gray-800 tracking-tight leading-none">{selectedWarehouse?.name}</h1>
                                <div className="mt-2 flex items-center gap-4 text-xs font-bold text-gray-400 uppercase tracking-widest">
                                    <span className="flex items-center gap-1.5"><TbMapPin size={14} className="text-orange-500" /> {selectedWarehouse?.location}</span>
                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-200" />
                                    <span className="flex items-center gap-1.5"><TbUser size={14} className="text-orange-500" /> Manager: {selectedWarehouse?.manager}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <span className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[2px] shadow-sm ${selectedWarehouse?.status === 'active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-gray-100 text-gray-500 border border-gray-200'}`}>
                                สถานะ: {selectedWarehouse?.status === 'active' ? 'เปิดใช้งาน (Active)' : selectedWarehouse?.status}
                            </span>
                            <button className="p-3 bg-gray-50 text-gray-400 hover:text-gray-900 rounded-xl transition-all border border-gray-100 shadow-inner">
                                <TbDotsVertical size={24} />
                            </button>
                        </div>
                    </div>
                </section>

                {/* Detailed Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative group overflow-hidden">
                        <div className="flex justify-between items-start mb-4">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">สินค้าทั้งหมด</p>
                            <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><TbPackage size={20} /></div>
                        </div>
                        <p className="text-4xl font-black text-gray-800 tracking-tighter">{selectedWarehouse?.totalItems.toLocaleString()}</p>
                        <p className="text-[10px] font-black text-gray-400 mt-2 uppercase tracking-widest">จำนวนรายการทั้งหมด (Global SKUs)</p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden group">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-4">ของแถมคงคลัง</p>
                        <p className="text-4xl font-black text-emerald-600 tracking-tighter">{selectedWarehouse?.premiumsCount.toLocaleString()}</p>
                        <div className="w-full bg-gray-50 h-2 mt-6 rounded-full overflow-hidden border border-gray-100">
                            <div className="bg-emerald-500 h-full transition-all duration-1000" style={{ width: `${(selectedWarehouse!.premiumsCount / selectedWarehouse!.totalItems) * 100}%` }} />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden group">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-4">อะไหล่คงคลัง</p>
                        <p className="text-4xl font-black text-indigo-600 tracking-tighter">{selectedWarehouse?.sparesCount.toLocaleString()}</p>
                        <div className="w-full bg-gray-50 h-2 mt-6 rounded-full overflow-hidden border border-gray-100">
                            <div className="bg-indigo-500 h-full transition-all duration-1000" style={{ width: `${(selectedWarehouse!.sparesCount / selectedWarehouse!.totalItems) * 100}%` }} />
                        </div>
                    </div>

                    <div className="bg-rose-600 p-6 rounded-2xl shadow-xl shadow-rose-100 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 text-rose-400/30 rotate-12 group-hover:rotate-0 transition-transform"><TbAlertTriangle size={64} /></div>
                        <p className="text-[10px] font-black text-rose-200 uppercase tracking-widest leading-none mb-4">ต้องเติมด่วน</p>
                        <p className="text-4xl font-black text-white tracking-tighter">{selectedWarehouse?.lowStockCount}</p>
                        <p className="text-[9px] font-black text-rose-100 mt-2 uppercase tracking-widest flex items-center gap-1.5"><TbAlertTriangle size={12} /> Urgent Refill</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Inventory Table */}
                    <div className="lg:col-span-2 flex flex-col">
                        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
                            <div className="p-6 border-b border-gray-50 flex justify-between items-center bg-slate-50/50">
                                <h3 className="text-sm font-black text-gray-800 uppercase tracking-tight">รายการสินค้าภายในคลัง</h3>
                                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-[10px] font-black text-gray-600 hover:text-orange-600 transition-all shadow-sm">
                                    <TbExternalLink size={14} /> ดูทั้งหมด
                                </button>
                            </div>
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 text-slate-500 text-[9px] font-black uppercase tracking-widest border-b border-gray-100">
                                        <th className="px-6 py-4">รหัสสินค้า (SKU)</th>
                                        <th className="px-6 py-4">ชื่อรายการสินค้า</th>
                                        <th className="px-6 py-4 text-right">คงเหลือ</th>
                                        <th className="px-6 py-4 text-center">ความปลอดภัย</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {[
                                        { code: 'PRM-001', name: 'หมวกกันน็อกเต็มใบ', qty: 150, status: 'Healthy' },
                                        { code: 'PRM-005', name: 'เสื้อแจ็คเก็ตลายพราง', qty: 8, status: 'Critical' },
                                        { code: 'SPR-102', name: 'โซ่ขับเคลื่อน (DID)', qty: 45, status: 'Healthy' },
                                        { code: 'SPR-204', name: 'ผ้าเบรกหน้าดิสก์', qty: 12, status: 'Healthy' },
                                    ].map((item, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50/50 transition-colors group">
                                            <td className="px-6 py-4 font-black text-orange-600 text-sm">{item.code}</td>
                                            <td className="px-6 py-4 font-black text-gray-700 text-sm">{item.name}</td>
                                            <td className="px-6 py-4 text-right font-black text-gray-900 text-base">{item.qty}</td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-sm ${item.status === 'Healthy' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                                                    {item.status === 'Healthy' ? 'ปกติ' : 'วิกฤต'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div className="p-4 bg-gray-50/50 text-center border-t border-gray-50">
                                <button className="text-[10px] font-black text-gray-400 hover:text-orange-600 transition-colors uppercase tracking-[2px]">โหลดข้อมูลเพิ่มเติม (Load More)</button>
                            </div>
                        </div>
                    </div>

                    {/* Movement History */}
                    <div className="flex flex-col">
                        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full">
                            <div className="p-6 border-b border-gray-50 flex items-center gap-3 bg-slate-50/50">
                                <div className="p-2 bg-white border border-gray-100 rounded-lg text-orange-600 shadow-sm"><TbHistory size={18} /></div>
                                <h3 className="text-sm font-black text-gray-800 uppercase tracking-tight">Timeline การเคลื่อนไหว</h3>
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
                                        <div className={`w-8 h-8 rounded-xl border-4 flex-shrink-0 z-10 bg-white flex items-center justify-center transition-all shadow-sm ${
                                            log.type === 'รับเข้า' ? 'border-emerald-100' : 
                                            log.type === 'เบิกจ่าย' ? 'border-orange-100' : 'border-indigo-100'
                                        }`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${
                                                log.type === 'รับเข้า' ? 'bg-emerald-500' : 
                                                log.type === 'เบิกจ่าย' ? 'bg-orange-500' : 'bg-indigo-500'
                                            }`} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start gap-3">
                                                <p className="text-xs font-black text-gray-800 leading-tight">{log.detail}</p>
                                                <p className={`text-xs font-black whitespace-nowrap ${log.qty.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'}`}>{log.qty}</p>
                                            </div>
                                            <p className="text-[9px] font-black text-gray-400 mt-1.5 uppercase tracking-widest">{log.type} • {log.time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // --- VIEW: ADD ---
    return (
        <div className="min-h-screen bg-gray-100/50 -mt-6 -mx-6 p-4 animate-in slide-in-from-bottom-8 duration-700">
            <div className="bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-w-[1200px] mx-auto min-h-[70vh]">
                
                {/* Header Section */}
                <header className="bg-slate-100/80 px-8 py-3 border-b border-gray-200 flex justify-between items-center">
                    <div className="flex flex-col">
                        <h1 className="text-sm font-black text-slate-800 uppercase tracking-tight">ลงทะเบียนคลังสินค้าใหม่ (Register New Warehouse)</h1>
                    </div>
                    <button onClick={() => setView('list')} className="p-1 hover:bg-white rounded transition-colors text-slate-400">
                        <TbX size={20} />
                    </button>
                </header>

                {/* Main Content Area */}
                <div className="flex-1 p-8 overflow-y-auto bg-slate-50/30">
                    <div className="grid grid-cols-12 gap-8">
                        {/* Left & Middle Columns (Form Fields) */}
                        <div className="col-span-8 bg-white border border-gray-200 rounded-lg p-10 shadow-sm space-y-6">
                            
                            <div className="flex items-center gap-4">
                                <label className="w-44 text-[12px] font-black text-gray-500 text-right shrink-0">ชื่อคลังสินค้า (Warehouse) <span className="text-rose-500">*</span></label>
                                <div className="relative flex-1 group">
                                    <input 
                                        className="w-full px-4 py-2 bg-white border border-gray-300 rounded text-sm font-bold text-gray-700 outline-none focus:border-orange-500 transition-all" 
                                        placeholder="เช่น คลังสำนักงานใหญ่, Store A..."
                                        value={newWarehouse.name}
                                        onChange={(e) => setNewWarehouse({...newWarehouse, name: e.target.value})}
                                    />
                                    <TbBuildingWarehouse className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <label className="w-44 text-[12px] font-black text-gray-500 text-right shrink-0">สถานที่จัดเก็บ (Location) <span className="text-rose-500">*</span></label>
                                <div className="relative flex-1 group">
                                    <input 
                                        className="w-full px-4 py-2 bg-white border border-gray-300 rounded text-sm font-bold text-gray-700 outline-none focus:border-orange-500 transition-all" 
                                        placeholder="ระบุอาคาร ชั้น หรือโซน..."
                                        value={newWarehouse.location}
                                        onChange={(e) => setNewWarehouse({...newWarehouse, location: e.target.value})}
                                    />
                                    <TbMapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <label className="w-44 text-[12px] font-black text-gray-500 text-right shrink-0">ผู้รับผิดชอบ (Manager)</label>
                                <div className="relative flex-1 group">
                                    <input 
                                        className="w-full px-4 py-2 bg-white border border-gray-300 rounded text-sm font-bold text-gray-700 outline-none focus:border-orange-500 transition-all" 
                                        placeholder="ชื่อพนักงานดูแลคลัง..."
                                        value={newWarehouse.manager}
                                        onChange={(e) => setNewWarehouse({...newWarehouse, manager: e.target.value})}
                                    />
                                    <TbUser className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <label className="w-44 text-[12px] font-black text-gray-500 text-right shrink-0">สถานะเริ่มต้น (Initial Status)</label>
                                <select 
                                    className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded text-sm font-bold text-gray-700 outline-none focus:border-orange-500 transition-all appearance-none"
                                    value={newWarehouse.status}
                                    onChange={(e) => setNewWarehouse({...newWarehouse, status: e.target.value as any})}
                                >
                                    <option value="active">เปิดใช้งานตามปกติ (Active)</option>
                                    <option value="full">คลังเต็ม (Full Capacity)</option>
                                    <option value="maintenance">ปิดปรับปรุง (Maintenance)</option>
                                </select>
                            </div>
                        </div>

                        {/* Right Side Panel */}
                        <div className="col-span-4 space-y-4">
                            <div className="bg-white border-2 border-orange-500 rounded-lg p-6 flex flex-col items-center gap-1 shadow-sm">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">รหัสคลัง (ฉบับร่าง)</span>
                                <span className="text-xl font-black text-orange-600 tracking-tight">WH-TEMP-{warehouses.length + 1}</span>
                            </div>

                            <div className="bg-white rounded-lg border border-gray-200 p-8 flex flex-col items-center justify-center text-center gap-4 shadow-sm min-h-[200px]">
                                <div className="p-4 bg-orange-50 rounded-full text-orange-500">
                                    <TbInfoCircle size={32} />
                                </div>
                                <p className="text-xs font-bold text-gray-400 leading-relaxed uppercase tracking-widest">
                                    เมื่อบันทึกข้อมูลแล้ว <br />ระบบจะสร้างรหัสคลังสินค้า <br />ให้อัตโนมัติ
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Action Bar */}
                <footer className="bg-slate-800 p-3 flex justify-end items-center shadow-inner pr-8">
                    <div className="flex gap-2">
                        <button onClick={handleAddWarehouse} className="flex items-center gap-2 px-8 py-2.5 bg-emerald-600 text-white rounded-lg font-black text-xs hover:bg-emerald-700 transition-all shadow-lg active:scale-95">
                            <TbCheck size={16} /> <span>บันทึกและสร้างคลัง</span>
                        </button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2 px-6 py-2.5 bg-slate-700 text-slate-300 rounded-lg font-black text-xs hover:bg-slate-600 transition-all active:scale-95">
                            <TbX size={16} /> <span>ยกเลิก</span>
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default WarehouseStatusPage;
