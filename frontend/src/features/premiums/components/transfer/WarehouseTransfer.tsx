/**
 * คอมโพเนนต์ "โอนย้ายระหว่างคลัง" (Modal)
 * ทำหน้าที่แสดงหน้าต่างบันทึกข้อมูลการโอนย้ายสินค้าของแถมระหว่างคลังสินค้าภายในสาขาเดียวกันหรือต่างสาขา
 */
// หน้า: โอนย้ายระหว่างคลัง (Popup)
import type { StockTransferFormData, TransferVehicleItem } from '../../../stock/stock-transfer/types';
import { ModalFrame } from '../../../../components/ui/Modal';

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

    return (
        <ModalFrame title="โอนย้ายระหว่างคลัง" onClose={onClose}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input
                    value={form.transfer_code}
                    onChange={(e) => onFormChange((prev) => ({ ...prev, transfer_code: e.target.value }))}
                    placeholder="เลขที่โอนย้าย"
                    className="px-4 py-2.5 rounded-xl border border-gray-200"
                />
                <input
                    type="date"
                    value={form.transfer_date}
                    onChange={(e) => onFormChange((prev) => ({ ...prev, transfer_date: e.target.value }))}
                    className="px-4 py-2.5 rounded-xl border border-gray-200"
                />
                <input
                    value={form.approver}
                    onChange={(e) => onFormChange((prev) => ({ ...prev, approver: e.target.value }))}
                    placeholder="ผู้อนุมัติ"
                    className="px-4 py-2.5 rounded-xl border border-gray-200"
                />
                <select
                    value={form.from_branch_id}
                    onChange={(e) => onFormChange((prev) => ({ ...prev, from_branch_id: Number(e.target.value), from_warehouse_id: 0 }))}
                    className="px-4 py-2.5 rounded-xl border border-gray-200"
                >
                    <option value={0}>เลือกสาขาต้นทาง</option>
                    {activeBranches.map((b) => (
                        <option key={b.id} value={b.id}>{b.branch_name}</option>
                    ))}
                </select>
                <select
                    value={form.from_warehouse_id}
                    onChange={(e) => onFormChange((prev) => ({ ...prev, from_warehouse_id: Number(e.target.value) }))}
                    className="px-4 py-2.5 rounded-xl border border-gray-200"
                >
                    <option value={0}>เลือกคลังต้นทาง</option>
                    {fromWarehouses.map((w) => (
                        <option key={w.id} value={w.id}>{w.warehouse_name}</option>
                    ))}
                </select>
                <select
                    value={form.to_branch_id}
                    onChange={(e) => onFormChange((prev) => ({ ...prev, to_branch_id: Number(e.target.value), to_warehouse_id: 0 }))}
                    className="px-4 py-2.5 rounded-xl border border-gray-200"
                >
                    <option value={0}>เลือกสาขาปลายทาง</option>
                    {activeBranches.map((b) => (
                        <option key={b.id} value={b.id}>{b.branch_name}</option>
                    ))}
                </select>
                <select
                    value={form.to_warehouse_id}
                    onChange={(e) => onFormChange((prev) => ({ ...prev, to_warehouse_id: Number(e.target.value) }))}
                    className="px-4 py-2.5 rounded-xl border border-gray-200"
                >
                    <option value={0}>เลือกคลังปลายทาง</option>
                    {toWarehouses.map((w) => (
                        <option key={w.id} value={w.id}>{w.warehouse_name}</option>
                    ))}
                </select>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <div className="px-4 py-3 bg-primary-50 text-sm font-bold text-primary-700">สินค้าที่พร้อมโอน</div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-gray-100">
                        {availableVehicles.map((v) => (
                            <button
                                key={v.id}
                                onClick={() => onSelectVehicle(v)}
                                className="w-full px-4 py-2 text-left hover:bg-primary-50"
                            >
                                <p className="font-mono text-xs text-gray-900">{v.chassis_no}</p>
                                <p className="text-xs text-gray-500">{v.brand} {v.model} / {v.color}</p>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <div className="px-4 py-3 bg-orange-50 text-sm font-bold text-orange-700">รายการที่เลือก ({selectedVehicles.length})</div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-gray-100">
                        {selectedVehicles.map((v) => (
                            <button
                                key={v.id}
                                onClick={() => onRemoveVehicle(v.id)}
                                className="w-full px-4 py-2 text-left hover:bg-red-50"
                            >
                                <p className="font-mono text-xs text-gray-900">{v.chassis_no}</p>
                                <p className="text-xs text-gray-500">{v.brand} {v.model} / {v.color}</p>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
                <button onClick={onClose} className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700">ยกเลิก</button>
                <button onClick={onSubmit} className="px-4 py-2 rounded-lg bg-primary-500 text-white">บันทึกโอนย้าย</button>
            </div>
        </ModalFrame>
    );
};

export default WarehouseTransferModal;
