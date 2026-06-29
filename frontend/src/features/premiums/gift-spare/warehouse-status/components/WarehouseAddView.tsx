import React, { useState } from 'react';
import {
    TbBuildingWarehouse,
    TbCheck
} from 'react-icons/tb';
import { FormSection, FormField, InputField } from '@/components/forms';
import { WarehouseStock } from '../types';
import { fireWarehouseAlert } from '../alertTheme';
import { StickyFormHeader, StepFormLayout } from '@/features/premiums/components';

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

    const steps = [
        {
            id: 'info',
            title: 'ข้อมูลคลังสินค้า',
            subtitle: 'รายละเอียดทั่วไป',
            isActive: true,
            onClick: () => {},
        }
    ];

    const tools = (
        <div className="space-y-4">
            <div className="bg-white rounded-xl border border-zinc-200 p-6 flex flex-col items-center text-center gap-2 shadow-sm">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] mb-2">รหัสอ้างอิงภายใน</span>
                <span className="text-4xl font-black text-gray-900 tracking-tighter">
                    WH-{(warehousesLength + 1).toString().padStart(3, '0')}
                </span>
                <div className="mt-4 px-4 py-1.5 bg-gray-50 text-gray-400 border border-gray-100 rounded-lg text-[10px] font-bold uppercase tracking-[0.2em]">
                    รหัสจัดสรรโดยระบบ
                </div>
            </div>
            <button
                type="button"
                onClick={handleAddWarehouse}
                className="w-full text-left p-3.5 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group bg-white shadow-sm"
            >
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbCheck size={20} />
                    </div>
                    <div className="text-left">
                        <span className="text-[13px] font-bold text-zinc-700 group-hover:text-primary-700 block">สร้างคลังสินค้าใหม่</span>
                        <span className="text-[11px] text-zinc-500 block">ลงทะเบียนคลังระบบ</span>
                    </div>
                </div>
            </button>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <StepFormLayout
                header={
                    <StickyFormHeader
                        title="ลงทะเบียนคลังสินค้าใหม่"
                        icon={TbBuildingWarehouse}
                        onBack={onCancel}
                        onSave={handleAddWarehouse}
                        docNo={`WH-${(warehousesLength + 1).toString().padStart(3, '0')}`}
                        docLabel="รหัสอ้างอิง"
                        topOffset="top-[64px]"
                    />
                }
                steps={steps}
                tools={tools}
            >
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                    <main className="flex-1 p-6 md:p-10 overflow-auto text-left">
                        <div className="relative z-10">
                            <FormSection title="รายละเอียดข้อมูลจำเพาะคลังสินค้า" cols={3}>
                                <FormField label="ชื่อคลังสินค้า (STORAGE NAME)" required>
                                    <InputField
                                        placeholder="ระบุชื่อคลังสินค้า..."
                                        value={newWarehouse.name}
                                        onChange={(e) => setNewWarehouse({ ...newWarehouse, name: e.target.value })}
                                    />
                                </FormField>
                                <FormField label="สถานที่จัดเก็บ (LOCATION)" required>
                                    <InputField
                                        placeholder="ชั้น, โซน, หรืออาคารที่จัดเก็บ..."
                                        value={newWarehouse.location}
                                        onChange={(e) => setNewWarehouse({ ...newWarehouse, location: e.target.value })}
                                    />
                                </FormField>
                                <FormField label="ผู้รับผิดชอบ (MANAGER)">
                                    <InputField
                                        placeholder="ระบุชื่อผู้รับผิดชอบคลัง..."
                                        value={newWarehouse.manager}
                                        onChange={(e) => setNewWarehouse({ ...newWarehouse, manager: e.target.value })}
                                    />
                                </FormField>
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
                        </div>
                    </main>
                </div>
            </StepFormLayout>
        </div>
    );
};
