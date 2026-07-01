import { SectionTitle } from '@/components';
import { TbChevronDown, TbTable } from 'react-icons/tb';
import type { TransferReportRecord } from '@/regionAPI/pr/pageHooks/reports_transfer/constants';

type TransferReportTableProps = {
    data: TransferReportRecord[];
};

const TransferReportTable = ({ data }: TransferReportTableProps) => (
    <section className="overflow-hidden rounded-2xl sm:rounded-[2rem] lg:rounded-[40px] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 animate-in slide-in-from-bottom duration-700">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-gray-50 bg-gray-50/30 p-4 sm:p-6 lg:p-8">
            <SectionTitle as="h3" className="flex items-center gap-4 text-xl font-semibold text-gray-800">
                <div className="rounded-xl bg-white p-2.5 shadow-sm">
                    <TbTable size={24} className="text-primary-600" />
                </div>
                รายละเอียดการโอนย้าย (Transfer Details)
            </SectionTitle>
            <span className="rounded-2xl border border-primary-100 bg-primary-50 px-5 py-2 text-sm font-semibold text-primary-700">
                พบ {data.length} รายการโอนย้าย
            </span>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-gray-50/30 text-gray-400">
                    <tr>
                        <th className="border-b border-gray-100 px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold">วันที่โอน</th>
                        <th className="border-b border-gray-100 px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold">เลขที่ใบโอน</th>
                        <th className="border-b border-gray-100 px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold">ต้นทาง</th>
                        <th className="border-b border-gray-100 px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold">ปลายทาง</th>
                        <th className="border-b border-gray-100 px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold">รหัสสินค้า</th>
                        <th className="border-b border-gray-100 px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold">ชื่อสินค้า</th>
                        <th className="border-b border-gray-100 px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-right text-sm font-semibold">จำนวน</th>
                        <th className="border-b border-gray-100 px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-center text-sm font-semibold">สถานะ</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {data.map((record) => (
                        <tr key={record.id} className="group cursor-pointer transition-all hover:bg-primary-50/20">
                            <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-sm font-semibold text-gray-400 group-hover:text-gray-600">
                                {record.transferDate}
                            </td>
                            <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-sm font-semibold text-primary-600">
                                {record.transferNo}
                            </td>
                            <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-sm font-medium text-gray-600">{record.fromLocation}</td>
                            <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-sm font-medium text-gray-600">{record.toLocation}</td>
                            <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-sm font-semibold text-primary-600">{record.productCode}</td>
                            <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-base font-semibold text-gray-700">{record.productName}</td>
                            <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-right text-xl font-bold text-primary-500">
                                {record.quantity}
                            </td>
                            <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-center">
                                <span className="inline-block rounded-xl border border-gray-200 bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-500">
                                    {record.status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        <div className="border-t border-gray-50 bg-gray-50/20 p-10 text-center">
            <button
                type="button"
                className="group mx-auto flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-2.5 sm:px-6 lg:px-8 lg:py-3 text-sm font-semibold text-gray-400 shadow-sm transition-all hover:border-primary-100 hover:text-primary-600"
            >
                ดูรายการโอนย้ายเพิ่มเติม
                <TbChevronDown className="transition-transform group-hover:translate-y-0.5" />
            </button>
        </div>
    </section>
);

export default TransferReportTable;
