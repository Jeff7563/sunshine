import React, { useEffect, useMemo, useState } from 'react';
import { TbArrowsTransferDown, TbRefresh } from 'react-icons/tb';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { formatDateCE } from '@/regionAPI/shared/formatDate';
import {
  StockColumnPicker,
  StockFilterPanel,
  StockHistoryTable,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import { useLocalStorageState, useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';
import type { TransferHistoryRecord } from '@/regionAPI/st/st_vehicle_lifecycle/types';

interface TransferHistoryTabProps {
  transferHistory: TransferHistoryRecord[];
  onRefresh?: () => void;
}

const TransferHistoryTab: React.FC<TransferHistoryTabProps> = ({
  transferHistory,
  onRefresh,
}) => {
  const rememberPreferences = useRememberPreference('stock.transfer.inquiry.remember');
  const [searchTerm, setSearchTerm, resetSearchTerm] = useLocalStorageState('stock.transfer.inquiry.searchTerm', '', { enabled: rememberPreferences.enabled });
  const [dateFrom, setDateFrom, resetDateFrom] = useLocalStorageState('stock.transfer.inquiry.dateFrom', '', { enabled: rememberPreferences.enabled });
  const [dateTo, setDateTo, resetDateTo] = useLocalStorageState('stock.transfer.inquiry.dateTo', '', { enabled: rememberPreferences.enabled });
  const [typeFilters, setTypeFilters, resetTypeFilters] = useLocalStorageState<string[]>('stock.transfer.inquiry.typeFilters', [], { enabled: rememberPreferences.enabled });
  const [statusFilters, setStatusFilters, resetStatusFilters] = useLocalStorageState<string[]>('stock.transfer.inquiry.statusFilters', [], { enabled: rememberPreferences.enabled });
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const typeOptions = useMemo(
    () =>
      Array.from(new Set(transferHistory.map((item) => item.type).filter(Boolean))).map((value) => ({
        value,
        label:
          value === 'branch'
            ? 'โอนต่างสาขา'
            : value === 'warehouse'
              ? 'โอนย้ายคลัง'
              : value,
      })),
    [transferHistory],
  );

  const statusOptions = useMemo(
    () =>
      Array.from(new Set(transferHistory.map((item) => item.status).filter(Boolean))).map((value) => ({
        value,
        label:
          value === 'pending'
            ? 'รออนุมัติ'
            : value === 'approved'
              ? 'อนุมัติแล้ว'
              : value === 'received'
                ? 'รับโอนแล้ว'
                : value === 'completed'
                  ? 'ดำเนินการเสร็จสิ้น'
                  : value === 'cancelled'
                    ? 'ปฏิเสธ/ยกเลิก'
                    : value,
      })),
    [transferHistory],
  );

  const filteredRows = useMemo(() => {
    return transferHistory.filter((item) => {
      if (typeFilters.length > 0 && !typeFilters.includes(item.type)) return false;
      if (statusFilters.length > 0 && !statusFilters.includes(item.status)) return false;

      if (searchTerm) {
        const q = searchTerm.toLowerCase().trim();
        const matched =
          item.transfer_no?.toLowerCase().includes(q) ||
          item.from?.toLowerCase().includes(q) ||
          item.to?.toLowerCase().includes(q) ||
          item.user?.toLowerCase().includes(q) ||
          item.status?.toLowerCase().includes(q) ||
          item.transfer_date?.toLowerCase().includes(q) ||
          item.receive_date?.toLowerCase().includes(q);
        if (!matched) return false;
      }

      if (dateFrom && item.transfer_date < dateFrom) return false;
      if (dateTo && item.transfer_date > dateTo) return false;

      return true;
    });
  }, [transferHistory, typeFilters, statusFilters, searchTerm, dateFrom, dateTo]);

  const sortedRows = useMemo(() => {
    if (!sortKey) return filteredRows;

    const sorted = [...filteredRows].sort((left, right) => {
      const getValue = (row: TransferHistoryRecord) => {
        switch (sortKey) {
          case 'transfer_date':
            return row.transfer_date || '';
          case 'receive_date':
            return row.receive_date || '';
          case 'transfer_no':
            return row.transfer_no || '';
          case 'type':
            return row.type || '';
          case 'from':
            return row.from || '';
          case 'to':
            return row.to || '';
          case 'user':
            return row.user || '';
          case 'status':
            return row.status || '';
          default:
            return '';
        }
      };

      const a = getValue(left);
      const b = getValue(right);
      return sortDirection === 'asc' ? a.localeCompare(b) : b.localeCompare(a);
    });

    return sorted;
  }, [filteredRows, sortKey, sortDirection]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, dateFrom, dateTo, typeFilters, statusFilters, sortKey, sortDirection]);

  const paginatedRows = useMemo(
    () => sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [sortedRows, currentPage, pageSize],
  );

  const handleSortChange = (key: string) => {
    if (sortKey === key) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortKey(null);
        setSortDirection('asc');
      }
      return;
    }

    setSortKey(key);
    setSortDirection('asc');
  };

  const handleResetFilters = () => {
    resetSearchTerm();
    resetDateFrom();
    resetDateTo();
    resetTypeFilters();
    resetStatusFilters();
    setSortKey(null);
    setSortDirection('asc');
  };

  const columnDefs = [
    {
      key: 'transfer_date',
      header: 'วันที่โอน',
      render: (item: TransferHistoryRecord) => {
        const displayDate = item.transfer_date ? formatDateCE(item.transfer_date) : '-';
        return <BodyText className="text-sm font-medium text-gray-700">{displayDate}</BodyText>;
      },
    },
    {
      key: 'transfer_no',
      header: 'เลขที่เอกสาร',
      render: (item: TransferHistoryRecord) => <BodyText className="text-sm font-semibold text-primary-600">{item.transfer_no}</BodyText>,
    },
    {
      key: 'type',
      header: 'ประเภทการโอน',
      render: (item: TransferHistoryRecord) => (
        <BodyText as="span" className={`px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase border ${
          item.type === 'branch' 
            ? 'bg-blue-50 text-blue-600 border-blue-100' 
            : item.type === 'warehouse'
              ? 'bg-purple-50 text-purple-600 border-purple-100'
              : 'bg-slate-100 text-slate-600 border-slate-200'
        }`}>
          {item.type === 'branch'
            ? 'โอนต่างสาขา'
            : item.type === 'warehouse'
              ? 'โอนย้ายคลัง'
              : item.type}
        </BodyText>
      ),
    },
    {
      key: 'from',
      header: 'ต้นทาง',
      render: (item: TransferHistoryRecord) => <BodyText className="text-sm font-medium text-gray-600">{item.from}</BodyText>,
    },
    {
      key: 'to',
      header: 'ปลายทาง',
      render: (item: TransferHistoryRecord) => <BodyText className="text-sm font-semibold text-gray-800">{item.to}</BodyText>,
    },
    {
      key: 'receive_date',
      header: 'วันที่รับโอน',
      render: (item: TransferHistoryRecord) => (
        <BodyText className="text-sm font-medium text-gray-700">
          {item.receive_date ? formatDateCE(item.receive_date) : '-'}
        </BodyText>
      ),
    },
    {
      key: 'status',
      header: 'สถานะเอกสาร',
      render: (item: TransferHistoryRecord) => {
        const statusClass =
          item.status === 'pending'
            ? 'bg-amber-50 text-amber-700 border-amber-100'
            : item.status === 'approved' || item.status === 'received' || item.status === 'completed'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
              : 'bg-rose-50 text-rose-700 border-rose-100';

        const statusLabel =
          item.status === 'pending'
            ? 'รออนุมัติ'
            : item.status === 'approved'
              ? 'อนุมัติแล้ว'
              : item.status === 'received'
                ? 'รับโอนแล้ว'
                : item.status === 'completed'
                  ? 'ดำเนินการเสร็จสิ้น'
                  : item.status === 'cancelled'
                    ? 'ปฏิเสธ/ยกเลิก'
                    : item.status;

        return (
          <BodyText as="span" className={`px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase border ${statusClass}`}>
            {statusLabel}
          </BodyText>
        );
      },
    },
    {
      key: 'user',
      header: 'ผู้ทำรายการ',
      render: (item: TransferHistoryRecord) => <BodyText className="text-sm font-normal text-gray-400 italic">{item.user}</BodyText>,
    },
  ];

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: ['transfer_date', 'transfer_no', 'type', 'from', 'to', 'receive_date', 'status', 'user'],
      defaultVisibleKeys: ['transfer_date', 'transfer_no', 'type', 'from', 'to', 'status', 'user'],
      pinnedKeys: [],
      storageKey: 'stock.transfer.inquiry.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

  const checkboxSections = [
    {
      key: 'types',
      label: 'ประเภทการโอน',
      options: typeOptions,
      selected: typeFilters,
      onChange: setTypeFilters,
      alwaysShow: true,
    },
    {
      key: 'statuses',
      label: 'สถานะเอกสาร',
      options: statusOptions,
      selected: statusFilters,
      onChange: setStatusFilters,
      alwaysShow: true,
    },
  ];

  return (
    <div className="space-y-4 animate-fadeIn">
      <header className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0 shrink-0">
          <SectionTitle as="h3" className="text-xl font-bold text-gray-900">
            ประวัติเคลื่อนย้าย
          </SectionTitle>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">
            {sortedRows.length.toLocaleString('th-TH')} รายการ
          </BodyText>
        </div>

        <div className="min-w-0 xl:justify-end">
          <StockFilterPanel
            variant="inline"
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="ค้นหาเลขที่เอกสาร, ต้นทาง, ปลายทาง..."
            dateFrom={dateFrom}
            dateTo={dateTo}
            onDateFromChange={(value) => setDateFrom(value || '')}
            onDateToChange={(value) => setDateTo(value || '')}
            checkboxSections={checkboxSections}
            onReset={handleResetFilters}
            rememberOptions={{
              enabled: rememberPreferences.enabled,
              onChange: rememberPreferences.setEnabled,
              label: 'จำค่าตัวกรอง/คอลัมน์',
            }}
            extraActions={
              <StockColumnPicker
                {...columnPickerProps}
                rememberOptions={{
                  enabled: rememberPreferences.enabled,
                  onChange: rememberPreferences.setEnabled,
                  label: 'จำค่าคอลัมน์ของหน้านี้',
                }}
              />
            }
          />
        </div>
      </header>

      <StockHistoryTable
        title="ประวัติเอกสารโอนย้าย"
        subtitle={`${sortedRows.length} รายการ`}
        icon={TbArrowsTransferDown}
        headerActions={
          onRefresh ? (
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition shrink-0 h-[38px]"
            >
              <TbRefresh className="h-4 w-4" />
              รีเฟรช
            </button>
          ) : undefined
        }
        data={paginatedRows}
        visibleColumns={visibleColumns}
        onColumnOrderChange={handleColumnOrderChange}
        controlledSort={{
          sortKey,
          sortDirection: sortKey ? sortDirection : null,
          onSortChange: handleSortChange,
        }}
        rowClassName={(row) => (row.status === 'cancelled' ? 'bg-rose-50/30' : '')}
        emptyMessage={
          transferHistory.length === 0
            ? 'ไม่มีประวัติการโอนย้ายสำหรับรถคันนี้'
            : 'ไม่พบประวัติการโอนย้ายที่ตรงกับตัวกรอง'
        }
        pagination={{
          currentPage,
          totalItems: sortedRows.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setCurrentPage(1);
          },
        }}
      />
    </div>
  );
};

export default TransferHistoryTab;

