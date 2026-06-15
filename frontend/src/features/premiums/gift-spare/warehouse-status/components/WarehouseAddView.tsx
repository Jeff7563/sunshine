import { SectionTitle } from '@/components';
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
                    { label: 'สถานะคลังสินค้า' },
                    { label: 'เพิ่มคลังใหม่', active: true }
                ]}
                onBack={onCancel}
                onSave={handleAddWarehouse}
                onExit={onCancel}
                saveLabel="บันทึกสร้างคลังสินค้า"
                recorderName="ผู้ดูแลระบบ"
                recordDate={new Date().toLocaleDateString('th-TH')}
                docNo={`WH-NEW-${(warehousesLength + 1).toString().padStart(3, '0')}`}
                docLabel="รหัสอ้างอิง"
                saveButtonClassName={warehousePrimaryButtonClass}
                topOffset="top-[64px]"
            />

            {/* Main Content Area */}
            <div className="flex-1 p-10 overflow-y-auto overflow-x-hidden">
                <div className="max-w-7xl mx-auto grid grid-cols-12 gap-10 pb-16">

                    {/* Left Column: Form Details - Minimalist */}
                    <div className="col-span-12 lg:col-span-8 space-y-8">
                        <div className="bg-white rounded-[3rem] border border-gray-100 shadow-sm p-12 space-y-10 relative overflow-hidden group hover:border-gray-200 transition-all duration-500">
                            <div className="flex items-center gap-4 relative z-10">
                                <div className="w-1 h-6 bg-gray-900 rounded-full" />
                                <SectionTitle as="h3" className="text-2xl font-bold text-gray-800 tracking-tight uppercase">ข้อมูลจำเพาะคลังสินค้า</SectionTitle>
                            </div>

                            <div className="space-y-8 relative z-10">
                                {/* Name Input */}
                                <div className="group/input">
                                    <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-3 ml-2">ชื่อคลังสินค้า (STORAGE NAME) <span className="text-primary-500">*</span></label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-gray-300 group-focus-within/input:text-gray-900 transition-colors">
                                            <TbBuildingWarehouse size={24} />
                                        </div>
                                        <input
                                            className="w-full pl-14 pr-6 py-5 bg-gray-50 border border-gray-100 rounded-2xl text-xl font-normal text-gray-800 outline-none focus:bg-white focus:border-gray-900 focus:ring-4 focus:ring-gray-950/5 transition-all shadow-inner"
                                            placeholder="ระบุชื่อคลังสินค้า..."
                                            value={newWarehouse.name}
                                            onChange={(e) => setNewWarehouse({ ...newWarehouse, name: e.target.value })}
                                        />
                                    </div>
                                </div>

                                {/* Location Input */}
                                <div className="group/input">
                                    <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-3 ml-2">สถานที่จัดเก็บ (LOCATION) <span className="text-primary-500">*</span></label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-gray-300 group-focus-within/input:text-gray-900 transition-colors">
                                            <TbMapPin size={24} />
                                        </div>
                                        <input
                                            className="w-full pl-14 pr-6 py-5 bg-gray-50 border border-gray-100 rounded-2xl text-xl font-normal text-gray-800 outline-none focus:bg-white focus:border-gray-900 focus:ring-4 focus:ring-gray-950/5 transition-all shadow-inner"
                                            placeholder="ชั้น, โซน, หรืออาคารที่จัดเก็บ..."
                                            value={newWarehouse.location}
                                            onChange={(e) => setNewWarehouse({ ...newWarehouse, location: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                                    {/* Manager Input */}
                                    <div className="group/input">
                                        <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-3 ml-2">ผู้รับผิดชอบ (SUPERVISOR)</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-gray-300 group-focus-within/input:text-gray-900 transition-colors">
                                                <TbUser size={24} />
                                            </div>
                                            <input
                                                className="w-full pl-14 pr-6 py-5 bg-gray-50 border border-gray-100 rounded-2xl text-lg font-normal text-gray-700 outline-none focus:bg-white focus:border-gray-900 focus:ring-4 focus:ring-gray-950/5 transition-all shadow-inner"
                                                placeholder="ชื่อพนักงานที่ดูแล"
                                                value={newWarehouse.manager}
                                                onChange={(e) => setNewWarehouse({ ...newWarehouse, manager: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    {/* Status Select */}
                                    <div className="group/input">
                                        <label className="block text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-3 ml-2">สถานะเริ่มต้น (INITIAL STATUS)</label>
                                        <div className="relative">
                                            <select
                                                className="w-full px-6 py-5 bg-gray-50 border border-gray-100 rounded-2xl text-lg font-normal text-gray-700 outline-none focus:bg-white focus:border-gray-900 focus:ring-4 focus:ring-gray-950/5 transition-all appearance-none cursor-pointer shadow-inner"
                                                value={newWarehouse.status}
                                                onChange={(e) => setNewWarehouse({ ...newWarehouse, status: e.target.value as any })}
                                            >
                                                <option value="active">ใช้งานปกติ (OPERATIONAL)</option>
                                                <option value="full">คลังเต็ม (MAX CAPACITY)</option>
                                                <option value="maintenance">ปิดปรับปรุง (UNDER MAINTENANCE)</option>
                                            </select>
                                            <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-400">
                                                <TbChevronDown size={20} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Info & Preview - Minimalist */}
                    <div className="col-span-12 lg:col-span-4 space-y-8">
                        {/* ID Preview Card */}
                        <div className="bg-white rounded-[3rem] border border-gray-100 p-10 flex flex-col items-center text-center gap-2 shadow-sm group hover:border-primary-200 transition-all duration-500">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] mb-2">รหัสอ้างอิงภายใน</span>
                            <span className="text-5xl font-black text-gray-900 tracking-tighter group-hover:text-primary-600 transition-colors">
                                WH-{(warehousesLength + 1).toString().padStart(3, '0')}
                            </span>
                            <div className="mt-6 px-6 py-2 bg-gray-50 text-gray-400 border border-gray-100 rounded-full text-[10px] font-bold uppercase tracking-[0.2em]">
                                รหัสจัดสรรโดยระบบ
                            </div>
                        </div>

                        {/* Info Card */}
                        <div className="bg-white rounded-[3rem] border border-gray-100 shadow-sm p-10 flex flex-col items-center text-center gap-8 relative hover:border-gray-200 transition-colors">
                            <div className="w-20 h-20 bg-gray-50 rounded-[2rem] flex items-center justify-center text-gray-400 border border-gray-100 shadow-inner group-hover:text-primary-500 transition-colors">
                                <TbInfoCircle size={40} />
                            </div>
                            <div className="space-y-4">
                                <SectionTitle as="h4" className="text-lg font-bold text-gray-800 uppercase tracking-tight leading-none">คำแนะนำการลงทะเบียน</SectionTitle>
                                <p className="text-sm font-semibold text-gray-400 leading-relaxed px-6 italic">
                                    "โปรดตรวจสอบชื่อคลังและสถานที่ตั้งให้ตรงกับหน้างานจริง เพื่อความแม่นยำในการติดตามสต็อก"
                                </p>
                            </div>
                            <div className="w-full pt-8 border-t border-gray-50 flex flex-col gap-4">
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
                            className={`w-full py-6 rounded-[2.5rem] font-bold text-lg flex items-center justify-center gap-4 group uppercase tracking-[0.1em] shadow-lg shadow-gray-200 hover:shadow-primary-200/20 ${warehousePrimaryButtonClass}`}
                        >
                            <TbCheck size={28} className="group-hover:scale-110 transition-transform duration-300" />
                            สร้างคลังสินค้าใหม่
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
};
