/**
 * หน้า "จัดการสินค้าในคลัง" (Warehouse Inventory Page)
 * ทำหน้าที่จัดการสินค้าพรีเมียมและอะไหล่ในคลังสินค้าแบบครบวงจร
 * คุณสมบัติหลัก:
 * 1. แสดงรายการสินค้าในคลังพร้อมสถานะสต็อก
 * 2. กรองและค้นหาสินค้าตามหมวดหมู่, คลัง, สถานะ
 * 3. เพิ่ม/แก้ไข/ลบสินค้าในคลัง
 * 4. ดูประวัติการเคลื่อนไหวของสินค้า
 */
import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
import {
    TbPackage, TbPlus, TbSearch, TbFilter,
    TbEdit, TbTrash, TbEye, TbArrowDown,
    TbArrowUp, TbMinus, TbWarehouse, TbCalendar
} from 'react-icons/tb';

import { PremiumsPageHeader, SearchBar, DashboardMainTable, BodyText } from '@/features/premiums/components';
import WarehouseStockModal from './WarehouseStockModal';
import StockMovementHistory from './components/StockMovementHistory';

export interface WarehouseStockItem {
    id: number;
    sku: string;
    name: string;
    category: 'ของแถม' | 'อะไหล่' | 'อุปกรณ์';
    warehouse: string;
    warehouseCode: string;
    stock: number;
    minStock: number;
    maxStock: number;
    retailPrice: number;
    costPrice: number;
    lastUpdated: string;
    status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'overstock';
    location: string;
    description: string;
}

const INITIAL_STOCK: WarehouseStockItem[] = [
    {
        id: 1,
        sku: 'PRM-HLM-001',
        name: 'หมวกกันน็อกเต็มใบ Premium',
        category: 'ของแถม',
        warehouse: 'คลังสินค้าหลัก',
        warehouseCode: 'WH-MAIN',
        stock: 120,
        minStock: 50,
        maxStock: 200,
        retailPrice: 1200,
        costPrice: 850,
        lastUpdated: '2026-06-09',
        status: 'in_stock',
        location: 'A-01-03',
        description: 'หมวกกันน็อกมาตรฐานเต็มใบ สีดำ'
    },
    {
        id: 2,
        sku: 'PRM-GLV-002',
        name: 'ถุงมือขี่รถกันลื่น',
        category: 'ของแถม',
        warehouse: 'คลังหน้าร้าน',
        warehouseCode: 'WH-FRT',
        stock: 45,
        minStock: 50,
        maxStock: 150,
        retailPrice: 450,
        costPrice: 280,
        lastUpdated: '2026-06-08',
        status: 'low_stock',
        location: 'B-02-01',
        description: 'ถุงมือสำหรับขับขี่ทั่วไป กันลื่น'
    },
    {
        id: 3,
        sku: 'SPR-BRK-021',
        name: 'ผ้าเบรกหน้า Honda',
        category: 'อะไหล่',
        warehouse: 'คลังสินค้าหลัก',
        warehouseCode: 'WH-MAIN',
        stock: 0,
        minStock: 30,
        maxStock: 100,
        retailPrice: 650,
        costPrice: 420,
        lastUpdated: '2026-06-07',
        status: 'out_of_stock',
        location: 'C-03-02',
        description: 'ผ้าเบรกหน้าสำหรับ Honda รุ่นยอดนิยม'
    },
    {
        id: 4,
        sku: 'PRM-RNC-003',
        name: 'เสื้อกันฝน Reflective',
        category: 'ของแถม',
        warehouse: 'คลังสินค้าหลัก',
        warehouseCode: 'WH-MAIN',
        stock: 280,
        minStock: 50,
        maxStock: 200,
        retailPrice: 890,
        costPrice: 550,
        lastUpdated: '2026-06-09',
        status: 'overstock',
        location: 'A-02-01',
        description: 'เสื้อกันฝนพร้อมแถบสะท้อนแสง'
    }
];

const MOCK_MOVEMENTS = [
    { id: 1, sku: 'PRM-HLM-001', type: 'in', quantity: 50, date: '2026-06-09', reference: 'PO-2606001', warehouse: 'คลังสินค้าหลัก' },
    { id: 2, sku: 'PRM-GLV-002', type: 'out', quantity: 20, date: '2026-06-08', reference: 'TR-2606002', warehouse: 'คลังหน้าร้าน' },
    { id: 3, sku: 'PRM-HLM-001', type: 'out', quantity: 10, date: '2026-06-07', reference: 'SO-2606003', warehouse: 'คลังสินค้าหลัก' },
];

interface WarehouseInventoryPageProps {
    onBack?: () => void;
}

const WarehouseInventoryPage = ({ onBack }: WarehouseInventoryPageProps) => {
    const [stocks, setStocks] = useState<WarehouseStockItem[]>(INITIAL_STOCK);
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [filterWarehouse, setFilterWarehouse] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStock, setEditingStock] = useState<WarehouseStockItem | null>(null);
    const [showHistory, setShowHistory] = useState(false);
    const [selectedStock, setSelectedStock] = useState<WarehouseStockItem | null>(null);

    // Filter Logic
    const filteredStocks = useMemo(() => {
        return stocks.filter(item => {
            const term = search.toLowerCase();
            const matchSearch = item.name.toLowerCase().includes(term) ||
                                item.sku.toLowerCase().includes(term) ||
                                item.location.toLowerCase().includes(term);
            const matchCategory = filterCategory === 'All' || item.category === filterCategory;
            const matchWarehouse = filterWarehouse === 'All' || item.warehouseCode === filterWarehouse;
            const matchStatus = filterStatus === 'All' || item.status === filterStatus;

            return matchSearch && matchCategory && matchWarehouse && matchStatus;
        });
    }, [stocks, search, filterCategory, filterWarehouse, filterStatus]);

    // Statistics
    const stats = useMemo(() => {
        const total = stocks.length;
        const inStock = stocks.filter(s => s.status === 'in_stock').length;
        const lowStock = stocks.filter(s => s.status === 'low_stock').length;
        const outOfStock = stocks.filter(s => s.status === 'out_of_stock').length;
        const totalValue = stocks.reduce((sum, s) => sum + (s.stock * s.costPrice), 0);
        return { total, inStock, lowStock, outOfStock, totalValue };
    }, [stocks]);

    // Actions
    const handleDelete = async (id: number) => {
        const res = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: 'สินค้าจะถูกลบออกจากคลังทันที',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'ลบรายการ'
        });
        if (res.isConfirmed) {
            setStocks(prev => prev.filter(s => s.id !== id));
            void Swal.fire('สำเร็จ', 'ลบสินค้าออกจากคลังเรียบร้อย', 'success');
        }
    };

    const handleSave = (stock: WarehouseStockItem) => {
        if (editingStock) {
            setStocks(prev => prev.map(s => s.id === stock.id ? stock : s));
            void Swal.fire('สำเร็จ', 'แก้ไขข้อมูลสินค้าเรียบร้อย', 'success');
        } else {
            const newStock = { ...stock, id: Date.now() };
            setStocks(prev => [...prev, newStock]);
            void Swal.fire('สำเร็จ', 'เพิ่มสินค้าเข้าคลังเรียบร้อย', 'success');
        }
        setIsModalOpen(false);
        setEditingStock(null);
    };

    const handleViewHistory = (stock: WarehouseStockItem) => {
        setSelectedStock(stock);
        setShowHistory(true);
    };

    const getStatusBadge = (status: WarehouseStockItem['status']) => {
        const styles = {
            in_stock: 'bg-primary-50 text-primary-600 border-primary-200',
            low_stock: 'bg-amber-50 text-amber-600 border-amber-200',
            out_of_stock: 'bg-red-50 text-red-600 border-red-200',
            overstock: 'bg-blue-50 text-blue-600 border-blue-200'
        };
        const labels = {
            in_stock: 'มีสินค้า',
            low_stock: 'ใกล้หมด',
            out_of_stock: 'หมดสต็อก',
            overstock: 'เกิน容量'
        };
        return (
            <span className={`px-3 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-widest border ${styles[status]}`}>
                {labels[status]}
            </span>
        );
    };

    if (showHistory && selectedStock) {
        return (
            <StockMovementHistory
                stock={selectedStock}
                movements={MOCK_MOVEMENTS.filter(m => m.sku === selectedStock.sku)}
                onBack={() => { setShowHistory(false); setSelectedStock(null); }}
            />
        );
    }

    return (
        <div className="p-8 bg-white min-h-screen font-sans animate-in fade-in duration-500 space-y-8">
            <div className="max-w-[1600px] mx-auto animate-in fade-in duration-500 space-y-8">
                {/* Header Section */}
                <div className="px-4">
                    <PremiumsPageHeader
                        icon={TbWarehouse}
                        title="จัดการสินค้าในคลัง"
                        onBack={onBack || (() => window.history.back())}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'จัดการสินค้าในคลัง', active: true }
                        ]}
                    >
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <button
                                onClick={() => { setEditingStock(null); setIsModalOpen(true); }}
                                className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-2.5 bg-primary-500 text-white rounded-xl font-bold text-sm hover:bg-primary-600 transition-all shadow-lg shadow-primary-200/50 active:scale-95"
                            >
                                <TbPlus size={20} /> เพิ่มสินค้าเข้าคลัง
                            </button>
                        </div>
                    </PremiumsPageHeader>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                    <div className="bg-gradient-to-br from-primary-500 to-primary-600 p-6 rounded-2xl text-white shadow-lg shadow-primary-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <BodyText className="text-[10px] font-medium uppercase tracking-widest text-primary-100">มีสินค้า</BodyText>
                                <div className="text-3xl font-bold mt-2">{stats.inStock}</div>
                                <BodyText className="text-[10px] text-primary-100 mt-1">รายการ</BodyText>
                            </div>
                            <TbPackage size={32} className="text-primary-100" />
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-amber-500 to-amber-600 p-6 rounded-2xl text-white shadow-lg shadow-amber-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <BodyText className="text-[10px] font-medium uppercase tracking-widest text-amber-100">ใกล้หมด</BodyText>
                                <div className="text-3xl font-bold mt-2">{stats.lowStock}</div>
                                <BodyText className="text-[10px] text-amber-100 mt-1">รายการ</BodyText>
                            </div>
                            <TbArrowDown size={32} className="text-amber-100" />
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-red-500 to-red-600 p-6 rounded-2xl text-white shadow-lg shadow-red-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <BodyText className="text-[10px] font-medium uppercase tracking-widest text-red-100">หมดสต็อก</BodyText>
                                <div className="text-3xl font-bold mt-2">{stats.outOfStock}</div>
                                <BodyText className="text-[10px] text-red-100 mt-1">รายการ</BodyText>
                            </div>
                            <TbMinus size={32} className="text-red-100" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <BodyText className="text-[10px] font-medium uppercase tracking-widest text-gray-400">สินค้าทั้งหมด</BodyText>
                                <div className="text-3xl font-bold text-slate-800 mt-2">{stats.total}</div>
                                <BodyText className="text-[10px] text-gray-400 mt-1">รายการ</BodyText>
                            </div>
                            <TbPackage size={32} className="text-slate-300" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <BodyText className="text-[10px] font-medium uppercase tracking-widest text-gray-400">มูลค่ารวม</BodyText>
                                <div className="text-2xl font-bold text-primary-600 mt-2">฿{(stats.totalValue / 1000).toFixed(0)}K</div>
                                <BodyText className="text-[10px] text-gray-400 mt-1">บาท</BodyText>
                            </div>
                            <TbWarehouse size={32} className="text-slate-300" />
                        </div>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                    <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-end">
                        <div className="flex-1">
                            <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-2 block">ค้นหา</label>
                            <div className="relative">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหาชื่อสินค้า, SKU, หรือตำแหน่ง..."
                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all"
                                />
                            </div>
                        </div>

                        <div className="w-full lg:w-48">
                            <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-2 block">หมวดหมู่</label>
                            <select
                                value={filterCategory}
                                onChange={(e) => setFilterCategory(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all"
                            >
                                <option value="All">ทั้งหมด</option>
                                <option value="ของแถม">ของแถม</option>
                                <option value="อะไหล่">อะไหล่</option>
                                <option value="อุปกรณ์">อุปกรณ์</option>
                            </select>
                        </div>

                        <div className="w-full lg:w-48">
                            <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-2 block">คลังสินค้า</label>
                            <select
                                value={filterWarehouse}
                                onChange={(e) => setFilterWarehouse(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all"
                            >
                                <option value="All">ทั้งหมด</option>
                                <option value="WH-MAIN">คลังสินค้าหลัก</option>
                                <option value="WH-FRT">คลังหน้าร้าน</option>
                            </select>
                        </div>

                        <div className="w-full lg:w-48">
                            <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-2 block">สถานะ</label>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all"
                            >
                                <option value="All">ทั้งหมด</option>
                                <option value="in_stock">มีสินค้า</option>
                                <option value="low_stock">ใกล้หมด</option>
                                <option value="out_of_stock">หมดสต็อก</option>
                                <option value="overstock">เกิน容量</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Stock Table */}
                <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                    <DashboardMainTable
                        title="สินค้าในคลังสินค้า"
                        subtitle="WAREHOUSE INVENTORY"
                        icon={TbWarehouse}
                        columns={[
                            {
                                header: 'SKU / ชื่อสินค้า',
                                render: (item: WarehouseStockItem) => (
                                    <div className="py-2">
                                        <div className="font-semibold text-slate-800 text-base">{item.sku}</div>
                                        <div className="text-[10px] text-slate-500 font-medium">{item.name}</div>
                                        <div className="text-[10px] text-slate-400 mt-0.5">{item.category}</div>
                                    </div>
                                )
                            },
                            {
                                header: 'คลังสินค้า / ตำแหน่ง',
                                render: (item: WarehouseStockItem) => (
                                    <div className="py-2">
                                        <div className="font-semibold text-slate-700 text-sm">{item.warehouse}</div>
                                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-0.5">
                                            <TbWarehouse size={12} />
                                            <span>{item.warehouseCode}</span>
                                            <span className="mx-1">•</span>
                                            <span>ตำแหน่ง: {item.location}</span>
                                        </div>
                                    </div>
                                )
                            },
                            {
                                header: 'จำนวนสต็อก',
                                render: (item: WarehouseStockItem) => (
                                    <div className="py-2 text-center">
                                        <div className={`text-xl font-bold ${
                                            item.status === 'out_of_stock' ? 'text-red-600' :
                                            item.status === 'low_stock' ? 'text-amber-600' :
                                            item.status === 'overstock' ? 'text-blue-600' :
                                            'text-slate-800'
                                        }`}>
                                            {item.stock.toLocaleString()}
                                        </div>
                                        <div className="text-[10px] text-slate-400 mt-0.5">
                                            Min: {item.minStock} / Max: {item.maxStock}
                                        </div>
                                    </div>
                                ),
                                align: 'center'
                            },
                            {
                                header: 'ราคาทุน/ขาย',
                                render: (item: WarehouseStockItem) => (
                                    <div className="py-2">
                                        <div className="text-sm font-semibold text-slate-700">฿{item.retailPrice.toLocaleString()}</div>
                                        <div className="text-[10px] text-slate-400 mt-0.5">ทุน: ฿{item.costPrice.toLocaleString()}</div>
                                    </div>
                                )
                            },
                            {
                                header: 'สถานะ',
                                render: (item: WarehouseStockItem) => getStatusBadge(item.status),
                                align: 'center'
                            },
                            {
                                header: 'อัปเดตล่าสุด',
                                render: (item: WarehouseStockItem) => (
                                    <div className="py-2 text-center">
                                        <div className="flex items-center justify-center gap-1.5 text-sm text-slate-600">
                                            <TbCalendar size={14} />
                                            <span>{new Date(item.lastUpdated).toLocaleDateString('th-TH')}</span>
                                        </div>
                                    </div>
                                ),
                                align: 'center'
                            },
                            {
                                header: 'จัดการ',
                                render: (item: WarehouseStockItem) => (
                                    <div className="flex items-center justify-center gap-2">
                                        <button
                                            onClick={() => handleViewHistory(item)}
                                            className="p-2.5 bg-blue-50 rounded-xl text-blue-500 hover:bg-blue-100 transition-all"
                                            title="ดูประวัติ"
                                        >
                                            <TbEye size={18} />
                                        </button>
                                        <button
                                            onClick={() => { setEditingStock(item); setIsModalOpen(true); }}
                                            className="p-2.5 bg-primary-50 rounded-xl text-primary-500 hover:bg-primary-100 transition-all"
                                            title="แก้ไข"
                                        >
                                            <TbEdit size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item.id)}
                                            className="p-2.5 bg-red-50 rounded-xl text-red-500 hover:bg-red-100 transition-all"
                                            title="ลบ"
                                        >
                                            <TbTrash size={18} />
                                        </button>
                                    </div>
                                ),
                                align: 'center'
                            }
                        ]}
                        data={filteredStocks}
                    />
                </div>

                {/* Dark Footer Summary */}
                <div className="bg-[#0f172a] rounded-2xl px-8 py-6 flex items-center justify-between text-white border-t border-slate-800 shadow-xl">
                    <div className="flex items-center gap-8">
                        <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">รายการสินค้าที่แสดง</span>
                            <span className="text-2xl font-semibold text-primary-400">{filteredStocks.length}</span>
                        </div>
                        <div className="w-px h-8 bg-slate-800" />
                        <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">มูลค่ารวมทั้งหมด</span>
                            <span className="text-2xl font-semibold text-primary-400">฿{stats.totalValue.toLocaleString()}</span>
                        </div>
                    </div>
                    <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">
                        อัปเดต: {new Date().toLocaleString('th-TH')}
                    </BodyText>
                </div>
            </div>

            {/* Add/Edit Modal */}
            <WarehouseStockModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setEditingStock(null); }}
                editingStock={editingStock}
                onSave={handleSave}
            />
        </div>
    );
};

export default WarehouseInventoryPage;
