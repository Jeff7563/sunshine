/**
 * Component "หน้าเพิ่มคลังสินค้าใหม่" (Warehouse Add View) - V4 Standard
 * ทำหน้าที่แสดงแบบฟอร์มสำหรับการลงทะเบียนคลังสินค้าใหม่เข้าระบบ
 */
import React, { useState } from 'react';
import {
    TbBuildingWarehouse,
    TbMapPin,
    TbUser,
    TbInfoCircle,
    TbCheck,
    TbChevronDown
} from 'react-icons/tb';
import { FormCard, FormSection, FormField, InputField } from '@/components/forms';
import { WarehouseStock } from '../types';
import { fireWarehouseAlert } from '../alertTheme';
import { StickyFormHeader } from '@/features/premiums/components';
import {
    warehousePrimaryButtonClass
} from '@/features/premiums/gift-spare/warehouse-status/components/buttonStyles';

interface WarehouseAddViewProps {
    warehousesLength: number;
    onCancel: () => void;
    onSave: (warehouse: WarehouseStock) => void;
}

export const WarehouseAddView: React.FC<WarehouseAddViewProps> = ({ warehousesLength, onCancel, onSave }) => {
    const [newWarehouse, setNewWarehouse] = useState({
        name: '',
        location: '',
        manager: '',
        status: 'active' as const
    });

    const handleAddWarehouse = () => {
        if (!newWarehouse.name || !newWarehouse.location) {
            void fireWarehouseAlert({
                title: 'ข้อมูลไม่ครบถ้วน',
                text: 'กรุณาระบุชื่อคลังและสถานที่จัดเก็บเพื่อดำเนินการต่อ',
                icon: 'warning',
                confirmButtonText: 'ตกลง'
            });
            return;
        }

        const nw: WarehouseStock = {
            id: warehousesLength + 1,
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

        void fireWarehouseAlert({
            title: 'บันทึกข้อมูล?',
            text: "คุณต้องการบันทึกการลงทะเบียนคลังสินค้าใหม่ใช่หรือไม่?",
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'ยืนยันการบันทึก',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                onSave(nw);
            }
        });
    };

    return (
        <div className="min-h-screen bg-slate-50/50 -mt-6 -mx-6 animate-in fade-in slide-in-from-bottom-4 duration-700 flex flex-col">
            {/* V4 Standard Sticky Header - Minimalist Style */}
            <StickyFormHeader
                title="ลงทะเบียนคลังสินค้าใหม่"
                icon={TbBuildingWarehouse}
                breadcrumbs={[
                    { label: 'พรีเมียม' },
                    { label: 'สถานะคลังสินค้า' }
                ]}
                onBack={onCancel}
            />
            <div className="flex-1 p-8 overflow-y-auto overflow-x-hidden">
                <div className="max-w-[1200px] mx-auto grid grid-cols-12 gap-8 pb-16">
                    {/* Left Column: Form Details using standard V4 layout */}
                    <div className="col-span-12 lg:col-span-8 space-y-8">
                        <FormCard
                            icon={TbBuildingWarehouse}
                            title="ข้อมูลจำเพาะคลังสินค้า"
                            subtitle="กรอกรายละเอียดสถานที่จัดเก็บและข้อมูลการดำเนินงานเบื้องต้น"
                        >
                            <FormSection title="รายละเอียดคลังสินค้า" showDivider={false} cols={2}>
                                <InputField
                                    label="ชื่อคลังสินค้า (STORAGE NAME)"
                                    placeholder="ระบุชื่อคลังสินค้า..."
                                    value={newWarehouse.name}
                                    onChange={(e) => setNewWarehouse({ ...newWarehouse, name: e.target.value })}
                                    required
                                />
                                <InputField
                                    label="สถานที่จัดเก็บ (LOCATION)"
                                    placeholder="ชั้น, โซน, หรืออาคารที่จัดเก็บ..."
                                    value={newWarehouse.location}
                                    onChange={(e) => setNewWarehouse({ ...newWarehouse, location: e.target.value })}
                                    required
                                />

                                <FormField label="สถานะเริ่มต้น (INITIAL STATUS)">
                                    <select
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all text-xs font-normal bg-white cursor-pointer"
                                        value={newWarehouse.status}
                                        onChange={(e) => setNewWarehouse({ ...newWarehouse, status: e.target.value as any })}
                                    >
                                        <option value="active">ใช้งานปกติ (OPERATIONAL)</option>
                                        <option value="full">คลังเต็ม (MAX CAPACITY)</option>
                                        <option value="maintenance">ปิดปรับปรุง (UNDER MAINTENANCE)</option>
                                    </select>
                                </FormField>
                            </FormSection>
                        </FormCard>
                    </div>

                    {/* Right Column: Info & Preview - Minimalist */}
                    <div className="col-span-12 lg:col-span-4 space-y-6">
                        {/* ID Preview Card */}
                        <div className="bg-white rounded-xl border border-gray-200 p-8 flex flex-col items-center text-center gap-2 shadow-sm">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] mb-2">รหัสอ้างอิงภายใน</span>
                            <span className="text-4xl font-black text-gray-900 tracking-tighter">
                                WH-{(warehousesLength + 1).toString().padStart(3, '0')}
                            </span>
                            <div className="mt-4 px-4 py-1.5 bg-gray-50 text-gray-400 border border-gray-100 rounded-lg text-[10px] font-bold uppercase tracking-[0.2em]">
                                รหัสจัดสรรโดยระบบ
                            </div>
                        </div>

                        {/* Info Card */}
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 flex flex-col items-center text-center gap-6">
                            <div className="w-16 h-16 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 border border-gray-100 shadow-inner">
                                <TbInfoCircle size={32} />
                            </div>
                            <div className="space-y-3">
                                <h4 className="text-sm font-bold text-gray-800 uppercase tracking-tight">คำแนะนำการลงทะเบียน</h4>
                                <p className="text-xs font-semibold text-gray-500 leading-relaxed italic">
                                    "โปรดตรวจสอบชื่อคลังและสถานที่ตั้งให้ตรงกับหน้างานจริง เพื่อความแม่นยำในการติดตามสต็อก"
                                </p>
                            </div>
                            <div className="w-full pt-6 border-t border-gray-100 flex flex-col gap-3">
                                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400">
                                    <span>จำนวนคลังสินค้าเดิม</span>
                                    <span className="text-gray-900">{warehousesLength} แห่ง</span>
                                </div>
                                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400">
                                    <span>ลำดับที่กำลังสร้าง</span>
                                    <span className="text-primary-500">ลำดับที่ {warehousesLength + 1}</span>
                                </div>
                            </div>
                        </div>

                        {/* Final Action Button */}
                        <button
                            onClick={handleAddWarehouse}
                            className={`w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-3 transition-all ${warehousePrimaryButtonClass}`}
                        >
                            <TbCheck size={20} />
                            สร้างคลังสินค้าใหม่
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
