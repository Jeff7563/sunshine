/**
 * ส่วนประกอบ "โมดัลโอนย้ายระหว่างคลังสินค้า" (Warehouse Transfer Modal)
 * ทำหน้าที่:
 * 1. หน้าต่าง Pop-up สำหรับบันทึกการโอนย้ายสินค้าพรีเมียมระหว่างคลังสินค้าภายในสาขา
 * 2. เลือกคลังต้นทาง-ปลายทาง, สาขาที่ดำเนินการ และระบุพนักงานผู้โอน
 * 3. รองรับการเลือกรายการสินค้า (Chassis/Part) และแก้ไขราคาโอนย้ายรายรายการก่อนบันทึก
 */
import React from 'react';
import type { StockTransferFormData, TransferVehicle } from '@/features/stock/tf/stock-transfer/types';
import { ModalFrame, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';
import {
    TbBuildingWarehouse, TbPlus, TbTrash,
    TbCheck, TbBox, TbUser, TbFileText,
    TbShoppingCart, TbTruckDelivery, TbCalendar, TbInfoCircle, TbDeviceFloppy
} from 'react-icons/tb';

interface BranchOption {
    id: number;
    branch_name: string;
}

interface WarehouseOption {
    id: number;
    warehouse_name: string;
}

interface WarehouseTransferModalProps {
    open: boolean;
    form: StockTransferFormData & { shopee_order_no?: string; tracking_no?: string; platform?: string };
    activeBranches: BranchOption[];
    fromWarehouses: WarehouseOption[];
    toWarehouses: WarehouseOption[];
    availableVehicles: TransferVehicle[];
    selectedVehicles: TransferVehicle[];
    onFormChange: (updater: (prev: any) => any) => void;
    onSelectVehicle: (vehicle: TransferVehicle) => void;
    onRemoveVehicle: (id: number) => void;
    onClose: () => void;
    onSubmit: () => void;
}

const WarehouseTransferModal = ({
    open,
    form,
    activeBranches,
    fromWarehouses,
    toWarehouses,
    availableVehicles,
    selectedVehicles,
    onFormChange,
    onSelectVehicle,
    onRemoveVehicle,
    onClose,
    onSubmit,
}: WarehouseTransferModalProps) => {
    if (!open) return null;

    const InputLabel = ({ children }: { children: React.ReactNode }) => (
        <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-1.5 ml-1 block">{children}</label>
    );

    return (
        <ModalFrame title="โอนย้ายระหว่างคลังสินค้า" onClose={onClose}>
            <div className="flex flex-col gap-8 max-w-6xl">
                {/* Modern Transaction Header */}
                <div className="flex items-center gap-5 pb-6 border-b border-gray-100">
                    <div className="p-4 bg-primary-600 text-white rounded-[20px] shadow-xl shadow-primary-100 rotate-3">
                        <TbBuildingWarehouse size={28} />
                    </div>
                    <div>
                        <SectionTitle className="text-2xl font-semibold text-gray-800 tracking-tight leading-none">บันทึกโอนย้ายระหว่างคลัง</SectionTitle>
                        <BodyText className="mt-1.5 text-[10px] text-gray-400 font-medium uppercase tracking-[0.2em]">Internal Warehouse Inventory Transfer</BodyText>
                    </div>
                </div>

                {/* Unified Info Section - Pricing Record Style */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-gray-50/30 p-8 rounded-[40px] border border-gray-100">
                    {/* Left Side: Date & Document */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="w-1.5 h-5 bg-primary-500 rounded-full" />
                            <SectionTitle as="h4" className="text-sm font-semibold text-gray-800 uppercase tracking-widest">ข้อมูลการโอนย้าย</SectionTitle>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <InputLabel>เลขที่ใบโอนย้าย</InputLabel>
                                <div className="relative group">
                                    <TbFileText className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-primary-500 transition-colors" size={16} />
                                    <input
                                        value={form.transfer_no || ''}
                                        onChange={(e) => onFormChange((prev: any) => ({ ...prev, transfer_no: e.target.value }))}
                                        className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-100 bg-white shadow-sm focus:border-primary-500 outline-none transition-all font-normal text-xs"
                                        placeholder="TRF-XXXXX"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <InputLabel>วันที่โอนย้าย</InputLabel>
                                <div className="relative group">
                                    <TbCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-primary-500 transition-colors" size={16} />
                                    <input
                                        type="date"
                                        value={form.transfer_date}
                                        onChange={(e) => onFormChange((prev: any) => ({ ...prev, transfer_date: e.target.value }))}
                                        className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-100 bg-white shadow-sm focus:border-primary-500 outline-none transition-all font-normal text-xs"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="p-5 bg-blue-50/50 rounded-3xl border border-blue-100 flex items-center gap-4">
                            <TbInfoCircle className="text-blue-500" size={20} />
                            <BodyText className="text-[11px] font-medium text-blue-700 leading-relaxed">กรุณาตรวจสอบคลังสินค้าต้นทางและปลายทางให้ถูกต้องก่อนยืนยัน</BodyText>
                        </div>
                    </div>

                    {/* Right Side: Branches & Staff */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="w-1.5 h-5 bg-primary-500 rounded-full" />
                            <SectionTitle as="h4" className="text-sm font-semibold text-gray-800 uppercase tracking-widest">สถานที่และผู้รับผิดชอบ</SectionTitle>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <InputLabel>คลังสินค้าต้นทาง</InputLabel>
                                <select
                                    value={form.from_warehouse_id}
                                    onChange={(e) => onFormChange((prev: any) => ({ ...prev, from_warehouse_id: Number(e.target.value) }))}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-white shadow-sm focus:border-primary-500 outline-none transition-all font-normal text-xs"
                                >
                                    <option value={0}>เลือกคลังต้นทาง</option>
                                    {fromWarehouses.map((w) => <option key={w.id} value={w.id}>{w.warehouse_name}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <InputLabel>คลังสินค้าปลายทาง</InputLabel>
                                <select
                                    value={form.to_warehouse_id}
                                    onChange={(e) => onFormChange((prev: any) => ({ ...prev, to_warehouse_id: Number(e.target.value) }))}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-white shadow-sm focus:border-primary-500 outline-none transition-all font-normal text-xs"
                                >
                                    <option value={0}>เลือกคลังปลายทาง</option>
                                    {toWarehouses.map((w) => <option key={w.id} value={w.id}>{w.warehouse_name}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <InputLabel>สาขาที่ดำเนินการ</InputLabel>
                                <select
                                    value={form.from_branch_id}
                                    onChange={(e) => onFormChange((prev: any) => ({ ...prev, from_branch_id: Number(e.target.value) }))}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-white shadow-sm focus:border-primary-500 outline-none transition-all font-normal text-xs"
                                >
                                    <option value={0}>เลือกสาขา</option>
                                    {activeBranches.map((b) => <option key={b.id} value={b.id}>{b.branch_name}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <InputLabel>พนักงานผู้โอน</InputLabel>
                                <div className="relative group">
                                    <TbUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-primary-500 transition-colors" size={16} />
                                    <input
                                        value={form.transfer_staff_id}
                                        onChange={(e) => onFormChange((prev: any) => ({ ...prev, transfer_staff_id: e.target.value }))}
                                        className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-100 bg-white shadow-sm focus:border-primary-500 outline-none transition-all font-normal text-xs"
                                        placeholder="รหัสพนักงาน..."
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="bg-gray-900 p-5 rounded-[28px] text-white flex justify-between items-center shadow-lg">
                            <div className="flex flex-col">
                                <span className="text-[9px] font-medium uppercase tracking-widest text-gray-500">สถานะการโอนย้าย</span>
                                <span className="text-lg font-semibold text-primary-400">DRAFT : รอการเลือกสินค้า</span>
                            </div>
                            <TbDeviceFloppy className="text-primary-500" size={28} />
                        </div>
                    </div>
                </div>

                {/* Items Selection Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-[450px]">
                    {/* Left: Available Items */}
                    <div className="flex flex-col border border-gray-100 rounded-[32px] overflow-hidden bg-white shadow-sm">
                        <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                            <span className="text-xs font-medium text-gray-500 uppercase tracking-widest flex items-center gap-2">
                                <TbBox size={16} /> สินค้าพร้อมโอน
                            </span>
                            <span className="px-2 py-1 bg-gray-200 rounded text-[10px] font-semibold text-gray-600">{availableVehicles.length} รายการ</span>
                        </div>
                        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
                            {availableVehicles.map((v) => (
                                <button
                                    key={v.id}
                                    onClick={() => onSelectVehicle(v)}
                                    className="w-full px-6 py-4 text-left hover:bg-primary-50 group transition-all flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="p-2.5 bg-gray-100 text-gray-400 rounded-xl group-hover:bg-white group-hover:text-primary-500 transition-all border border-transparent group-hover:border-primary-100">
                                            <TbBox size={20} />
                                        </div>
                                        <div>
                                            <BodyText className="text-sm font-medium text-gray-800 leading-none mb-1">{v.chassis_no}</BodyText>
                                            <BodyText className="text-[10px] font-medium text-gray-400 uppercase tracking-tighter">{v.brand} {v.model}</BodyText>
                                        </div>
                                    </div>
                                    <TbPlus className="text-gray-300 group-hover:text-primary-500 transition-colors" size={18} />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Right: Selected Items (Price Editing) */}
                    <div className="flex flex-col border-2 border-primary-100 rounded-[32px] overflow-hidden bg-white shadow-xl shadow-primary-900/5">
                        <div className="px-6 py-4 bg-primary-600 flex justify-between items-center text-white">
                            <span className="text-xs font-semibold uppercase tracking-widest flex items-center gap-2">
                                <TbShoppingCart size={18} /> รายการที่ต้องการโอน (แก้ไขราคา)
                            </span>
                            <span className="px-2 py-1 bg-white/20 rounded text-[10px] font-semibold">{selectedVehicles.length}</span>
                        </div>
                        <div className="flex-1 overflow-y-auto divide-y divide-gray-50 min-h-[300px]">
                            {selectedVehicles.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-primary-200 gap-2 opacity-50">
                                    <TbTruckDelivery size={48} strokeWidth={1} />
                                    <BodyText className="text-xs font-medium">เลือกสินค้าเพื่อเริ่มต้นการโอน</BodyText>
                                </div>
                            ) : (
                                selectedVehicles.map((v: any) => (
                                    <div key={v.id} className="px-6 py-5 flex flex-col gap-4 hover:bg-gray-50 transition-colors">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="p-2.5 bg-primary-50 text-primary-600 rounded-xl">
                                                    <TbBox size={20} />
                                                </div>
                                                <div>
                                                    <BodyText className="text-sm font-medium text-gray-800 leading-none mb-1">{v.chassis_no}</BodyText>
                                                    <BodyText className="text-[10px] font-medium text-gray-400 uppercase tracking-tighter">{v.brand} {v.model}</BodyText>
                                                </div>
                                            </div>
                                            <button onClick={() => onRemoveVehicle(v.id)} className="p-1.5 text-gray-300 hover:text-red-500 transition-all">
                                                <TbTrash size={18} />
                                            </button>
                                        </div>
                                        {/* Price Input Column */}
                                        <div className="flex items-center gap-4 pl-14">
                                            <span className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em]">ระบุราคาโอน:</span>
                                            <div className="relative flex-1 max-w-[180px]">
                                                <input
                                                    type="number"
                                                    defaultValue={v.price || 0}
                                                    className="w-full pl-3 pr-10 py-1.5 bg-primary-50/50 border border-primary-100 rounded-xl text-sm font-normal text-primary-700 outline-none focus:bg-white focus:border-primary-500 transition-all text-right"
                                                    placeholder="0.00"
                                                />
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-primary-300">THB</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex justify-end gap-3 pt-2">
                    <button onClick={onClose} className="px-8 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-all">ยกเลิก</button>
                    <button
                        onClick={onSubmit}
                        disabled={selectedVehicles.length === 0}
                        className={`flex items-center gap-3 px-12 py-3 rounded-2xl font-semibold text-sm uppercase tracking-widest transition-all shadow-xl active:scale-95 ${selectedVehicles.length > 0 ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-primary-100' : 'bg-gray-100 text-gray-300 cursor-not-allowed shadow-none'
                            }`}
                    >
                        <TbCheck size={20} /> ยืนยันการบันทึกโอนย้าย
                    </button>
                </div>
            </div>
        </ModalFrame>
    );
};

export default WarehouseTransferModal;