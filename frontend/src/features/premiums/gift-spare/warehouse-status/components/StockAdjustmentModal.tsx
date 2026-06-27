import { SectionTitle } from '@/components';
/**
 * Modal สำหรับปรับปรุงจำนวนสินค้าคงคลัง (Stock Adjustment Modal)
 * ใช้สำหรับแก้ไขตัวเลขสต็อกกรณีลงผิด หรือต้องการปรับยอดตามการตรวจนับจริง
 */
import React, { useState, useEffect } from 'react';
import { TbX, TbCheck, TbAlertCircle, TbUserCheck, TbMessage2 } from 'react-icons/tb';
import { BodyText } from '@/features/premiums/components';

interface StockAdjustmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    item: { code: string; name: string; qty: number } | null;
    onSave: (updatedQty: number) => void;
}

export const StockAdjustmentModal: React.FC<StockAdjustmentModalProps> = ({
    isOpen,
    onClose,
    item,
    onSave
}) => {
    const [adjustType, setAdjustType] = useState<'plus' | 'minus'>('plus');
    const [diffQty, setDiffQty] = useState<number>(0);
    const [approver, setApprover] = useState('');
    const [reason, setReason] = useState('');

    useEffect(() => {
        if (isOpen) {
            setDiffQty(0);
            setApprover('');
            setReason('');
        }
    }, [isOpen]);

    if (!isOpen || !item) return null;

    const currentQty = item.qty;
    const finalQty = adjustType === 'plus' ? currentQty + diffQty : currentQty - diffQty;

    const handleConfirm = () => {
        if (diffQty === 0 && reason === '') return;
        onSave(finalQty);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col border border-gray-100">
                {/* Header */}
                <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-primary-50 text-primary-500 rounded-xl flex items-center justify-center shadow-inner">
                            <TbAlertCircle size={24} />
                        </div>
                        <div>
                            <SectionTitle as="h3" className="text-lg font-bold text-gray-900 tracking-tight">ปรับปรุงยอดสินค้าคงคลัง</SectionTitle>
                            <BodyText className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mt-0.5">Inventory Stock Adjustment</BodyText>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-xl text-gray-400 hover:text-rose-500 transition-all border border-transparent hover:border-rose-100 shadow-sm">
                        <TbX size={20} />
                    </button>
                </div>

                <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">
                    {/* Item Info Summary */}
                    <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 flex items-center justify-between">
                        <div>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">รายการสินค้า</span>
                            <BodyText className="text-sm font-medium text-gray-800">{item.name}</BodyText>
                            <span className="text-[11px] font-bold text-primary-600 uppercase tracking-tighter">{item.code}</span>
                        </div>
                        <div className="text-right">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">ยอดปัจจุบัน</span>
                            <BodyText className="text-xl font-medium text-gray-900 tracking-tighter">{currentQty.toLocaleString()} <span className="text-xs font-bold text-gray-400 ml-1">ชิ้น</span></BodyText>
                        </div>
                    </div>

                    {/* Adjustment Controls */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <BodyText as="label" className="text-sm font-medium text-gray-700 block ml-1">ประเภทการปรับปรุง</BodyText>
                            <div className="flex p-1 bg-gray-50 rounded-xl border border-gray-100 h-[52px]">
                                <button 
                                    onClick={() => setAdjustType('plus')}
                                    className={`flex-1 rounded-lg text-xs font-bold transition-all ${adjustType === 'plus' ? 'bg-white text-primary-600 shadow-sm border border-primary-50' : 'text-gray-400 hover:text-gray-600'}`}
                                >
                                    เพิ่มสต็อก (+)
                                </button>
                                <button 
                                    onClick={() => setAdjustType('minus')}
                                    className={`flex-1 rounded-lg text-xs font-bold transition-all ${adjustType === 'minus' ? 'bg-white text-rose-600 shadow-sm border border-rose-50' : 'text-gray-400 hover:text-gray-600'}`}
                                >
                                    ลดสต็อก (-)
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <BodyText as="label" className="text-sm font-medium text-gray-700 block ml-1">จำนวนที่ต้องการปรับปรุง</BodyText>
                            <div className="relative group">
                                <input 
                                    type="number"
                                    value={diffQty || ''}
                                    onChange={(e) => setDiffQty(Math.max(0, parseInt(e.target.value) || 0))}
                                    className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-xl text-lg font-normal text-gray-900 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all shadow-inner [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                    placeholder="0"
                                />
                                <span className="absolute right-5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-300 uppercase tracking-widest pointer-events-none">QTY</span>
                            </div>
                        </div>
                    </div>

                    {/* Approver & Reason */}
                    <div className="space-y-6">
                        <div className="group">
                            <div className="flex items-center justify-between mb-2 px-1">
                                <BodyText as="label" className="text-sm font-medium text-gray-700">
                                    ผู้อนุมัติรายการ <span className="text-rose-500">*</span>
                                </BodyText>
                                <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">APPROVER</span>
                            </div>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-300 group-focus-within:text-primary-500 transition-colors">
                                    <TbUserCheck size={20} />
                                </div>
                                <input
                                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-normal text-gray-700 outline-none focus:bg-white focus:border-gray-900 transition-all shadow-inner"
                                    placeholder="ระบุชื่อผู้ที่อนุมัติให้ปรับปรุงยอด..."
                                    value={approver}
                                    onChange={(e) => setApprover(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="group">
                            <div className="flex items-center justify-between mb-2 px-1">
                                <BodyText as="label" className="text-sm font-medium text-gray-700">เหตุผลการปรับปรุง</BodyText>
                                <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">REMARKS</span>
                            </div>
                            <div className="relative">
                                <div className="absolute top-4 left-4 pointer-events-none text-gray-300 group-focus-within:text-primary-500 transition-colors">
                                    <TbMessage2 size={20} />
                                </div>
                                <textarea
                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-xl text-sm font-normal text-gray-700 outline-none focus:bg-white focus:border-gray-900 transition-all shadow-inner h-24 resize-none"
                                    placeholder="เช่น ลงจำนวนผิดจากใบรับสินค้า, พบความเสียหายหน้างาน..."
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Result Preview */}
                    <div className="bg-primary-50/40 rounded-2xl p-6 border border-primary-100/40 flex items-center justify-between mt-2">
                        <span className="text-[11px] font-bold text-primary-400 uppercase tracking-widest italic">New Inventory Balance:</span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-black text-primary-600 tracking-tighter leading-none">
                                {finalQty.toLocaleString()}
                            </span>
                            <span className="text-xs font-bold text-primary-400 uppercase tracking-widest">PCS</span>
                        </div>
                    </div>
                </div>

                <div className="px-8 py-6 bg-gray-50/50 border-t border-gray-50 flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-3 text-[11px] font-bold text-gray-400 hover:text-gray-600 transition-all uppercase tracking-widest">ยกเลิก</button>
                    <button 
                        onClick={handleConfirm}
                        disabled={diffQty === 0 && reason === ''}
                        className="px-10 py-3 bg-gray-900 text-white rounded-xl text-[11px] font-bold uppercase tracking-widest hover:bg-primary-600 transition-all shadow-lg shadow-gray-200 active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
                    >
                        <TbCheck size={16} /> ยืนยันปรับปรุงยอด
                    </button>
                </div>
            </div>
        </div>
    );
};
