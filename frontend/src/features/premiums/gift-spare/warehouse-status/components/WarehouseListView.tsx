import React, { useState, useMemo } from 'react';
import { TbBuildingWarehouse, TbMapPin, TbAlertTriangle, TbCheck, TbPlus, TbPackage } from 'react-icons/tb';
import { 
    DashboardMainTable, 
    ScrollToTop, 
    SearchBar, 
    SummaryCard, 
    FeatureCard,
    PremiumsPageHeader 
} from '@/features/premiums/components';
import { StatusBadge } from '@/components/data-display';
import { WarehouseStock } from '../types';

interface WarehouseListViewProps {
    warehouses: WarehouseStock[];
    onBack?: () => void;
    onAdd: () => void;
    onSelect: (warehouse: WarehouseStock) => void;
}

export const WarehouseListView: React.FC<WarehouseListViewProps> = ({ warehouses, onBack, onAdd, onSelect }) => {
    const [search, setSearch] = useState('');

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

    const tableColumns = [
        { 
            header: 'คลังสินค้า / สถานที่ตั้ง', 
            key: 'name', 
            sortable: true,
            render: (row: WarehouseStock) => (
                <div className="flex flex-col">
                    <span className="font-bold text-gray-800 text-sm">{row.name}</span>
                    <div className="flex items-center gap-1 text-gray-500 text-xs mt-0.5">
                        <TbMapPin size={14} />
                        <span>{row.location}</span>
                    </div>
                </div>
            )
        },
        { 
            header: 'ผู้รับผิดชอบ', 
            key: 'manager', 
            sortable: true 
        },
        { 
            header: 'จำนวนสินค้าคงคลัง', 
            key: 'totalItems', 
            align: 'right' as const,
            sortable: true,
            render: (row: WarehouseStock) => (
                <div className="flex flex-col items-end gap-1">
                    <span className="font-bold text-gray-900 text-sm">{row.totalItems.toLocaleString()}</span>
                    <div className="flex gap-2 text-[10px] uppercase font-semibold">
                        <span className="text-primary-500">ของแถม: {row.premiumsCount}</span>
                        <span className="text-blue-500">อะไหล่: {row.sparesCount}</span>
                    </div>
                </div>
            )
        },
        { 
            header: 'สถานะสต็อก', 
            key: 'status_stock', 
            align: 'center' as const,
            render: (row: WarehouseStock) => {
                if (row.lowStockCount > 0) {
                    return <StatusBadge status="cancelled" label={`${row.lowStockCount} สต็อกต่ำ`} />;
                }
                return <StatusBadge status="completed" label="ปกติ" />;
            }
        },
        { 
            header: 'สถานะ', 
            key: 'status', 
            align: 'center' as const,
            render: (row: WarehouseStock) => (
                <StatusBadge status={row.status === 'active' ? 'approved' : 'draft'} label={row.status === 'active' ? 'ใช้งาน' : 'ระงับ'} />
            )
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            {/* Header */}
            <div className="bg-white border-b border-zinc-200">
                <div className="max-w-[1600px] mx-auto px-6 py-1">
                    <PremiumsPageHeader
                        icon={TbBuildingWarehouse}
                        title="สถานะคลังสินค้าทั้งหมด"
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'สถานะคลังสินค้าทั้งหมด', active: true }
                        ]}
                    />
                </div>
            </div>

            <div className="max-w-[1600px] mx-auto px-6 py-8 space-y-8 animate-in fade-in duration-700">
                {/* FeatureCard & Summary Grid */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    <div className="md:col-span-1">
                        <FeatureCard 
                            variant="accent"
                            icon={TbPlus}
                            title="เพิ่มคลังสินค้า"
                            description="ลงทะเบียนคลังสินค้าใหม่เข้าสู่ระบบ"
                            onClick={onAdd}
                        />
                    </div>
                    
                    <div className="md:col-span-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                        <SummaryCard
                            icon={TbCheck}
                            label="คลังที่ใช้งานอยู่"
                            value={stats.activeWarehouses}
                            unit="แห่ง"
                            color="emerald"
                            isActive={true}
                        />
                        <SummaryCard
                            icon={TbBuildingWarehouse}
                            label="ยอดรวมสินค้าคงคลัง"
                            value={stats.totalItems.toLocaleString()}
                            unit="ชิ้น"
                            color="blue"
                            isActive={false}
                        />
                        <SummaryCard
                            icon={TbAlertTriangle}
                            label="รายการสต๊อกต่ำ"
                            value={stats.totalLowStock}
                            unit="รายการ"
                            color="rose"
                            isActive={stats.totalLowStock > 0}
                        />
                    </div>
                </div>

                {/* Dashboard Table */}
                <div className="bg-white rounded-[2.5rem] border border-zinc-200 shadow-sm overflow-hidden">
                    <DashboardMainTable
                        title="รายการคลังสินค้า"
                        subtitle={`จำนวนทั้งหมด ${stats.totalWarehouses} แห่ง`}
                        icon={TbBuildingWarehouse}
                        columns={tableColumns}
                        data={filteredWarehouses}
                        onRowClick={onSelect}
                        headerActions={
                            <SearchBar
                                value={search}
                                onChange={setSearch}
                                placeholder="พิมพ์ชื่อคลัง หรือสถานที่..."
                                width="w-64"
                            />
                        }
                    />
                </div>
            </div>
            <ScrollToTop />
        </div>
    );
};
