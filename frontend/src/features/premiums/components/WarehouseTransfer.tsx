/**
 * คอมโพเนนต์ "โอนย้ายระหว่างคลัง" (Modal)
 * ทำหน้าที่แสดงหน้าต่างบันทึกข้อมูลการโอนย้ายสินค้าของแถมระหว่างคลังสินค้าภายในสาขาเดียวกันหรือต่างสาขา
 */
import { TbArrowsLeftRight } from 'react-icons/tb';
import type { StockTransferFormData, TransferVehicleItem } from '../../stock/stock-transfer/types';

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
    form: StockTransferFormData;
    activeBranches: BranchOption[];
    fromWarehouses: WarehouseOption[];
    toWarehouses: WarehouseOption[];
    availableVehicles: TransferVehicleItem[];
    selectedVehicles: TransferVehicleItem[];
    onFormChange: (updater: (prev: StockTransferFormData) => StockTransferFormData) => void;
    onSelectVehicle: (vehicle: TransferVehicleItem) => void;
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

    const InputField = ({ label, value, onChange, placeholder, type = "text" }: any) => (
        <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{label}</label>
            <input
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-50 outline-none transition-all font-bold text-sm text-gray-700"
            />
        </div>
    );

    const SelectField = ({ label, value, onChange, options, placeholder }: any) => (
        <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{label}</label>
            <select
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-50 outline-none transition-all font-bold text-sm text-gray-700 appearance-none"
            >
                <option value={0}>{placeholder}</option>
                {options.map((opt: any) => (
                    <option key={opt.id} value={opt.id}>{opt.branch_name || opt.warehouse_name}</option>
                ))}
            </select>
        </div>
    );

    return (
        <div className="space-y-10">
            {/* Header Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <InputField 
                    label="เลขที่ใบโอนย้าย" 
                    value={form.transfer_no} 
                    onChange={(v: string) => onFormChange((prev) => ({ ...prev, transfer_no: v }))} 
                />
                <InputField 
                    label="วันที่ทำรายการ" 
                    type="date"
                    value={form.transfer_date} 
                    onChange={(v: string) => onFormChange((prev) => ({ ...prev, transfer_date: v }))} 
                />
                <InputField 
                    label="ผู้อนุมัติรายการ" 
                    value={form.approver_id} 
                    onChange={(v: string) => onFormChange((prev) => ({ ...prev, approver_id: v }))} 
                    placeholder="ระบุรหัสผู้อนุมัติ..."
                />
            </div>

            {/* Warehouse Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 p-8 bg-gray-50/50 rounded-[32px] border border-gray-100 relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white border border-gray-100 rounded-full flex items-center justify-center text-orange-500 shadow-sm z-10 hidden md:flex">
                    <TbArrowsLeftRight size={20} />
                </div>
                
                <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-orange-400" />
                        <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest">ต้นทาง (Origin)</h4>
                    </div>
                    <SelectField 
                        label="สาขาต้นทาง"
                        value={form.from_branch_id}
                        onChange={(v: number) => onFormChange((prev) => ({ ...prev, from_branch_id: v, from_warehouse_id: 0 }))}
                        options={activeBranches}
                        placeholder="เลือกสาขาต้นทาง..."
                    />
                    <SelectField 
                        label="คลังต้นทาง"
                        value={form.from_warehouse_id}
                        onChange={(v: number) => onFormChange((prev) => ({ ...prev, from_warehouse_id: v }))}
                        options={fromWarehouses}
                        placeholder="เลือกคลังต้นทาง..."
                    />
                </div>

                <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-400" />
                        <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest">ปลายทาง (Destination)</h4>
                    </div>
                    <SelectField 
                        label="สาขาปลายทาง"
                        value={form.to_branch_id}
                        onChange={(v: number) => onFormChange((prev) => ({ ...prev, to_branch_id: v, to_warehouse_id: 0 }))}
                        options={activeBranches}
                        placeholder="เลือกสาขาปลายทาง..."
                    />
                    <SelectField 
                        label="คลังปลายทาง"
                        value={form.to_warehouse_id}
                        onChange={(v: number) => onFormChange((prev) => ({ ...prev, to_warehouse_id: v }))}
                        options={toWarehouses}
                        placeholder="เลือกคลังปลายทาง..."
                    />
                </div>
            </div>

            {/* SKU Selection Area */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="rounded-[32px] border border-gray-100 overflow-hidden bg-white shadow-sm flex flex-col">
                    <div className="px-6 py-4 bg-gray-50/80 border-b border-gray-100 flex justify-between items-center">
                        <h5 className="text-sm font-black text-gray-700 uppercase tracking-tight">สินค้าที่พร้อมโอน</h5>
                        <span className="px-2 py-0.5 bg-white text-[10px] font-black text-orange-600 rounded-full border border-orange-100">{availableVehicles.length} รายการ</span>
                    </div>
                    <div className="max-h-[300px] overflow-y-auto divide-y divide-gray-50 scrollbar-hide">
                        {availableVehicles.map((v) => (
                            <button
                                key={v.id}
                                onClick={() => onSelectVehicle(v)}
                                className="w-full px-6 py-4 text-left hover:bg-orange-50 transition-all group"
                            >
                                <p className="font-black text-orange-600 text-sm group-hover:underline">{v.chassis_no}</p>
                                <p className="text-xs font-bold text-gray-400 mt-1">{v.brand} {v.model} <span className="mx-1">•</span> {v.color}</p>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="rounded-[32px] border border-orange-100 overflow-hidden bg-orange-50/20 shadow-sm flex flex-col">
                    <div className="px-6 py-4 bg-orange-100/50 border-b border-orange-100 flex justify-between items-center">
                        <h5 className="text-sm font-black text-orange-700 uppercase tracking-tight">รายการที่เลือกโอน</h5>
                        <span className="px-2 py-0.5 bg-orange-600 text-[10px] font-black text-white rounded-full">{selectedVehicles.length} คัน</span>
                    </div>
                    <div className="max-h-[300px] overflow-y-auto divide-y divide-orange-100/50 scrollbar-hide">
                        {selectedVehicles.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-orange-300">
                                <TbArrowsLeftRight size={40} className="opacity-20" />
                                <p className="text-xs font-bold mt-2 uppercase tracking-widest">ยังไม่ได้เลือกรายการ</p>
                            </div>
                        ) : (
                            selectedVehicles.map((v) => (
                                <button
                                    key={v.id}
                                    onClick={() => onRemoveVehicle(v.id)}
                                    className="w-full px-6 py-4 text-left hover:bg-rose-50 transition-all group"
                                >
                                    <p className="font-black text-gray-800 text-sm">{v.chassis_no}</p>
                                    <p className="text-xs font-bold text-gray-400 mt-1">{v.brand} {v.model} <span className="mx-1">•</span> {v.color}</p>
                                </button>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="flex justify-end gap-4 pt-6 border-t border-gray-50">
                <button 
                    onClick={onClose} 
                    className="px-8 py-4 rounded-2xl bg-gray-100 text-gray-500 font-black text-sm hover:bg-gray-200 transition-all active:scale-95"
                >
                    ยกเลิกรายการ
                </button>
                <button 
                    onClick={onSubmit} 
                    className="px-12 py-4 rounded-2xl bg-orange-600 text-white font-black text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95 flex items-center gap-2"
                >
                    <TbArrowsLeftRight size={20} /> ยืนยันการโอนย้ายสินค้า
                </button>
            </div>
        </div>
    );
};

export default WarehouseTransferModal;
