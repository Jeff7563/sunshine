/**
 * คอมโพเนนต์ "โอนย้ายระหว่างสาขา" (Modal)
 * ทำหน้าที่แสดงหน้าต่างบันทึกข้อมูลการโอนย้ายสินค้าของแถมระหว่างสาขาของบริษัท
 */
import type { TransferVehicle } from '@/features/stock/tf/stock-transfer/types';
import { ModalFrame, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';
import {
    TbBuildingWarehouse,
    TbUser,
    TbCalendar,
    TbFileText,
    TbCheck,
    TbTruck,
    TbX,
    TbSearch,
    TbInfoCircle,
    TbArrowRight
} from 'react-icons/tb';

interface BranchTransferForm {
    transfer_code: string;
    transfer_date: string;
    from_branch_id: number;
    to_branch_id: number;
    approver: string;
    status: 'pending' | 'completed' | 'cancelled';
    note: string;
}

interface BranchOption {
    id: number;
    branch_name: string;
}

interface BranchTransferModalProps {
    open: boolean;
    form: BranchTransferForm;
    activeBranches: BranchOption[];
    availableVehicles: TransferVehicle[];
    selectedVehicles: TransferVehicle[];
    onFormChange: (updater: (prev: BranchTransferForm) => BranchTransferForm) => void;
    onSelectVehicle: (vehicle: TransferVehicle) => void;
    onRemoveVehicle: (id: number) => void;
    onClose: () => void;
    onSubmit: () => void;
}

const BranchTransferModal = ({
    open,
    form,
    activeBranches,
    availableVehicles,
    selectedVehicles,
    onFormChange,
    onSelectVehicle,
    onRemoveVehicle,
    onClose,
    onSubmit,
}: BranchTransferModalProps) => {
    if (!open) return null;

    return (
        <ModalFrame
            title="บันทึกโอนย้ายสินค้าพรีเมียมระหว่างสาขา"
            onClose={onClose}
            maxWidth="7xl"
        >
            <div className="flex flex-col xl:flex-row gap-8 min-h-[600px] bg-slate-50/30 p-1 rounded-[2.5rem]">
                {/* --- LEFT COLUMN: MAIN FORM --- */}
                <div className="flex-1 space-y-8">
                    <section className="bg-white rounded-[2.5rem] border border-slate-100 p-10 shadow-sm relative overflow-hidden">
                        <div className="flex items-center gap-5 mb-10">
                            <div className="w-16 h-16 bg-primary-50 rounded-[1.5rem] flex items-center justify-center text-primary-600 shadow-sm border border-primary-100">
                                <TbTruck size={32} />
                            </div>
                            <div>
                                <SectionTitle className="text-2xl font-semibold text-slate-800 tracking-tight">ข้อมูลการโอนย้าย</SectionTitle>
                                <BodyText className="text-sm font-medium text-slate-400 uppercase tracking-widest mt-0.5">Transfer Details & Logistics</BodyText>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                            {/* Transfer Date */}
                            <div className="flex flex-col gap-2.5">
                                <label className="text-sm font-medium text-slate-700 ml-1">วันที่โอนย้าย</label>
                                <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-primary-500/10 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                                    <input
                                        type="date"
                                        value={form.transfer_date}
                                        onChange={(e) => onFormChange((prev) => ({ ...prev, transfer_date: e.target.value }))}
                                        className="flex-1 px-6 py-3.5 text-sm font-normal border-none outline-none bg-transparent text-slate-800"
                                    />
                                    <div className="w-14 flex items-center justify-center bg-slate-50 text-slate-400 border-l border-slate-100">
                                        <TbCalendar size={22} />
                                    </div>
                                </div>
                            </div>

                            {/* Approver */}
                            <div className="flex flex-col gap-2.5">
                                <label className="text-sm font-medium text-slate-700 ml-1">ผู้อนุมัติรายการ</label>
                                <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-primary-500/10 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                                    <input
                                        type="text"
                                        value={form.approver}
                                        onChange={(e) => onFormChange((prev) => ({ ...prev, approver: e.target.value }))}
                                        placeholder="ระบุชื่อผู้มีอำนาจอนุมัติ..."
                                        className="flex-1 px-6 py-3.5 text-sm font-normal border-none outline-none bg-transparent text-slate-800 placeholder:text-slate-300"
                                    />
                                    <div className="w-14 flex items-center justify-center bg-slate-50 text-slate-400 border-l border-slate-100">
                                        <TbUser size={22} />
                                    </div>
                                </div>
                            </div>

                            {/* From Branch */}
                            <div className="flex flex-col gap-2.5">
                                <label className="text-sm font-medium text-slate-700 ml-1 text-primary-600 flex items-center gap-2">
                                    <TbBuildingWarehouse size={16} /> สาขาต้นทาง
                                </label>
                                <select
                                    value={form.from_branch_id}
                                    onChange={(e) => onFormChange((prev) => ({ ...prev, from_branch_id: Number(e.target.value) }))}
                                    className="w-full px-6 py-3.5 text-sm font-normal border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 bg-white text-slate-800 shadow-sm transition-all"
                                >
                                    <option value={0}>เลือกสาขาต้นทาง...</option>
                                    {activeBranches.map((b) => (
                                        <option key={b.id} value={b.id}>{b.branch_name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* To Branch */}
                            <div className="flex flex-col gap-2.5">
                                <label className="text-sm font-medium text-slate-700 ml-1 text-primary-600 flex items-center gap-2">
                                    <TbBuildingWarehouse size={16} /> สาขาปลายทาง
                                </label>
                                <select
                                    value={form.to_branch_id}
                                    onChange={(e) => onFormChange((prev) => ({ ...prev, to_branch_id: Number(e.target.value) }))}
                                    className="w-full px-6 py-3.5 text-sm font-normal border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 bg-white text-slate-800 shadow-sm transition-all"
                                >
                                    <option value={0}>เลือกสาขาปลายทาง...</option>
                                    {activeBranches.map((b) => (
                                        <option key={b.id} value={b.id}>{b.branch_name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Vehicle Selection Lists */}
                        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="bg-slate-50 rounded-3xl border border-slate-200/60 overflow-hidden flex flex-col h-[320px]">
                                <div className="px-6 py-4 bg-white border-b border-slate-200/60 flex items-center justify-between">
                                    <SectionTitle as="h4" className="text-sm font-semibold text-slate-700 uppercase tracking-wider">สินค้าที่พร้อมโอน</SectionTitle>
                                    <span className="px-2.5 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-bold">{availableVehicles.length} รายการ</span>
                                </div>
                                <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                                    {availableVehicles.map((v) => (
                                        <button
                                            key={v.id}
                                            onClick={() => onSelectVehicle(v)}
                                            className="w-full p-4 bg-white border border-slate-100 rounded-2xl text-left hover:border-primary-200 hover:shadow-md transition-all group flex items-center justify-between"
                                        >
                                            <div>
                                                <BodyText className="font-medium text-sm text-slate-800 group-hover:text-primary-600 transition-colors">{v.chassis_no}</BodyText>
                                                <BodyText className="text-[11px] font-medium text-slate-400 mt-0.5">{v.brand} {v.model} • {v.color}</BodyText>
                                            </div>
                                            <TbArrowRight className="text-slate-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" size={18} />
                                        </button>
                                    ))}
                                    {availableVehicles.length === 0 && (
                                        <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-2 opacity-60">
                                            <TbSearch size={32} />
                                            <BodyText className="text-xs font-medium">ไม่มีข้อมูลสินค้า</BodyText>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="bg-primary-50/30 rounded-3xl border border-primary-100/60 overflow-hidden flex flex-col h-[320px]">
                                <div className="px-6 py-4 bg-white border-b border-primary-100/60 flex items-center justify-between">
                                    <SectionTitle as="h4" className="text-sm font-semibold text-primary-700 uppercase tracking-wider">รายการที่เลือก</SectionTitle>
                                    <span className="px-2.5 py-1 bg-primary-100 text-primary-600 rounded-lg text-[10px] font-bold">{selectedVehicles.length} รายการ</span>
                                </div>
                                <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                                    {selectedVehicles.map((v) => (
                                        <button
                                            key={v.id}
                                            onClick={() => onRemoveVehicle(v.id)}
                                            className="w-full p-4 bg-white border border-primary-50 rounded-2xl text-left hover:border-rose-200 hover:shadow-md transition-all group flex items-center justify-between"
                                        >
                                            <div>
                                                <BodyText className="font-medium text-sm text-slate-800 group-hover:text-rose-600 transition-colors">{v.chassis_no}</BodyText>
                                                <BodyText className="text-[11px] font-medium text-slate-400 mt-0.5">{v.brand} {v.model} • {v.color}</BodyText>
                                            </div>
                                            <TbX className="text-slate-300 group-hover:text-rose-500 group-hover:rotate-90 transition-all" size={18} />
                                        </button>
                                    ))}
                                    {selectedVehicles.length === 0 && (
                                        <div className="h-full flex flex-col items-center justify-center text-primary-200 gap-2 opacity-60">
                                            <TbInfoCircle size={32} />
                                            <BodyText className="text-xs font-medium">ยังไม่ได้เลือกรายการ</BodyText>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>
                </div>

                {/* --- RIGHT COLUMN: SUMMARY --- */}
                <div className="w-full xl:w-96 space-y-6">
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm flex flex-col items-center text-center relative overflow-hidden group">
                        <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary-500/5 rounded-full blur-3xl transition-all group-hover:bg-primary-500/10" />
                        <div className="w-20 h-20 bg-primary-600 rounded-[2rem] flex items-center justify-center text-white shadow-xl shadow-primary-100 mb-6 group-hover:scale-110 transition-transform">
                            <TbFileText size={40} />
                        </div>
                        <span className="text-[10px] font-medium text-slate-400 uppercase tracking-[0.2em] mb-2">เลขที่เอกสารโอนย้าย</span>
                        <SectionTitle as="h3" className="text-2xl font-semibold text-slate-800 break-all px-4">{form.transfer_code || '--- NEW ---'}</SectionTitle>

                        <div className="mt-8 w-full p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-slate-400">สถานะ</span>
                                <span className={`px-3 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider ${form.status === 'completed' ? 'bg-primary-100 text-primary-600' :
                                    form.status === 'cancelled' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
                                    }`}>
                                    {form.status}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-slate-400">จำนวนโอน</span>
                                <span className="text-lg font-semibold text-slate-800">{selectedVehicles.length} <span className="text-xs text-slate-400">คัน</span></span>
                            </div>
                        </div>
                    </div>

                    {/* Note Field */}
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm flex flex-col gap-4">
                        <label className="text-sm font-medium text-slate-700 ml-1 flex items-center gap-2">
                            <TbFileText size={18} className="text-primary-500" /> หมายเหตุเพิ่มเติม
                        </label>
                        <textarea
                            value={form.note}
                            onChange={(e) => onFormChange((prev) => ({ ...prev, note: e.target.value }))}
                            placeholder="ระบุเหตุผลการโอนย้าย หรือรายละเอียดอื่นๆ..."
                            className="w-full h-32 px-6 py-4 text-sm font-normal border border-slate-200 rounded-[1.5rem] outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 bg-slate-50/50 text-slate-800 shadow-inner placeholder:text-slate-300 resize-none transition-all"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-3">
                        <button
                            onClick={onSubmit}
                            className="w-full py-5 bg-primary-600 text-white rounded-[2rem] font-semibold text-lg hover:bg-primary-700 transition-all shadow-xl shadow-primary-100 active:scale-95 flex items-center justify-center gap-3"
                        >
                            <TbCheck size={24} /> บันทึกการโอนย้าย
                        </button>
                        <button
                            onClick={onClose}
                            className="w-full py-4 bg-white text-slate-400 border border-slate-100 rounded-[2rem] font-bold text-sm hover:text-slate-600 hover:bg-slate-50 transition-all active:scale-95"
                        >
                            ยกเลิกและปิดหน้าต่าง
                        </button>
                    </div>
                </div>
            </div>
        </ModalFrame>
    );
};

export default BranchTransferModal;