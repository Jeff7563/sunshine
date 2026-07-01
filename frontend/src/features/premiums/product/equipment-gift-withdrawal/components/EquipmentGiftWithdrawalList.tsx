import React, { useState } from 'react';
import { TbClipboardList, TbDownload } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop } from '@/features/premiums/components';
import FeatureCard from '@/components/data-display/FeatureCard';
import type { EquipmentGiftWithdrawalRecord } from '@/regionAPI/pr/pageHooks/product_equipment-gift-withdrawal/constants';

interface EquipmentGiftWithdrawalListProps {
    records: EquipmentGiftWithdrawalRecord[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onEdit: (record: EquipmentGiftWithdrawalRecord) => void;
    onDelete: (id: number, e: React.MouseEvent) => void;
    onExport: () => void;
    onBack?: () => void;
}

const EquipmentGiftWithdrawalList: React.FC<EquipmentGiftWithdrawalListProps> = ({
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
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbClipboardList}
                        title="บันทึกเบิกของแถม+อุปกรณ์"
                        onBack={onBack}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'บันทึกเบิกของแถม+อุปกรณ์', active: true },
                        ]}
                    />
                </div>

                <div className="max-w-md">
                    <FeatureCard
                        icon={TbClipboardList}
                        title="บันทึกเบิกใหม่"
                        description="บันทึกการเบิกอุปกรณ์และของแถมตามสัญญา"
                        variant="accent"
                        onClick={onNew}
                    />
                </div>

                <DashboardMainTable
                    title="ประวัติการเบิกของแถม+อุปกรณ์"
                    subtitle="EQUIPMENT & GIVEAWAY WITHDRAWAL HISTORY"
                    icon={TbClipboardList}
                    isWhiteHeader={true}
                    data={records.filter(
                        r =>
                            (r.docNo ?? '').toLowerCase().includes(search.toLowerCase()) ||
                            (r.chassisNo ?? '').toLowerCase().includes(search.toLowerCase()) ||
                            (r.contractNo ?? '').toLowerCase().includes(search.toLowerCase()),
                    )}
                    searchConfig={{
                        value: search,
                        onChange: setSearch,
                        placeholder: 'ค้นหาเลขที่เอกสาร, เลขตัวถัง, เลขสัญญา...',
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
                            header: 'เลขที่เอกสาร',
                            key: 'docNo',
                            className: 'text-primary-600 font-bold group-hover:underline',
                            width: '150px',
                        },
                        { header: 'วันที่', key: 'docDate', width: '120px' },
                        { header: 'เลขตัวถัง', key: 'chassisNo', width: '140px' },
                        { header: 'เลขที่สัญญา', key: 'contractNo', width: '130px' },
                        { header: 'สาขา', key: 'branchName' },
                        {
                            header: 'รายการ',
                            render: (r: EquipmentGiftWithdrawalRecord) => `${r.items?.length ?? 0} รายการ`,
                            align: 'center',
                            width: '90px',
                        },
                        {
                            header: 'สถานะ',
                            render: (r: EquipmentGiftWithdrawalRecord) => (
                                <span className="px-4 py-1 rounded-full text-[10px] font-bold uppercase border bg-primary-50 text-primary-600 border-primary-100">
                                    {r.status || 'บันทึกแล้ว'}
                                </span>
                            ),
                            align: 'center',
                        },
                        {
                            header: 'จัดการ',
                            render: (r: EquipmentGiftWithdrawalRecord) => (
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

export default EquipmentGiftWithdrawalList;
