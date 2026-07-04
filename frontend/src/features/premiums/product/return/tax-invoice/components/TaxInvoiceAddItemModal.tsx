import { SectionTitle } from '@/components';
/**
 * ส่วนแสดงผล: หน้าต่าง Pop-up (Modals) สำหรับการเพิ่มรายการสินค้าใบกำกับภาษี
 */
import React from 'react';
import {
    TbFileText, TbX, TbPlus
} from 'react-icons/tb';
import { TaxInvoiceLineItem } from '@/regionAPI/pr/pr_product_return_tax_invoice/types';

interface TaxInvoiceAddItemModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (item: Omit<TaxInvoiceLineItem, 'id'>) => void;
    editingItem?: TaxInvoiceLineItem;
}

export default function TaxInvoiceAddItemModal({
    isOpen,
    onClose,
    onAdd,
    editingItem,
}: TaxInvoiceAddItemModalProps) {
    const [formData, setFormData] = React.useState({
        itemCode: '',
        itemName: '',
        quantity: 1,
        unit: 'ชิ้น',
        unitPrice: 0,
        discount: 0,
        notes: '',
    });

    React.useEffect(() => {
        if (editingItem) {
            setFormData({
                itemCode: editingItem.itemCode,
                itemName: editingItem.itemName,
                quantity: editingItem.quantity,
                unit: editingItem.unit,
                unitPrice: editingItem.unitPrice,
                discount: editingItem.discount ?? 0,
                notes: editingItem.notes ?? '',
            });
        } else {
            setFormData({
                itemCode: '',
                itemName: '',
                quantity: 1,
                unit: 'ชิ้น',
                unitPrice: 0,
                discount: 0,
                notes: '',
            });
        }
    }, [editingItem, isOpen]);

    if (!isOpen) return null;

    const amount =
        (formData.quantity * formData.unitPrice - formData.discount) >= 0
            ? formData.quantity * formData.unitPrice - formData.discount
            : 0;

    const handleSubmit = () => {
        if (!formData.itemCode || !formData.itemName || formData.quantity <= 0) {
            alert('กรุณากรอกข้อมูลให้ครบถ้วน');
            return;
        }
        onAdd({
            itemCode: formData.itemCode,
            itemName: formData.itemName,
            quantity: formData.quantity,
            unit: formData.unit,
            unitPrice: formData.unitPrice,
            amount,
            discount: formData.discount,
            notes: formData.notes,
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="px-10 py-6 border-b border-slate-800 flex items-center justify-between bg-[#1a1a1a]">
                    <SectionTitle as="h3" className="text-xl font-bold text-white flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#2a2a2a] rounded-2xl border border-primary-500/40 flex items-center justify-center text-primary-500">
                            <TbFileText size={24} aria-hidden />
                        </div>
                        {editingItem ? 'แก้ไขรายการสินค้า' : 'เพิ่มรายการสินค้าใหม่'}
                    </SectionTitle>
                    <button type="button" onClick={onClose} aria-label="ปิด" className="p-2.5 text-slate-400 hover:text-white transition-colors">
                        <TbX size={24} aria-hidden />
                    </button>
                </div>

                <div className="p-10 space-y-8 max-h-[75vh] overflow-y-auto custom-scrollbar text-left">
                    <div className="space-y-6">
                        <div className="space-y-3">
                            <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">รหัสสินค้า / ชื่อสินค้า</label>
                            <input
                                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 transition-all mb-3"
                                placeholder="ระบุรหัสสินค้า..."
                                value={formData.itemCode}
                                onChange={(e) => setFormData({ ...formData, itemCode: e.target.value })}
                            />
                            <input
                                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 transition-all"
                                placeholder="ระบุชื่อสินค้า..."
                                value={formData.itemName}
                                onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">จำนวนสินค้า</label>
                                <input
                                    type="number"
                                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-base font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 transition-all"
                                    value={formData.quantity}
                                    onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">หน่วย</label>
                                <select
                                    className="w-full h-14 px-5 bg-slate-50 border border-slate-200 rounded-2xl text-base font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 transition-all"
                                    value={formData.unit}
                                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                                >
                                    <option value="ชิ้น">ชิ้น</option>
                                    <option value="แพ็ก">แพ็ก</option>
                                    <option value="กล่อง">กล่อง</option>
                                    <option value="ลัง">ลัง</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">ราคาต่อหน่วย (฿)</label>
                                <input
                                    type="number"
                                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-base font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 transition-all"
                                    value={formData.unitPrice}
                                    onChange={(e) => setFormData({ ...formData, unitPrice: Number(e.target.value) })}
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">ส่วนลด (฿)</label>
                                <input
                                    type="number"
                                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-base font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 transition-all"
                                    value={formData.discount}
                                    onChange={(e) => setFormData({ ...formData, discount: Number(e.target.value) })}
                                />
                            </div>
                        </div>

                        <div className="bg-primary-50 border border-primary-200 rounded-2xl p-6">
                            <div className="flex justify-between items-center">
                                <div>
                                    <span className="text-[10px] font-bold text-primary-400 uppercase tracking-widest">ยอดรวมเงิน</span>
                                    <div className="text-3xl font-black text-primary-600">
                                        ฿{amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">สูตรคำนวณ</div>
                                    <div className="text-xs font-bold text-slate-500">({formData.quantity} x {formData.unitPrice}) - {formData.discount}</div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">หมายเหตุ</label>
                            <textarea
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                className="w-full h-24 px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-600 outline-none focus:bg-white focus:border-primary-500 transition-all resize-none"
                                placeholder="ระบุข้อความ..."
                            />
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-100 flex justify-end gap-4">
                        <button type="button" onClick={onClose} className="px-10 py-4 text-sm font-bold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest">ยกเลิก</button>
                        <button type="button" onClick={handleSubmit} className="px-12 py-4 bg-primary-600 text-primary-text rounded-3xl text-sm font-bold hover:bg-primary-700 transition-all shadow-xl shadow-primary-100 active:scale-95 flex items-center gap-2">
                            {editingItem ? <TbPlus size={18} /> : <TbPlus size={18} />}
                            {editingItem ? 'บันทึกการแก้ไข' : 'เพิ่มรายการสินค้า'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
