/**
 * Modal สำหรับเพิ่ม/แก้ไขสินค้าในคลัง (Warehouse Stock Modal)
 * ทำหน้าที่:
 * 1. เพิ่มสินค้าใหม่เข้าคลัง
 * 2. แก้ไขข้อมูลสินค้าที่มีอยู่
 * 3. ระบุข้อมูลสต็อก ราคา และตำแหน่งในคลัง
 */
import React, { useState, useEffect } from 'react';
import { TbX, TbPackage, TbWarehouse, TbMapPin, TbCurrencyBaht } from 'react-icons/tb';
import { ModalFrame, SectionTitle, BodyText } from '@/features/premiums/components';
import type { WarehouseStockItem } from './WarehouseInventoryPage';

interface WarehouseStockModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingStock: WarehouseStockItem | null;
    onSave: (stock: WarehouseStockItem) => void;
}

const INITIAL_FORM: Omit<WarehouseStockItem, 'id'> = {
    sku: '',
    name: '',
    category: 'ของแถม',
    warehouse: 'คลังสินค้าหลัก',
    warehouseCode: 'WH-MAIN',
    stock: 0,
    minStock: 0,
    maxStock: 0,
    retailPrice: 0,
    costPrice: 0,
    lastUpdated: new Date().toISOString().split('T')[0],
    status: 'in_stock',
    location: '',
    description: ''
};

const WarehouseStockModal = ({ isOpen, onClose, editingStock, onSave }: WarehouseStockModalProps) => {
    const [form, setForm] = useState<Omit<WarehouseStockItem, 'id'>>(INITIAL_FORM);

    useEffect(() => {
        if (editingStock) {
            const { id, ...rest } = editingStock;
            setForm(rest);
        } else {
            setForm({ ...INITIAL_FORM, lastUpdated: new Date().toISOString().split('T')[0] });
        }
    }, [editingStock, isOpen]);

    const updateForm = (field: string, value: any) => {
        setForm(prev => ({ ...prev, [field]: value }));
    };

    const calculateStatus = (stock: number, minStock: number, maxStock: number): WarehouseStockItem['status'] => {
        if (stock === 0) return 'out_of_stock';
        if (stock < minStock) return 'low_stock';
        if (stock > maxStock) return 'overstock';
        return 'in_stock';
    };

    const handleSubmit = () => {
        if (!form.sku || !form.name) {
            return;
        }

        const status = calculateStatus(form.stock, form.minStock, form.maxStock);
        const stockData: WarehouseStockItem = {
            id: editingStock?.id || Date.now(),
            ...form,
            status
        };

        onSave(stockData);
    };

    if (!isOpen) return null;

    return (
        <ModalFrame
            title={editingStock ? 'แก้ไขสินค้าในคลัง' : 'เพิ่มสินค้าเข้าคลัง'}
            onClose={onClose}
        >
            <div className="max-w-4xl space-y-8">
                {/* Header */}
                <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
                    <div className="p-3 bg-primary-600 text-white rounded-2xl shadow-lg shadow-primary-100">
                        <TbPackage size={24} />
                    </div>
                    <div>
                        <SectionTitle className="text-xl font-semibold text-gray-800 tracking-tight">
                            {editingStock ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}
                        </SectionTitle>
                        <BodyText className="text-[10px] text-gray-400 font-medium uppercase tracking-widest mt-0.5">
                            Warehouse Stock Management
                        </BodyText>
                    </div>
                </div>

                {/* Product Information Section */}
                <div className="bg-gray-50/50 rounded-3xl p-6 border border-gray-100">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-1.5 h-4 bg-primary-500 rounded-full" />
                        <SectionTitle as="h4" className="text-sm font-semibold text-gray-800 uppercase tracking-widest">ข้อมูลสินค้า</SectionTitle>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest ml-1">SKU</label>
                            <input
                                type="text"
                                value={form.sku}
                                onChange={(e) => updateForm('sku', e.target.value)}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-primary-500 outline-none transition-all font-normal text-sm"
                                placeholder="PRM-XXX-000"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest ml-1">หมวดหมู่</label>
                            <select
                                value={form.category}
                                onChange={(e) => updateForm('category', e.target.value)}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-primary-500 outline-none transition-all font-normal text-sm"
                            >
                                <option value="ของแถม">ของแถม</option>
                                <option value="อะไหล่">อะไหล่</option>
                                <option value="อุปกรณ์">อุปกรณ์</option>
                            </select>
                        </div>

                        <div className="col-span-2 space-y-1">
                            <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest ml-1">ชื่อสินค้า</label>
                            <input
                                type="text"
                                value={form.name}
                                onChange={(e) => updateForm('name', e.target.value)}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-primary-500 outline-none transition-all font-normal text-sm"
                                placeholder="ชื่อสินค้า..."
                            />
                        </div>

                        <div className="col-span-2 space-y-1">
                            <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest ml-1">รายละเอียด</label>
                            <textarea
                                value={form.description}
                                onChange={(e) => updateForm('description', e.target.value)}
                                rows={2}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-primary-500 outline-none transition-all font-normal text-sm resize-none"
                                placeholder="รายละเอียดเพิ่มเติม..."
                            />
                        </div>
                    </div>
                </div>

                {/* Warehouse Location Section */}
                <div className="bg-gray-50/50 rounded-3xl p-6 border border-gray-100">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-1.5 h-4 bg-blue-500 rounded-full" />
                        <SectionTitle as="h4" className="text-sm font-semibold text-gray-800 uppercase tracking-widest">ตำแหน่งในคลัง</SectionTitle>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest ml-1">คลังสินค้า</label>
                            <div className="relative">
                                <TbWarehouse className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                <select
                                    value={form.warehouseCode}
                                    onChange={(e) => {
                                        const warehouseName = e.target.value === 'WH-MAIN' ? 'คลังสินค้าหลัก' : 'คลังหน้าร้าน';
                                        updateForm('warehouseCode', e.target.value);
                                        updateForm('warehouse', warehouseName);
                                    }}
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-primary-500 outline-none transition-all font-normal text-sm"
                                >
                                    <option value="WH-MAIN">คลังสินค้าหลัก</option>
                                    <option value="WH-FRT">คลังหน้าร้าน</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest ml-1">ตำแหน่ง</label>
                            <div className="relative">
                                <TbMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                <input
                                    type="text"
                                    value={form.location}
                                    onChange={(e) => updateForm('location', e.target.value.toUpperCase())}
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-primary-500 outline-none transition-all font-normal text-sm"
                                    placeholder="A-01-01"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest ml-1">วันที่อัปเดต</label>
                            <input
                                type="date"
                                value={form.lastUpdated}
                                onChange={(e) => updateForm('lastUpdated', e.target.value)}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-primary-500 outline-none transition-all font-normal text-sm"
                            />
                        </div>
                    </div>
                </div>

                {/* Stock & Pricing Section */}
                <div className="bg-gray-50/50 rounded-3xl p-6 border border-gray-100">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-1.5 h-4 bg-primary-500 rounded-full" />
                        <SectionTitle as="h4" className="text-sm font-semibold text-gray-800 uppercase tracking-widest">สต็อกและราคา</SectionTitle>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        {/* Stock Levels */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <TbPackage size={16} className="text-primary-500" />
                                <span className="text-xs font-semibold text-gray-700">ระดับสต็อก</span>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">ปัจจุบัน</label>
                                    <input
                                        type="number"
                                        value={form.stock}
                                        onChange={(e) => updateForm('stock', parseInt(e.target.value) || 0)}
                                        className="w-full px-3 py-2.5 rounded-xl border-2 border-primary-200 bg-primary-50/30 focus:border-primary-500 outline-none transition-all font-normal text-lg text-center text-primary-700"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">ขั้นต่ำ</label>
                                    <input
                                        type="number"
                                        value={form.minStock}
                                        onChange={(e) => updateForm('minStock', parseInt(e.target.value) || 0)}
                                        className="w-full px-3 py-2.5 rounded-xl border border-amber-200 bg-amber-50/30 focus:border-amber-500 outline-none transition-all font-normal text-sm text-center"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">สูงสุด</label>
                                    <input
                                        type="number"
                                        value={form.maxStock}
                                        onChange={(e) => updateForm('maxStock', parseInt(e.target.value) || 0)}
                                        className="w-full px-3 py-2.5 rounded-xl border border-blue-200 bg-blue-50/30 focus:border-blue-500 outline-none transition-all font-normal text-sm text-center"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Pricing */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <TbCurrencyBaht size={16} className="text-primary-500" />
                                <span className="text-xs font-semibold text-gray-700">ราคา</span>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">ราคาทุน</label>
                                    <input
                                        type="number"
                                        value={form.costPrice}
                                        onChange={(e) => updateForm('costPrice', parseInt(e.target.value) || 0)}
                                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-primary-500 outline-none transition-all font-normal text-sm text-right"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">ราคาขาย</label>
                                    <input
                                        type="number"
                                        value={form.retailPrice}
                                        onChange={(e) => updateForm('retailPrice', parseInt(e.target.value) || 0)}
                                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white focus:border-primary-500 outline-none transition-all font-normal text-sm text-right"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Status Indicator */}
                <div className="bg-slate-900 rounded-2xl p-5 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-[9px] font-medium uppercase tracking-widest text-gray-500">สถานะสินค้า</span>
                            <div className="text-lg font-semibold text-primary-400 mt-1">
                                {form.stock === 0 ? 'OUT OF STOCK' :
                                 form.stock < form.minStock ? 'LOW STOCK' :
                                 form.stock > form.maxStock ? 'OVERSTOCK' : 'IN STOCK'}
                            </div>
                        </div>
                        <div className="text-right">
                            <span className="text-[9px] font-medium uppercase tracking-widest text-gray-500">มูลค่ารวม</span>
                            <div className="text-2xl font-bold text-primary-400 mt-1">
                                ฿{(form.stock * form.costPrice).toLocaleString()}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                    <button
                        onClick={onClose}
                        className="px-8 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-all"
                    >
                        ยกเลิก
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={!form.sku || !form.name}
                        className={`flex items-center gap-2 px-10 py-3 rounded-xl font-semibold text-sm uppercase tracking-widest transition-all shadow-lg active:scale-95 ${
                            form.sku && form.name
                                ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-primary-100'
                                : 'bg-gray-100 text-gray-300 cursor-not-allowed shadow-none'
                        }`}
                    >
                        {editingStock ? 'บันทึกการแก้ไข' : 'เพิ่มสินค้า'}
                    </button>
                </div>
            </div>
        </ModalFrame>
    );
};

export default WarehouseStockModal;