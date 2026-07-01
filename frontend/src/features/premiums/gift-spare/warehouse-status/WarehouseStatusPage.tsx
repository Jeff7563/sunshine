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
import { WarehouseStock } from '@/regionAPI/pr/pageHooks/gift-spare_warehouse-status/types';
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
    const [warehouses, setWarehouses] = useState<WarehouseStock[]>([]);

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
