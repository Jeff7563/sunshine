// ไฟล์: formheader.tsx
// คำอธิบาย: ส่วนหัวของฟอร์ม/หน้ารายละเอียด
// - แสดงชื่อสรุปของรายงาน เช่น สาขา เดือน และปุ่มกลับ/บันทึก

import { TbReportMoney, TbArrowLeft } from 'react-icons/tb';
import { FaFloppyDisk } from 'react-icons/fa6';
import { MrrFilter } from './mrr_types.ts';
import { MONTH_NAMES, DEFAULT_MONTH } from './mrr_types.ts';

interface FormHeaderProps {
    filter: MrrFilter;
    onBack: () => void;
    onSave: () => void;
}

export function FormHeader({ filter, onBack, onSave }: FormHeaderProps) {
    return (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
                        <TbReportMoney size={28} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-gray-800">รายงานรายได้ประจำเดือน (MRR)</h2>
                        <p className="mt-0.5 text-sm font-medium text-gray-500">
                            สาขา: <strong>{filter.branch_code || '–'}</strong>
                            &nbsp;|&nbsp; เดือน: <strong>{MONTH_NAMES[Number(filter.month) || DEFAULT_MONTH]}/{filter.year ?? ''}</strong>
                            {filter.contract_no && <>&nbsp;|&nbsp; เลขสัญญา: <strong>{filter.contract_no}</strong></>}
                            {filter.chassis_no && <>&nbsp;|&nbsp; เลขตัวถัง: <strong>{filter.chassis_no}</strong></>}
                        </p>
                    </div>
                </div>
                <div className="flex items-center justify-end gap-3">
                    <button
                        onClick={onBack}
                        className="px-5 py-2.5 border border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-600 flex items-center gap-2 transition-all active:scale-95"
                    >
                        <TbArrowLeft size={16} /> ย้อนกลับ
                    </button>

                    <button
                        onClick={onSave}
                        className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-orange-200/50 flex items-center gap-2"
                    >
                        <FaFloppyDisk size={14} /> บันทึก
                    </button>
                </div>
            </div>
        </section>
    );
}
