import React, { useState } from 'react';
import { TbArrowBackUp, TbDownload } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop } from '@/features/premiums/components';
import FeatureCard from '@/components/data-display/FeatureCard';
import type { WithdrawalReturnRecord } from '@/regionAPI/pr/pageHooks/product_withdrawal-return/constants';

interface WithdrawalReturnListProps {
    records: WithdrawalReturnRecord[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onEdit: (record: WithdrawalReturnRecord) => void;
    onDelete: (id: number, e: React.MouseEvent) => void;
    onExport: () => void;
    onBack?: () => void;
}

const WithdrawalReturnList: React.FC<WithdrawalReturnListProps> = ({
    records,
    search,
    setSearch,
    onNew,
    onEdit,
    onDelete,
    onExport,
    onBack,
}) => {
    const [dateFilter, setDateFilter] = useState<any>({
        mode: 'range',
        from: '',
        to: '',
    });

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbArrowBackUp}
                        title="รับคืนสินค้าจากการเบิกอุปกรณ์+แถม"
                        onBack={onBack}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'รับคืนสินค้าจากการเบิกอุปกรณ์+แถม', active: true },
                        ]}
                    />
                </div>

                <div className="max-w-md">
                    <FeatureCard
                        icon={TbArrowBackUp}
                        title="บันทึกรับคืนใหม่"
                        description="บันทึกรับคืนสินค้าจากการเบิกอุปกรณ์และของแถม"
                        variant="accent"
                        onClick={onNew}
                    />
                </div>

                <DashboardMainTable
                    title="ประวัติการรับคืนจากการเบิก"
                    subtitle="WITHDRAWAL RETURN HISTORY"
                    icon={TbArrowBackUp}
                    isWhiteHeader={true}
                    data={records.filter(
                        r =>
                            (r.returnNo ?? '').toLowerCase().includes(search.toLowerCase()) ||
                            (r.refWithdrawalNo ?? '').toLowerCase().includes(search.toLowerCase()) ||
                            (r.customerName ?? '').toLowerCase().includes(search.toLowerCase()) ||
                            (r.contractNo ?? '').toLowerCase().includes(search.toLowerCase()),
                    )}
                    searchConfig={{
                        value: search,
                        onChange: setSearch,
                        placeholder: 'ค้นหาเลขที่ใบรับคืน, ใบเบิกอ้างอิง, ลูกค้า...',
                    }}
                    onAsk={() => window.alert('สอบถามข้อมูล')}
                    dateFilter={{
                        value: dateFilter,
                        onChange: setDateFilter,
                        label: 'กรองวันที่',
                    }}
                    headerActions={
                        <button
                            type="button"
                            onClick={onExport}
                            className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm"
                        >
                            <TbDownload size={18} /> Export
                        </button>
                    }
                    columns={[
                        {
                            header: 'เลขที่ใบรับคืน',
                            key: 'returnNo',
                            className: 'text-primary-600 font-bold group-hover:underline',
                            width: '150px',
                        },
                        { header: 'วันที่รับคืน', key: 'returnDate', width: '120px' },
                        { header: 'อ้างถึงใบเบิก', key: 'refWithdrawalNo', width: '140px' },
                        { header: 'เลขที่สัญญา', key: 'contractNo', width: '130px' },
                        { header: 'ลูกค้า', key: 'customerName' },
                        { header: 'สาขา', key: 'branchName', width: '120px' },
                        {
                            header: 'รายการ',
                            render: (r: WithdrawalReturnRecord) => `${r.items?.length ?? 0} รายการ`,
                            align: 'center',
                            width: '90px',
                        },
                        {
                            header: 'สถานะ',
                            render: (r: WithdrawalReturnRecord) => (
                                <span className="px-4 py-1 rounded-full text-[10px] font-bold uppercase border bg-primary-50 text-primary-600 border-primary-100">
                                    {r.status || 'บันทึกแล้ว'}
                                </span>
                            ),
                            align: 'center',
                        },
                        {
                            header: 'จัดการ',
                            render: (r: WithdrawalReturnRecord) => (
                                <button
                                    type="button"
                                    onClick={e => onDelete(r.id, e)}
                                    className="text-xs font-bold text-rose-500 hover:text-rose-700"
                                >
                                    ลบ
                                </button>
                            ),
                            align: 'center',
                            width: '70px',
                        },
                    ]}
                    onRowClick={onEdit}
                />
            </div>
            <ScrollToTop />
        </div>
    );
};

export default WithdrawalReturnList;
