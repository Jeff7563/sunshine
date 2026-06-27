import { SectionTitle } from '@/components';
/**
 * ส่วนแสดงผล: หน้าต่าง Pop-up (Modals) สำหรับการคืนสินค้า
 */
import React from 'react';
import {
    TbSearch, TbX, TbFileText, TbPlus
} from 'react-icons/tb';
import { BodyText } from '@/features/premiums/components';

interface ModalProps {
    show: boolean;
    onClose: () => void;
}

// --- Item Modal (Add/Edit Item) ---
interface ItemModalProps extends ModalProps {
    editingItem: any;
    onSave: (item: any) => void;
}

export const ItemModal: React.FC<ItemModalProps> = ({
    show,
    onClose,
    editingItem,
    onSave,
}) => {
    const [localItem, setLocalItem] = React.useState<any>({
        productCode: '', productName: '', qty: 1, unitPrice: 0, totalPrice: 0
    });

    React.useEffect(() => {
        if (editingItem) {
            setLocalItem(editingItem);
        } else {
            setLocalItem({ productCode: '', productName: '', qty: 1, unitPrice: 0, totalPrice: 0 });
        }
    }, [editingItem, show]);

    if (!show) return null;

    const handleSave = () => {
        if (!localItem.productCode || localItem.qty <= 0) return;
        onSave({ ...localItem, totalPrice: localItem.qty * localItem.unitPrice });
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
                        {editingItem ? 'แก้ไขรายการคืนสินค้า' : 'เพิ่มรายการคืนสินค้าใหม่'}
                    </SectionTitle>
                    <button type="button" onClick={onClose} aria-label="ปิด" className="p-2.5 text-slate-400 hover:text-white transition-colors">
                        <TbX size={24} aria-hidden />
                    </button>
                </div>
                <div className="p-10 space-y-8 max-h-[75vh] overflow-y-auto custom-scrollbar">
                    <div className="space-y-6">
                        <div className="space-y-3">
                            <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">รหัสสินค้า / ชื่อสินค้า</label>
                            <input
                                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 transition-all"
                                placeholder="ระบุรหัสสินค้า..."
                                value={localItem.productCode}
                                onChange={(e) => setLocalItem({ ...localItem, productCode: e.target.value })}
                            />
                            <input
                                className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 transition-all"
                                placeholder="ระบุชื่อสินค้า..."
                                value={localItem.productName}
                                onChange={(e) => setLocalItem({ ...localItem, productName: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">จำนวนที่คืน</label>
                                <input
                                    type="number"
                                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-base font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 transition-all"
                                    value={localItem.qty}
                                    onChange={(e) => setLocalItem({ ...localItem, qty: Number(e.target.value) })}
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest ml-1">ราคาต่อหน่วย (฿)</label>
                                <input
                                    type="number"
                                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-base font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 transition-all"
                                    value={localItem.unitPrice}
                                    onChange={(e) => setLocalItem({ ...localItem, unitPrice: Number(e.target.value) })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-100 flex justify-end gap-4">
                        <button type="button" onClick={onClose} className="px-10 py-4 text-sm font-bold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest">ยกเลิก</button>
                        <button type="button" onClick={handleSave} className="px-12 py-4 bg-primary-600 text-primary-text rounded-3xl text-sm font-bold hover:bg-primary-700 transition-all shadow-xl shadow-primary-100 active:scale-95">บันทึกรายการ</button>
                    </div>
                </div>
            </div>
        </div>
    );
};
