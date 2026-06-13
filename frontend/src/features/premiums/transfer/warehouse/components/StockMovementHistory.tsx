import { SectionTitle } from '@/components';
/**
 * แสดงประวัติการเคลื่อนไหวของสินค้าในคลัง (Stock Movement History)
 * ทำหน้าที่:
 * 1. แสดงประวัติการเข้า-ออกของสินค้า
 * 2. แสดงเอกสารอ้างอิง (PO, SO, TR)
 * 3. ดูยอดคงเหลือหลังจากแต่ละรายการ
 */
import React from 'react';
import {
    TbArrowLeft, TbArrowUp, TbArrowDown,
    TbCalendar, TbFileText, TbWarehouse, TbPackage
} from 'react-icons/tb';
import { PremiumsPageHeader, BodyText } from '@/features/premiums/components';
import type { WarehouseStockItem } from '../WarehouseInventoryPage';

interface StockMovement {
    id: number;
    sku: string;
    type: 'in' | 'out' | 'adjust';
    quantity: number;
    date: string;
    reference: string;
    warehouse: string;
    note?: string;
}

interface StockMovementHistoryProps {
    stock: WarehouseStockItem;
    movements: StockMovement[];
    onBack: () => void;
}

const StockMovementHistory = ({ stock, movements, onBack }: StockMovementHistoryProps) => {
    const getTypeIcon = (type: StockMovement['type']) => {
        switch (type) {
            case 'in':
                return <TbArrowDown size={20} className="text-primary-500" />;
            case 'out':
                return <TbArrowUp size={20} className="text-red-500" />;
            case 'adjust':
                return <TbPackage size={20} className="text-blue-500" />;
        }
    };

    const getTypeBadge = (type: StockMovement['type']) => {
        const styles = {
            in: 'bg-primary-50 text-primary-600 border-primary-200',
            out: 'bg-red-50 text-red-600 border-red-200',
            adjust: 'bg-blue-50 text-blue-600 border-blue-200'
        };
        const labels = {
            in: 'รับเข้า',
            out: 'จ่ายออก',
            adjust: 'ปรับยอด'
        };
        return (
            <span className={`px-3 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-widest border ${styles[type]}`}>
                {labels[type]}
            </span>
        );
    };

    return (
        <div className="p-8 bg-white min-h-screen font-sans animate-in fade-in duration-500 space-y-8">
            <div className="max-w-[1400px] mx-auto animate-in fade-in duration-500 space-y-8">
                {/* Header */}
                <div className="px-4">
                    <PremiumsPageHeader
                        icon={TbCalendar}
                        title="ประวัติการเคลื่อนไหวสินค้า"
                        onBack={onBack}
                        breadcrumbs={[
                            { label: 'จัดการสินค้าในคลัง', onClick: onBack },
                            { label: stock.sku, active: true }
                        ]}
                    />
                </div>

                {/* Product Info Card */}
                <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-3xl p-8 text-white shadow-xl shadow-primary-100">
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-6">
                            <div className="p-4 bg-white/20 backdrop-blur-sm rounded-2xl">
                                <TbPackage size={32} />
                            </div>
                            <div>
                                <div className="text-sm font-medium text-primary-100 mb-1">{stock.sku}</div>
                                <SectionTitle className="text-3xl font-bold tracking-tight mb-2">{stock.name}</SectionTitle>
                                <div className="flex items-center gap-4 text-sm">
                                    <div className="flex items-center gap-2">
                                        <TbWarehouse size={16} />
                                        <span>{stock.warehouse}</span>
                                    </div>
                                    <div className="w-px h-4 bg-white/30" />
                                    <span>ตำแหน่ง: {stock.location}</span>
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-sm text-primary-100 mb-1">สต็อกปัจจุบัน</div>
                            <div className="text-5xl font-bold">{stock.stock.toLocaleString()}</div>
                            <div className="text-sm text-primary-100 mt-1">รายการ</div>
                        </div>
                    </div>
                </div>

                {/* Statistics Row */}
                <div className="grid grid-cols-3 gap-6">
                    <div className="bg-primary-50 border border-primary-100 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-2">
                            <TbArrowDown size={24} className="text-primary-500" />
                            <span className="text-[10px] font-medium text-primary-600 uppercase tracking-widest">รับเข้าเดือนนี้</span>
                        </div>
                        <div className="text-3xl font-bold text-primary-700">
                            {movements.filter(m => m.type === 'in').reduce((sum, m) => sum + m.quantity, 0).toLocaleString()}
                        </div>
                        <BodyText className="text-[10px] text-primary-600 mt-1">รายการ</BodyText>
                    </div>

                    <div className="bg-red-50 border border-red-100 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-2">
                            <TbArrowUp size={24} className="text-red-500" />
                            <span className="text-[10px] font-medium text-red-600 uppercase tracking-widest">จ่ายออกเดือนนี้</span>
                        </div>
                        <div className="text-3xl font-bold text-red-700">
                            {movements.filter(m => m.type === 'out').reduce((sum, m) => sum + m.quantity, 0).toLocaleString()}
                        </div>
                        <BodyText className="text-[10px] text-red-600 mt-1">รายการ</BodyText>
                    </div>

                    <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-2">
                            <TbPackage size={24} className="text-blue-500" />
                            <span className="text-[10px] font-medium text-blue-600 uppercase tracking-widest">ปรับยอดเดือนนี้</span>
                        </div>
                        <div className="text-3xl font-bold text-blue-700">
                            {movements.filter(m => m.type === 'adjust').length}
                        </div>
                        <BodyText className="text-[10px] text-blue-600 mt-1">ครั้ง</BodyText>
                    </div>
                </div>

                {/* Movement History Table */}
                <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                    <div className="px-8 py-6 border-b border-gray-100 bg-gray-50/50">
                        <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 uppercase tracking-tight">รายการเคลื่อนไหว</SectionTitle>
                        <BodyText className="text-[10px] text-gray-400 font-medium uppercase tracking-widest mt-0.5">STOCK MOVEMENT HISTORY</BodyText>
                    </div>

                    <div className="divide-y divide-gray-100">
                        {movements.length === 0 ? (
                            <div className="py-16 text-center">
                                <TbCalendar size={48} className="text-gray-200 mx-auto mb-4" />
                                <BodyText className="text-gray-400 font-medium">ไม่มีประวัติการเคลื่อนไหว</BodyText>
                            </div>
                        ) : (
                            movements.map((movement) => (
                                <div key={movement.id} className="px-8 py-6 hover:bg-gray-50/50 transition-all group">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-6">
                                            <div className="p-3 bg-gray-50 rounded-xl group-hover:bg-white transition-all border border-transparent group-hover:border-gray-100">
                                                {getTypeIcon(movement.type)}
                                            </div>

                                            <div>
                                                <div className="flex items-center gap-3 mb-1">
                                                    {getTypeBadge(movement.type)}
                                                    <span className="text-lg font-bold text-gray-800">
                                                        {movement.type === 'in' ? '+' : movement.type === 'out' ? '-' : '±'}{movement.quantity.toLocaleString()}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                                    <div className="flex items-center gap-1.5">
                                                        <TbCalendar size={14} />
                                                        <span>{new Date(movement.date).toLocaleDateString('th-TH', {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric'
                                                        })}</span>
                                                    </div>
                                                    <div className="w-px h-3 bg-gray-300" />
                                                    <div className="flex items-center gap-1.5">
                                                        <TbFileText size={14} />
                                                        <span className="font-semibold text-gray-700">{movement.reference}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <div className="text-sm font-medium text-gray-700">{movement.warehouse}</div>
                                            {movement.note && (
                                                <BodyText className="text-[10px] text-gray-400 mt-0.5">{movement.note}</BodyText>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Footer Summary */}
                <div className="bg-[#0f172a] rounded-2xl px-8 py-6 text-white shadow-xl">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-8">
                            <div>
                                <BodyText className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">รายการทั้งหมด</BodyText>
                                <div className="text-2xl font-semibold text-primary-400 mt-1">{movements.length}</div>
                            </div>
                            <div className="w-px h-8 bg-slate-800" />
                            <div>
                                <BodyText className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">สินค้า</BodyText>
                                <div className="text-lg font-semibold text-slate-300 mt-1">{stock.sku}</div>
                            </div>
                        </div>
                        <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">
                            อัปเดต: {new Date().toLocaleString('th-TH')}
                        </BodyText>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StockMovementHistory;
