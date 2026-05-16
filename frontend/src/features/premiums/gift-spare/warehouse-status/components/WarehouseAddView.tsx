/**
 * Component "หน้าเพิ่มคลังสินค้าใหม่" (Warehouse Add View) - V4 Standard
 * ทำหน้าที่แสดงแบบฟอร์มสำหรับการลงทะเบียนคลังสินค้าใหม่เข้าระบบ
 */
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbBuildingWarehouse, 
    TbMapPin, 
    TbUser, 
    TbInfoCircle, 
    TbCheck
} from 'react-icons/tb';
import { WarehouseStock } from '../types';
import { StickyFormHeader } from '@/features/premiums/components';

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
            void Swal.fire({ 
                title: 'ข้อมูลไม่ครบถ้วน', 
                text: 'กรุณาระบุชื่อคลังและสถานที่จัดเก็บเพื่อดำเนินการต่อ', 
                icon: 'warning', 
                confirmButtonColor: '#f97316',
                customClass: {
                    popup: 'rounded-3xl',
                    confirmButton: 'rounded-xl px-8 py-2.5 font-bold'
                }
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

        void Swal.fire({
            title: 'บันทึกข้อมูล?',
            text: "คุณต้องการบันทึกการลงทะเบียนคลังสินค้าใหม่ใช่หรือไม่?",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#f97316',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'ยืนยันการบันทึก',
            cancelButtonText: 'ยกเลิก',
            customClass: {
                popup: 'rounded-3xl',
                confirmButton: 'rounded-xl px-8 py-2.5 font-bold',
                cancelButton: 'rounded-xl px-8 py-2.5 font-bold'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                onSave(nw);
            }
        });
    };

    return (
        <div className="min-h-screen bg-slate-50/50 -mt-6 -mx-6 animate-in fade-in slide-in-from-bottom-4 duration-700 flex flex-col">
            {/* V4 Standard Sticky Header */}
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
                saveLabel="บันทึกและสร้างคลัง"
                recorderName="ADMIN SYSTEM"
                recordDate={new Date().toLocaleDateString('th-TH')}
                docNo={`WH-NEW-${(warehousesLength + 1).toString().padStart(3, '0')}`}
                docLabel="รหัสอ้างอิง"
            />

            {/* Main Content Area */}
            <div className="flex-1 p-8 overflow-y-auto overflow-x-hidden">
                <div className="max-w-6xl mx-auto grid grid-cols-12 gap-8 pb-12">
                    
                    {/* Left Column: Form Details */}
                    <div className="col-span-12 lg:col-span-8 space-y-6">
                        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-10 space-y-8 relative overflow-hidden">
                            {/* Decorative background */}
                            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                            
                            <div className="flex items-center gap-3 px-2 mb-2 relative z-10">
                                <div className="w-1.5 h-5 bg-orange-600 rounded-full" />
                                <h2 className="text-xl font-semibold text-gray-800">ข้อมูลรายละเอียดคลังสินค้า</h2>
                            </div>

                            <div className="space-y-6 relative z-10">
                                {/* Name Input */}
                                <div className="group">
                                    <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">ชื่อคลังสินค้า <span className="text-orange-500">*</span></label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-300 group-focus-within:text-orange-500 transition-colors">
                                            <TbBuildingWarehouse size={22} />
                                        </div>
                                        <input 
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-lg font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" 
                                            placeholder="ระบุชื่อคลังสินค้า (เช่น คลังสำนักงานใหญ่, Store A...)"
                                            value={newWarehouse.name}
                                            onChange={(e) => setNewWarehouse({...newWarehouse, name: e.target.value})}
                                        />
                                    </div>
                                </div>

                                {/* Location Input */}
                                <div className="group">
                                    <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">สถานที่จัดเก็บ <span className="text-orange-500">*</span></label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-300 group-focus-within:text-orange-500 transition-colors">
                                            <TbMapPin size={22} />
                                        </div>
                                        <input 
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-lg font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" 
                                            placeholder="ระบุอาคาร ชั้น หรือโซนการจัดเก็บ..."
                                            value={newWarehouse.location}
                                            onChange={(e) => setNewWarehouse({...newWarehouse, location: e.target.value})}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Manager Input */}
                                    <div className="group">
                                        <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">ผู้รับผิดชอบ</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-300 group-focus-within:text-orange-500 transition-colors">
                                                <TbUser size={22} />
                                            </div>
                                            <input 
                                                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-lg font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all" 
                                                placeholder="ชื่อพนักงานดูแลคลัง..."
                                                value={newWarehouse.manager}
                                                onChange={(e) => setNewWarehouse({...newWarehouse, manager: e.target.value})}
                                            />
                                        </div>
                                    </div>

                                    {/* Status Select */}
                                    <div className="group">
                                        <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">สถานะเริ่มต้น</label>
                                        <select 
                                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-lg font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all appearance-none cursor-pointer"
                                            value={newWarehouse.status}
                                            onChange={(e) => setNewWarehouse({...newWarehouse, status: e.target.value as any})}
                                        >
                                            <option value="active">เปิดใช้งานตามปกติ (Active)</option>
                                            <option value="full">คลังเต็ม (Full Capacity)</option>
                                            <option value="maintenance">ปิดปรับปรุง (Maintenance)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Info & Preview */}
                    <div className="col-span-12 lg:col-span-4 space-y-6">
                        {/* ID Preview Card */}
                        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-[2.5rem] p-1 shadow-lg shadow-orange-200">
                            <div className="bg-white rounded-[2.3rem] p-8 flex flex-col items-center text-center gap-2">
                                <span className="text-xs font-black text-orange-400 uppercase tracking-[0.2em]">รหัสคลังสินค้า (ฉบับร่าง)</span>
                                <span className="text-4xl font-black text-gray-900 tracking-tighter">
                                    WH-{(warehousesLength + 1).toString().padStart(3, '0')}
                                </span>
                                <div className="mt-4 px-4 py-1 bg-orange-50 text-orange-600 rounded-full text-xs font-black uppercase tracking-wider">
                                    Auto Generated
                                </div>
                            </div>
                        </div>

                        {/* Info Card */}
                        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8 flex flex-col items-center text-center gap-6">
                            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500">
                                <TbInfoCircle size={32} />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-lg font-black text-gray-800">คำแนะนำการลงทะเบียน</h3>
                                <p className="text-sm font-bold text-gray-400 leading-relaxed px-4">
                                    กรุณาตรวจสอบชื่อคลังและสถานที่จัดเก็บให้ถูกต้อง <br />
                                    เพื่อความสะดวกในการจัดสรรสต็อก <br />
                                    และระบบรายงานผลในภายหลัง
                                </p>
                            </div>
                            <div className="w-full pt-6 border-t border-gray-50 flex flex-col gap-3">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="font-bold text-gray-400">จำนวนคลังเดิม</span>
                                    <span className="font-black text-gray-800">{warehousesLength} แห่ง</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="font-bold text-gray-400">คลังที่กำลังสร้าง</span>
                                    <span className="font-black text-orange-500">ลำดับที่ {warehousesLength + 1}</span>
                                </div>
                            </div>
                        </div>

                        {/* Quick Action Button in Right Col (Mobile Friendly) */}
                        <button 
                            onClick={handleAddWarehouse}
                            className="w-full py-5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-[2rem] font-black text-lg flex items-center justify-center gap-3 transition-all shadow-xl shadow-emerald-100 active:scale-95 group"
                        >
                            <TbCheck size={24} className="group-hover:scale-110 transition-transform" />
                            บันทึกข้อมูล
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
};
