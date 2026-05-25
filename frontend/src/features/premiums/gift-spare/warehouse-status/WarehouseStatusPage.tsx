/**
 * หน้า "สถานะคลังสินค้าทั้งหมด" (Warehouse Status Overview Page)
 * ทำหน้าที่แสดงภาพรวมและสถานะของคลังสินค้า/สาขาที่ใช้จัดเก็บสินค้าพรีเมียมและอะไหล่แบบ Real-time
 * คุณสมบัติหลัก:
 * 1. แดชบอร์ดสรุปสถิติคลังสินค้า (Total Warehouses, Out of Stock, Low Stock Alerts)
 * 2. ระบบสลับมุมมองการแสดงผล (View Switcher) ระหว่างรูปแบบ Grid และ Table
 * 3. ระบบแสดงรายละเอียดคลังสินค้าเชิงลึก (Warehouse Analytics) พร้อมประวัติความเคลื่อนไหว (Timeline)
 * 4. ระบบจัดการข้อมูลคลังสินค้า (Warehouse Management) เช่น การเพิ่ม/แก้ไขข้อมูลพื้นฐาน
 * 5. ฟังก์ชันกรองข้อมูลตามประเภทสินค้าและระดับความสำคัญของสต็อก
 */
import React, { useState } from 'react';
import { WarehouseStock } from './types';
import { fireWarehouseAlert } from './alertTheme';
import {
    WarehouseListView,
    WarehouseDetailView,
    WarehouseAddView
} from './components';

interface WarehouseStatusPageProps {
    onBack?: () => void;
}

const WarehouseStatusPage: React.FC<WarehouseStatusPageProps> = ({ onBack }) => {
    const [view, setView] = useState<'list' | 'add' | 'detail'>('list');
    const [selectedWarehouse, setSelectedWarehouse] = useState<WarehouseStock | null>(null);

    // ui data for warehouses
    const [warehouses, setWarehouses] = useState<WarehouseStock[]>([
        {
            id: 1,
            name: 'คลังสินค้าสนญ. (Main Warehouse)',
            location: 'อาคาร A ชั้น 1',
            totalItems: 1250,
            premiumsCount: 800,
            sparesCount: 450,
            lowStockCount: 12,
            lastMovement: '2024-04-24 10:30',
            manager: 'สมคิด กบแม่เลี้ยง',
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
            manager: 'แม่หมอ ดูดวงไม่เป็น',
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
            manager: 'อูล ตร้าแมน',
            status: 'active'
        }
    ]);

    const handleSaveWarehouse = (nw: WarehouseStock) => {
        setWarehouses([...warehouses, nw]);
        void fireWarehouseAlert({ title: 'สำเร็จ', text: 'เพิ่มคลังสินค้าใหม่เรียบร้อยแล้ว', icon: 'success', confirmButtonText: 'ตกลง' });
        setView('list');
    };

    if (view === 'list') {
        return (
            <WarehouseListView
                warehouses={warehouses}
                onBack={onBack}
                onAdd={() => setView('add')}
                onSelect={(w) => {
                    setSelectedWarehouse(w);
                    setView('detail');
                }}
            />
        );
    }

    if (view === 'detail' && selectedWarehouse) {
        return (
            <WarehouseDetailView
                warehouse={selectedWarehouse}
                onBack={() => setView('list')}
            />
        );
    }

    if (view === 'add') {
        return (
            <WarehouseAddView
                warehousesLength={warehouses.length}
                onCancel={() => setView('list')}
                onSave={handleSaveWarehouse}
            />
        );
    }

    return null;
};

export default WarehouseStatusPage;
