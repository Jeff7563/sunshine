import React from 'react';
import { TbHistory, TbSearch, TbFilter } from 'react-icons/tb';
import { DashboardMainTable } from '@/components';
import { BodyText } from '@/components/data-display/Typography';
import { ColumnVisibilitySelector } from '@/components/data-display/ColumnVisibilitySelector';

interface TransferHistoryTabProps {
  transferHistory: any[];
  filteredHistory: any[];
  historyFilterType: 'all' | 'warehouse' | 'branch';
  setHistoryFilterType: (value: 'all' | 'warehouse' | 'branch') => void;
  historySearchQuery: string;
  setHistorySearchQuery: (value: string) => void;
  historyDateFrom: string | null;
  setHistoryDateFrom: (value: string | null) => void;
  historyDateTo: string | null;
  setHistoryDateTo: (value: string | null) => void;
  historyShowAdvanced: boolean;
  setHistoryShowAdvanced: (value: boolean) => void;
  visibleCols: string[];
}

const TransferHistoryTab: React.FC<TransferHistoryTabProps> = ({
  transferHistory,
  filteredHistory,
  historyFilterType,
  setHistoryFilterType,
  historySearchQuery,
  setHistorySearchQuery,
  historyDateFrom,
  setHistoryDateFrom,
  historyDateTo,
  setHistoryDateTo,
  historyShowAdvanced,
  setHistoryShowAdvanced,
  visibleCols
}) => {
  let activeCount = 0;
  if (historyFilterType !== 'all') activeCount++;
  if (historyDateFrom) activeCount++;
  if (historyDateTo) activeCount++;

  const handleResetFilters = () => {
    setHistorySearchQuery('');
    setHistoryDateFrom(null);
    setHistoryDateTo(null);
    setHistoryFilterType('all');
  };

  const allColumns = [
    {
      id: 'transfer_date',
      header: 'วันที่โอน',
      accessor: (item: any) => {
        const parts = item.transfer_date ? item.transfer_date.split('-') : [];
        const displayDate = parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : item.transfer_date;
        return <BodyText className="text-sm font-medium text-gray-700">{displayDate}</BodyText>;
      }
    },
    {
      id: 'transfer_no',
      header: 'เลขที่เอกสาร',
      accessor: (item: any) => <BodyText className="text-sm font-semibold text-gray-800">{item.transfer_no}</BodyText>
    },
    {
      id: 'type',
      header: 'ประเภทการโอน',
      accessor: (item: any) => (
        <BodyText as="span" className={`px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase border ${
          item.type === 'branch' 
            ? 'bg-blue-50 text-blue-600 border-blue-100' 
            : 'bg-purple-50 text-purple-600 border-purple-100'
        }`}>
          {item.type === 'branch' ? 'โอนต่างสาขา' : 'โอนย้ายคลัง'}
        </BodyText>
      )
    },
    {
      id: 'from',
      header: 'ต้นทาง',
      accessor: (item: any) => <BodyText className="text-sm font-medium text-gray-600">{item.from}</BodyText>
    },
    {
      id: 'to',
      header: 'ปลายทาง',
      accessor: (item: any) => <BodyText className="text-sm font-semibold text-gray-800">{item.to}</BodyText>
    },
    {
      id: 'user',
      header: 'ผู้ทำรายการ',
      accessor: (item: any) => <BodyText className="text-sm font-normal text-gray-400 italic">{item.user}</BodyText>
    }
  ];

  const visibleColumns = allColumns.filter(col => visibleCols.includes(col.id));

  return (
    <div className="space-y-4 animate-fadeIn">

      {/* Table */}
      <DashboardMainTable
        title="ประวัติการโอนย้าย (Transfer History)"
        icon={TbHistory}
        isWhiteHeader={true}
        columns={visibleColumns}
        data={filteredHistory}
        emptyMessage={
          transferHistory.length === 0 
            ? 'ไม่มีประวัติการโอนย้ายสำหรับรถคันนี้' 
            : 'ไม่พบประวัติการโอนย้ายที่ตรงกับตัวกรอง'
        }
        containerClassName="border border-slate-200 rounded-xl shadow-sm bg-white"
      />
    </div>
  );
};

export default TransferHistoryTab;
