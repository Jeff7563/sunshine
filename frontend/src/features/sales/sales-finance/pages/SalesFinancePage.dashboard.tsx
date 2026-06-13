import { FaPencil, FaCircleCheck, FaTrash } from 'react-icons/fa6';
import { TbReceipt2 } from 'react-icons/tb';
import { DashboardMainTable, SectionTitle } from '@/components';
import { SearchBar } from '../../../stock/components';
import { formatDate } from '../../../stock/utils/formatDate';
import { StatusBadge } from './SalesFinancePage.helpers';
import type { SalesFinanceItem } from '../types';

interface SalesFinanceDashboardProps {
    filteredItems: SalesFinanceItem[];
    paginatedItems: SalesFinanceItem[];
    currentPage: number;
    pageSize: number;
    totalItems: number;
    setCurrentPage: (value: number) => void;
    setPageSize: (value: number) => void;
    searchTerm: string;
    onSearchChange: (value: string) => void;
    onCreate: () => void;
    onEdit: (id: number) => void;
    onDelete: (id: number) => void;
    onComplete: (id: number) => void;
}

export const SalesFinanceDashboard = ({
    filteredItems,
    paginatedItems,
    currentPage,
    pageSize,
    totalItems,
    setCurrentPage,
    setPageSize,
    searchTerm,
    onSearchChange,
    onCreate,
    onEdit,
    onDelete,
    onComplete,
}: SalesFinanceDashboardProps) => {
    return (
        <div className="space-y-6">
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
                            <TbReceipt2 size={28} />
                        </div>
                        <div>
                            <SectionTitle className="text-2xl font-semibold text-gray-800 tracking-tight">การจัดการบันทึกการขายไฟแนนซ์</SectionTitle>
                            <p className="mt-1 text-sm font-medium text-gray-500">
                                ศูนย์กลางการบันทึกใบขายไฟแนนซ์, เพิ่มรายการอุปกรณ์ และตรวจสอบสถานะการขายปัจจุบัน
                            </p>
                        </div>
                    </div>

                    <SectionTitle as="h3" className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-4 px-1">
                        รายการบันทึกด่วน (Quick Actions)
                    </SectionTitle>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                        <button
                            onClick={onCreate}
                            className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group"
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600">
                                    <span className="text-base">+</span>
                                </div>
                                <p className="font-semibold text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">
                                    บันทึกการขายไฟแนนซ์ใหม่
                                </p>
                            </div>
                            <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">
                                สร้างใบขายไฟแนนซ์ใหม่ กรอกข้อมูลลูกค้า รายละเอียดอุปกรณ์ และเงื่อนไขการขายต่างๆ
                            </p>
                        </button>
                    </div>
                </div>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
                    <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest relative z-10">Total Bookings</p>
                    <p className="text-3xl font-medium text-blue-600 mt-2 relative z-10">
                        {filteredItems.length} <span className="text-base font-medium text-blue-300 italic ml-1">รายการ</span>
                    </p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center">
                    <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">มูลค่ารวม</p>
                    <p className="text-3xl font-medium text-gray-800 mt-2">
                        ฿{filteredItems.reduce((s, i) => s + (i.grand_total ?? 0), 0).toLocaleString()}
                    </p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-5 flex flex-col justify-center items-center text-center">
                    <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">COMPLETED / เสร็จสิ้น</p>
                    <p className="text-3xl font-medium text-green-600 mt-2">
                        {filteredItems.filter((i) => i.status === 'completed').length} <span className="text-base font-medium text-green-300 italic ml-1">รายการ</span>
                    </p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-accent-100 p-5 flex flex-col justify-center items-center text-center">
                    <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">PROCESSING / รอดำเนินการ</p>
                    <p className="text-3xl font-medium text-accent-600 mt-2">
                        {filteredItems.filter((i) => i.status === 'pending').length} <span className="text-base font-medium text-accent-300 italic ml-1">รายการ</span>
                    </p>
                </div>
            </section>

            <DashboardMainTable
                title="รายการขายไฟแนนซ์ (Finance Documents)"
                icon={TbReceipt2}
                onAsk={() => {}}
                dateFilter={{
                    value: { mode: 'all' },
                    onChange: () => {},
                    label: 'กรองวันที่ทำสัญญา'
                }}
                searchConfig={{
                    value: searchTerm,
                    onChange: onSearchChange,
                    placeholder: "ค้นหาเลขที่เอกสาร, ชื่อลูกค้า..."
                }}
                data={paginatedItems}
                onRowClick={(item) => onEdit(item.id)}
                columns={[
                    {
                        header: 'เลขที่เอกสาร',
                        key: 'saleDocumentNo',
                        width: '14%',
                        render: (item) => (
                            <span className="text-sm font-bold text-primary-600 tracking-tight uppercase whitespace-nowrap font-mono">
                                {item.saleDocumentNo}
                            </span>
                        ),
                    },
                    {
                        header: 'วันทำสัญญา',
                        key: 'contractDate',
                        width: '10%',
                        render: (item) => (
                            <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                                {formatDate(item.contractDate)}
                            </span>
                        ),
                    },
                    {
                        header: 'ชื่อลูกค้า',
                        width: '18%',
                        render: (item) => (
                            <span className="text-sm font-semibold text-gray-950">
                                {item.customerName}
                            </span>
                        ),
                    },
                    {
                        header: 'รหัสสินค้า',
                        width: '12%',
                        render: (item) => (
                            <span className="text-sm font-semibold text-gray-950 font-mono">
                                {item.productCode}
                            </span>
                        ),
                    },
                    {
                        header: 'ราคาสุทธิ',
                        align: 'right',
                        width: '10%',
                        render: (item) => (
                            <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                                ฿{item.netVehiclePrice?.toLocaleString()}
                            </span>
                        ),
                    },
                    {
                        header: 'ยอดคงเหลือ',
                        align: 'right',
                        width: '10%',
                        render: (item) => (
                            <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                                ฿{item.balance?.toLocaleString()}
                            </span>
                        ),
                    },
                    {
                        header: 'สถานะ',
                        align: 'center',
                        width: '10%',
                        render: (item) => <StatusBadge status={item.status ?? 'pending'} />,
                    },
                    {
                        header: 'เครื่องมือ',
                        align: 'right',
                        width: '8%',
                        render: (item) =>
                            item.status === 'pending' || !item.status ? (
                                <div className="flex justify-end gap-2">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onEdit(item.id); }}
                                        className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg transition-all group/btn"
                                    >
                                        <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onComplete(item.id); }}
                                        className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-primary-600 hover:border-primary-500 hover:bg-primary-50 hover:shadow-lg transition-all group/btn"
                                    >
                                        <FaCircleCheck className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                                        className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 hover:shadow-lg transition-all group/btn"
                                    >
                                        <FaTrash className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                                    </button>
                                </div>
                            ) : null,
                    },
                ]}
                pagination={{
                    currentPage,
                    totalItems,
                    pageSize,
                    onPageChange: setCurrentPage,
                    onPageSizeChange: setPageSize,
                }}
            />
        </div>
    );
};
