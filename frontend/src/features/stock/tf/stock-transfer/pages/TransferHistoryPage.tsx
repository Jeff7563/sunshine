import { PageHeader, Pagination, ScrollToTop, InquiryButton, SearchBar } from '@/components';
import { useState, useMemo } from 'react';
import { FaListUl } from 'react-icons/fa6';
import { TbArrowsTransferDown, TbFileCheck, TbBuildingWarehouse, TbClockHour4 } from 'react-icons/tb';
import { useStockTransfer } from '../hooks/useStockTransfer';

import { formatDate } from '@/features/stock/utils/formatDate';
import { usePagination } from '@/features/stock/hooks/usePagination';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const TransferHistoryPage = () => {
  const { items } = useStockTransfer();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredItems = items
    .filter((item) => statusFilter === 'all' || item.status === statusFilter)
    .filter((item) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        item.transfer_no.toLowerCase().includes(searchLower) ||
        item.transfer_date.toLowerCase().includes(searchLower) ||
        (item.from_warehouse_name || '').toLowerCase().includes(searchLower) ||
        (item.to_warehouse_name || '').toLowerCase().includes(searchLower) ||
        item.vehicles.some((v) => v.chassis_no.toLowerCase().includes(searchLower))
      );
    });

  const {
    currentPage, pageSize, paginatedItems, totalItems,
    setCurrentPage, setPageSize,
  } = usePagination(filteredItems);

  // Summary cards
  const summary = useMemo(() => {
    const totalTransfers = items.length;
    const totalVehicles = items.reduce((sum, i) => sum + i.vehicles.length, 0);
    const completed = items.filter((i) => i.status === 'completed').length;
    const cancelled = items.filter((i) => i.status === 'cancelled').length;
    return { totalTransfers, totalVehicles, completed, cancelled };
  }, [items]);

  const statusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <BodyText as="span" className="px-3 py-1 bg-primary-50 text-primary-600 rounded-lg text-xs font-medium border border-primary-200 uppercase tracking-widest">โอนแล้ว</BodyText>;
      case 'cancelled': return <BodyText as="span" className="px-3 py-1 bg-gray-50 text-gray-400 rounded-lg text-xs font-medium border border-gray-200 uppercase tracking-widest">ยกเลิก</BodyText>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        icon={TbArrowsTransferDown}
        title="บันทึกการโอนย้ายรถออกจากสาขา"
        breadcrumbs={[
          { label: 'รับสินค้าเข้าสต็อก' },
          { label: 'การโอนย้ายสต็อก' },
          { label: 'บันทึกการโอนย้ายรถออกจากสาขา', active: true },
        ]}
      />

      {/* Summary Cards (clickable for status filter) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <button onClick={() => setStatusFilter('all')}
          className={`bg-white rounded-[2rem] shadow-sm border-2 p-6 text-left transition-all relative overflow-hidden group ${statusFilter === 'all' ? 'border-primary-500 shadow-lg shadow-primary-200/20' : 'border-gray-100 hover:border-primary-200'}`}>
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-inner ${statusFilter === 'all' ? 'bg-primary-500 text-white' : 'bg-gray-50 text-gray-400 group-hover:bg-gray-900 group-hover:text-primary-500'}`}><TbFileCheck size={24} /></div>
            <div>
              <BodyText as="p" className="text-xs font-medium text-gray-400 uppercase tracking-[0.2em] leading-none mb-2">ทั้งหมด</BodyText>
              <BodyText as="p" className={`text-2xl font-medium tracking-tight leading-none ${statusFilter === 'all' ? 'text-primary-600' : 'text-gray-950'}`}>{summary.totalTransfers}</BodyText>
            </div>
          </div>
        </button>
        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-6 flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-gray-950 group-hover:text-primary-500 transition-all shadow-inner"><TbBuildingWarehouse size={24} /></div>
          <div>
            <BodyText as="p" className="text-xs font-medium text-gray-400 uppercase tracking-[0.2em] mb-2 leading-none">จำนวนรถ</BodyText>
            <BodyText as="p" className="text-2xl font-medium text-gray-950 tracking-tight leading-none">{summary.totalVehicles} <BodyText as="span" className="text-sm font-medium text-gray-300 uppercase tracking-widest ml-1">Units</BodyText></BodyText>
          </div>
        </div>
        <button onClick={() => setStatusFilter('completed')}
          className={`bg-white rounded-[2rem] shadow-sm border-2 p-6 text-left transition-all relative overflow-hidden group ${statusFilter === 'completed' ? 'border-primary-500 shadow-lg shadow-primary-200/20' : 'border-gray-100 hover:border-primary-200'}`}>
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-inner ${statusFilter === 'completed' ? 'bg-primary-500 text-white' : 'bg-gray-50 text-gray-400 group-hover:bg-gray-900 group-hover:text-primary-500'}`}><TbFileCheck size={24} /></div>
            <div>
              <BodyText as="p" className="text-xs font-medium text-gray-400 uppercase tracking-[0.2em] mb-2 leading-none">โอนแล้ว</BodyText>
              <BodyText as="p" className={`text-2xl font-medium tracking-tight leading-none ${statusFilter === 'completed' ? 'text-primary-600' : 'text-gray-950'}`}>{summary.completed}</BodyText>
            </div>
          </div>
        </button>
        <button onClick={() => setStatusFilter('cancelled')}
          className={`bg-white rounded-[2rem] shadow-sm border-2 p-6 text-left transition-all relative overflow-hidden group ${statusFilter === 'cancelled' ? 'border-primary-500 shadow-lg shadow-primary-200/20' : 'border-gray-100 hover:border-primary-200'}`}>
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-inner ${statusFilter === 'cancelled' ? 'bg-primary-500 text-white' : 'bg-gray-50 text-gray-400 group-hover:bg-gray-900 group-hover:text-primary-500'}`}><TbClockHour4 size={24} /></div>
            <div>
              <BodyText as="p" className="text-xs font-medium text-gray-400 uppercase tracking-[0.2em] mb-2 leading-none">ยกเลิก</BodyText>
              <BodyText as="p" className={`text-2xl font-medium tracking-tight leading-none ${statusFilter === 'cancelled' ? 'text-primary-600' : 'text-gray-950'}`}>{summary.cancelled}</BodyText>
            </div>
          </div>
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่โอน, คลัง, เลขตัวถัง..." />
        <InquiryButton
          title="สอบถามรายการโอนย้ายออกจากสาขา"
          columns={[
            { key: 'transfer_code', label: 'เลขที่โอน' },
            { key: 'transfer_date', label: 'วันที่โอน' },
            { key: 'from_branch_name', label: 'โอนจากสาขา' },
            { key: 'to_branch_name', label: 'ไปยังสาขา' },
          ]}
          data={items}
          onSelect={() => {}}
          customTrigger={(onClick) => (
            <button type="button" onClick={onClick} className="px-5 py-2 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all  shadow-sm">
              <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-bold text-xs text-gray-500 shadow-sm">?</div> สอบถาม
            </button>
          )}
        />
      </div>

      {/* Data Table */}
      <section className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden group/maintable">
        <div className="bg-gray-950 px-10 py-6 border-b-2 border-primary-500 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-primary-500 shadow-inner"><FaListUl size={18} /></div>
            <SectionTitle as="h3" className="text-white font-bold text-base tracking-[0.05em] uppercase">รายการประวัติโอนย้าย</SectionTitle>
          </div>
          <div className="px-5 py-2 bg-primary-500/10 rounded-full border border-primary-500/20 backdrop-blur-md">
            <BodyText as="span" className="text-xs text-primary-500 font-medium uppercase tracking-[0.2em]">Archived Data</BodyText>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/80 text-gray-400 text-xs uppercase tracking-[0.2em] font-bold border-b border-gray-100">
              <tr>
                <th className="px-8 py-5"><BodyText as="span" className="font-medium text-xs uppercase">เลขที่โอน</BodyText></th>
                <th className="px-6 py-5"><BodyText as="span" className="font-medium text-xs uppercase">วันที่ประมวลผล</BodyText></th>
                <th className="px-6 py-5"><BodyText as="span" className="font-medium text-xs uppercase">คลังสินค้าต้นทาง</BodyText></th>
                <th className="px-6 py-5"><BodyText as="span" className="font-medium text-xs uppercase">คลังสินค้าปลายทาง</BodyText></th>
                <th className="px-6 py-5 text-center"><BodyText as="span" className="font-medium text-xs uppercase">จำนวนรถ</BodyText></th>
                <th className="px-8 py-5 text-center"><BodyText as="span" className="font-medium text-xs uppercase">สถานะเอกสาร</BodyText></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={6} className="px-10 py-24 text-center text-gray-300 font-bold italic opacity-60">ไม่พบข้อมูลประวัติการโอนย้าย</td></tr>
              ) : (
                paginatedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-primary-50/30 transition-all border-b border-gray-50 last:border-0 group/row">
                    <td className="px-8 py-5 font-bold text-primary-600 tracking-tight"><BodyText as="span" className="font-medium text-primary-600 text-sm tracking-tight">{item.transfer_no}</BodyText></td>
                    <td className="px-6 py-5 font-bold text-gray-500 tabular-nums"><BodyText as="span" className="font-medium text-gray-500 text-sm tabular-nums">{formatDate(item.transfer_date)}</BodyText></td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <BodyText as="span" className="text-sm font-medium text-gray-800">{item.from_warehouse_name}</BodyText>
                        <BodyText as="span" className="text-xs font-medium text-gray-400 uppercase tracking-[0.2em]">{item.from_branch_name}</BodyText>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <BodyText as="span" className="text-sm font-medium text-gray-800">{item.to_warehouse_name}</BodyText>
                        <BodyText as="span" className="text-xs font-medium text-gray-400 uppercase tracking-[0.2em]">{item.to_branch_name}</BodyText>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <BodyText as="span" className="bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-200 shadow-sm">{item.vehicles.length} คัน</BodyText>
                    </td>
                    <td className="px-8 py-5 text-center">{statusBadge(item.status)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-10 py-6 border-t border-gray-100 bg-gray-50/20">
          <Pagination
            currentPage={currentPage}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      </section>
      <ScrollToTop />
    </div>
  );
};

export default TransferHistoryPage;
