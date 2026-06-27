import { SectionTitle } from '@/components';
import { TbFileText } from "react-icons/tb";
import type { CreditHistoryRecord } from "../../types";

interface CreditHistoryTableProps {
    records?: CreditHistoryRecord[];
}

const UI_RECORDS: CreditHistoryRecord[] = [
    {
        requestNo: 'REQ-2025-001',
        contractType: 'เช่าซื้อ',
        requestStatus: 'อนุมัติ',
        contractNo: 'CNT-2025-0001',
        saleDate: '2025-03-01',
        chassisNo: 'XXXXXXXXXXXXXXXXX',
        vehicleCondition: 'ใหม่',
        contractItemStatus: 'ปกติ',
        contractStatus: 'ดำเนินการ',
    },
];

const STATUS_COLORS: Record<string, string> = {
    อนุมัติ: 'bg-green-100 text-green-700',
    ปฏิเสธ: 'bg-red-100 text-red-700',
    รอดำเนินการ: 'bg-yellow-100 text-yellow-700',
    ดำเนินการ: 'bg-blue-100 text-blue-700',
    ปิด: 'bg-gray-100 text-gray-600',
    ปกติ: 'bg-green-100 text-green-700',
};

const StatusBadge = ({ status }: { status: string }) => (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[status] ?? 'bg-gray-100 text-gray-600'}`}>
        {status}
    </span>
);

const CreditHistoryTable = ({ records = UI_RECORDS }: CreditHistoryTableProps) => (
    <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="border-b border-primary-100 bg-white px-6 py-5 flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary-100 bg-primary-50 text-primary-500 shadow-sm">
                <TbFileText size={22} />
            </div>
            <div>
                <SectionTitle className="text-xl font-semibold tracking-tight text-gray-900">ประวัติการขออนุมัติสินเชื่อ</SectionTitle>
                <p className="mt-0.5 text-sm text-gray-400">แสดงตามสัญญาที่เปิดขายแล้ว</p>
            </div>
        </div>

        <div className="bg-white overflow-x-auto">
            {records.length === 0 ? (
                <div className="py-16 text-center text-sm text-gray-400">ไม่พบข้อมูลประวัติการขออนุมัติสินเชื่อ</div>
            ) : (
                <table className="w-full min-w-[900px] text-sm">
                    <thead>
                        <tr className="border-b border-gray-100 bg-gray-50/70 text-left">
                            <th className="px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">เลขที่ใบคำขอ</th>
                            <th className="px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">ประเภทสัญญา</th>
                            <th className="px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">สถานะใบคำขอ</th>
                            <th className="px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">เลขที่สัญญา</th>
                            <th className="px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">วันที่ขาย</th>
                            <th className="px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">เลขตัวถัง</th>
                            <th className="px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">สภาพรถ</th>
                            <th className="px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">สถานะในสัญญา</th>
                            <th className="px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">สถานะสัญญา</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {records.map((rec, idx) => (
                            <tr key={idx} className="hover:bg-primary-50/30 transition-colors">
                                <td className="px-4 py-3 font-mono text-xs text-primary-700 whitespace-nowrap">{rec.requestNo}</td>
                                <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{rec.contractType}</td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                    <StatusBadge status={rec.requestStatus} />
                                </td>
                                <td className="px-4 py-3 font-mono text-xs text-gray-600 whitespace-nowrap">{rec.contractNo}</td>
                                <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{rec.saleDate}</td>
                                <td className="px-4 py-3 font-mono text-xs text-gray-600 whitespace-nowrap">{rec.chassisNo}</td>
                                <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{rec.vehicleCondition}</td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                    <StatusBadge status={rec.contractItemStatus} />
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                    <StatusBadge status={rec.contractStatus} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    </section>
);

export default CreditHistoryTable;
