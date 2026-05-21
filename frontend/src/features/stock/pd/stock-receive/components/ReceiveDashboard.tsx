import { useState } from 'react';
import { FaPencil } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbFileDescription, TbCalendarSearch, TbBan, TbReceiptTax, TbSearch } from 'react-icons/tb';
import { SummaryCard, SearchBar, DashboardMainTable, InquiryButton, FeatureCard, StatusBadge, PageTitle, SectionTitle, DateFilterValue } from '@/components';
import { VoidModal } from '@/features/stock/components';
import { formatDate } from '@/features/stock/utils/formatDate';
import { Alert } from '@/utils/sweetalert';
import type { StockReceiveItem } from '../types';

interface ReceiveDashboardProps {
  items: StockReceiveItem[];
  filteredItems: StockReceiveItem[];
  paginatedItems: StockReceiveItem[];
  totalVehicles: number;
  inquiryRows: StockReceiveItem[];
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  dateFilterVal: DateFilterValue;
  setDateFilterVal: (v: DateFilterValue) => void;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  pageSize: number;
  setPageSize: (s: number) => void;
  onNew: () => void;
  onEdit: (item: StockReceiveItem) => void;
  onDelete: (id: number) => void;
  onCancelRequest: (id: number, reason: string) => void;
  onOpenRetro: () => void;
  userName: string;
}

// เนเธเน StatusBadge component เนเธ—เธ local statusBadge function
const statusBadge = (status: string) => (
  <StatusBadge status={status === 'received' ? 'completed' : status === 'pending' ? 'pending' : 'cancelled'} />
);

const ReceiveDashboard = ({
  items, filteredItems, paginatedItems, totalVehicles,
  inquiryRows, searchTerm, setSearchTerm,
  statusFilter, setStatusFilter,
  dateFilterVal, setDateFilterVal,
  currentPage, setCurrentPage, pageSize, setPageSize,
  onNew, onEdit, onDelete, onCancelRequest, onOpenRetro, userName,
}: ReceiveDashboardProps) => {

  const [voidModalOpen, setVoidModalOpen] = useState(false);
  const [itemToVoid, setItemToVoid] = useState<StockReceiveItem | null>(null);

  const handleCancelClick = (e: React.MouseEvent, item: StockReceiveItem) => {
    e.stopPropagation();

    if (item.status === 'cancelled') {
      Alert.confirm('เธฅเธเธฃเธฒเธขเธเธฒเธฃเธ–เธฒเธงเธฃ?', 'เธเธธเธ“เธ•เนเธญเธเธเธฒเธฃเธฅเธเธฃเธฒเธขเธเธฒเธฃเธ—เธตเนเธขเธเน€เธฅเธดเธเนเธฅเนเธงเธญเธญเธเธเธฒเธเธฃเธฐเธเธ?').then(r => { if (r.isConfirmed) onDelete(item.id); });
      return;
    }

    // เธเนเธญเธเธเธฑเธเธเธฒเธฃเธขเธเน€เธฅเธดเธเธ–เนเธฒเธฃเธ–เธ–เธนเธเธเธฒเธขเนเธฅเนเธง
    // เธซเธกเธฒเธขเน€เธซเธ•เธธ: item.status === 'received' เธเธทเธญเธชเธ–เธฒเธเธฐเธเธฒเธขเนเธฅเนเธง
    if (item.status === 'received') {
      Alert.error('เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธขเธเน€เธฅเธดเธเนเธ”เน', 'เน€เธญเธเธชเธฒเธฃเธเธตเนเธ–เธนเธเธ”เธณเน€เธเธดเธเธเธฒเธฃเธเธฒเธขเนเธเนเธฅเนเธง เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธขเธเน€เธฅเธดเธเนเธ”เน');
      return;
    }

    setItemToVoid(item);
    setVoidModalOpen(true);
  };

  return (
    <div className="space-y-6 p-8">
      {/* โ”€โ”€ Feature Menu Section โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€โ”€ */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 text-orange-500 shadow-sm">
            <TbBuildingWarehouse size={22} />
          </div>
          <div>
            <PageTitle>เธเธฒเธฃเธเธฑเธ”เธเธฒเธฃเธชเธ•เนเธญเธเนเธฅเธฐเธเธดเธฅเธฃเธฑเธเธฃเธ–เน€เธเนเธฒเธเธญเธฃเนเธ•</PageTitle>
          </div>
        </div>

        <SectionTitle className="pt-2 px-1">เธฃเธฒเธขเธเธฒเธฃเธเธฑเธเธ—เธถเธเธ”เนเธงเธ</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <FeatureCard
            icon={TbBuildingWarehouse}
            title="เธเธฑเธเธ—เธถเธเธฃเธฑเธเธฃเธ–เน€เธเนเธฒเธชเธ•เนเธญเธ"
            description="เธฅเธเธ—เธฐเน€เธเธตเธขเธเธฃเธฑเธเธฃเธ–เนเธซเธกเนเนเธเธชเธ•เนเธญเธ"
            variant="premium"
            onClick={onNew}
          />
          <FeatureCard
            icon={TbReceiptTax}
            title="เนเธเธเธณเธเธฑเธเธ เธฒเธฉเธตเธขเนเธญเธเธซเธฅเธฑเธ"
            description="เธเธฑเธเธ—เธถเธเธเนเธญเธกเธนเธฅเธ เธฒเธฉเธตเธเธทเนเธญเธขเนเธญเธเธซเธฅเธฑเธเธชเธณเธซเธฃเธฑเธเธฃเธ–เธ—เธตเนเธฃเธฑเธเน€เธเนเธฒเธเธฅเธฑเธเนเธเนเธฅเนเธง"
            variant="premium"
            onClick={onOpenRetro}
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <SummaryCard icon={TbBuildingWarehouse} label="เธฃเธ–เนเธซเธกเนเนเธเธชเธ•เนเธญเธ" value={totalVehicles} unit="เธเธฑเธ" color="orange" isActive={statusFilter === 'all'} onClick={() => setStatusFilter('all')} />
        <SummaryCard icon={TbFileDescription} label="เธเธดเธฅเธฃเธฑเธเธฃเธ–เธ—เธฑเนเธเธซเธกเธ”" value={items.length} unit="เธเธดเธฅ" color="blue" isActive={statusFilter === 'all'} onClick={() => setStatusFilter('all')} />
        <SummaryCard icon={TbCalendarSearch} label="เธขเธทเธเธขเธฑเธเธเธฒเธฃเธฃเธฑเธเนเธฅเนเธง" value={items.filter(i => i.status === 'received').length} unit="เธเธดเธฅ" color="emerald" isActive={statusFilter === 'received'} onClick={() => setStatusFilter('received')} />
        <SummaryCard icon={TbBan} label="เธขเธเน€เธฅเธดเธเธฃเธฒเธขเธเธฒเธฃ" value={items.filter(i => i.status === 'cancelled').length} unit="เธเธดเธฅ" color="red" isActive={statusFilter === 'cancelled'} onClick={() => setStatusFilter('cancelled')} />
      </section>

      <DashboardMainTable
        title="เธฃเธฒเธขเธเธฒเธเธเธฒเธฃเธฃเธฑเธเธชเธดเธเธเนเธฒ"
        subtitle={`Total: ${items.length} Receipts | ${totalVehicles} Vehicles`}
        icon={TbFileDescription}
        dateFilter={{
          value: dateFilterVal,
          onChange: setDateFilterVal,
          label: 'เธเธฃเธญเธเธงเธฑเธเธ—เธตเน'
        }}
        headerActions={
          <>
            <InquiryButton
              title="เธชเธญเธเธ–เธฒเธกเนเธเธฃเธฑเธเธฃเธ–เน€เธเนเธฒเธชเธ•เนเธญเธ"
              columns={[
                { key: 'receive_id', label: 'เน€เธฅเธเธ—เธตเนเนเธเธฃเธฑเธ' },
                { key: 'transfer_no', label: 'เน€เธฅเธเธ—เธตเนเนเธเนเธเธขเนเธฒเธข' },
                { key: 'receive_date_display', label: 'เธงเธฑเธเธ—เธตเนเธฃเธฑเธ' },
                { key: 'creditor_name', label: 'เธฃเธฒเธขเธเธทเนเธญเธเธนเนเธเธณเธซเธเนเธฒเธข' },
                { key: 'delivery_no', label: 'เน€เธฅเธเธ—เธตเนเนเธเธชเนเธ' },
                { key: 'vehicle_count_display', label: 'เธเธณเธเธงเธเธฃเธ–' }
              ]}
              data={inquiryRows}
              onSelect={onEdit}
            />
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="เธเนเธเธซเธฒเน€เธฅเธเธฃเธฑเธ, เน€เธฅเธเน€เธเธฃเธทเนเธญเธ..." />
          </>
        }
        data={paginatedItems}
        onRowClick={(item: StockReceiveItem) => {
          onEdit(item);
        }}
        rowClassName={(item: StockReceiveItem) =>
          item.status === 'cancelled'
            ? 'border-l-4 border-l-red-500 bg-red-50/10 opacity-70 grayscale-[0.2]'
            : ''
        }
        columns={[
          { header: 'เน€เธฅเธเธ—เธตเนเนเธเธฃเธฑเธ', key: 'receive_id', width: '15%', render: (item) => <span className={`text-sm font-semibold tracking-tight whitespace-nowrap ${item.status === 'cancelled' ? 'text-slate-500' : 'text-orange-600'}`}>{item.receive_id}</span> },
          { header: 'เธงเธฑเธเธ—เธตเนเธฃเธฑเธ', key: 'receive_date', width: '15%', render: (item) => <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">{formatDate(item.receive_date)}</span> },
          { header: 'เน€เธฅเธเธ—เธตเนเนเธเธชเนเธ', key: 'delivery_no', width: '15%', render: (item) => <span className="text-sm font-semibold text-gray-950 whitespace-nowrap">{item.delivery_no || '-'}</span> },
          { header: 'เธเธนเนเธเธณเธซเธเนเธฒเธข', width: '25%', render: (item) => <span className="text-sm font-semibold text-gray-950 uppercase truncate max-w-[300px]" title={item.creditor_name}>{item.creditor_name}</span> },
          { header: 'เธเธณเธเธงเธเธฃเธ–', align: 'center', width: '10%', render: (item) => <span className="bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-semibold border border-gray-200 shadow-sm whitespace-nowrap">{(item.vehicles || []).length} เธเธฑเธ</span> },
          { header: 'เธชเธ–เธฒเธเธฐ', align: 'center', width: '10%', render: (item) => statusBadge(item.status) },
          {
            header: 'เน€เธเธฃเธทเนเธญเธเธกเธทเธญ', align: 'center', width: '10%',
            render: (item) => (
              <div className="flex justify-center gap-2 transition-all">
                <button
                  onClick={e => { e.stopPropagation(); onEdit(item); }}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all group/btn ${item.status !== 'pending'
                      ? 'bg-slate-900 border-slate-900 text-white hover:bg-slate-700 hover:border-slate-700 shadow-md'
                      : 'bg-white border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg'
                    }`}
                  title={item.status !== 'pending' ? 'เธ”เธนเธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ” (เธเธฑเธเธ—เธถเธเนเธฅเนเธง)' : 'เนเธเนเนเธเธฃเธฒเธขเธเธฒเธฃ'}
                >
                  {item.status !== 'pending' ? (
                    <TbSearch className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                  ) : (
                    <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                  )}
                </button>

                {item.status !== 'cancelled' && (
                  <button
                    onClick={e => handleCancelClick(e, item)}
                    className="w-10 h-10 rounded-xl flex items-center justify-center border-2 border-gray-100 bg-white text-gray-400 hover:border-orange-400 hover:text-orange-500 hover:bg-orange-50 hover:shadow-lg transition-all group/btn"
                    title="เธขเธเน€เธฅเธดเธเธฃเธฒเธขเธเธฒเธฃ"
                  >
                    <TbBan className="w-[1.125rem] h-[1.125rem] group-hover/btn:scale-110 transition-transform" />
                  </button>
                )}
              </div>
            )
          }
        ]}
        pagination={{ currentPage, totalItems: filteredItems.length, pageSize, onPageChange: setCurrentPage, onPageSizeChange: s => { setPageSize(s); setCurrentPage(1); } }}
      />
      <ActionSpeedDial actions={['print_form']} onAction={action => { if (action === 'print_form') Alert.info('เธเธณเธฅเธฑเธเธเธดเธกเธเนเน€เธญเธเธชเธฒเธฃ...', 'เธฃเธฐเธเธเธเธณเธฅเธฑเธเน€เธ•เธฃเธตเธขเธกเนเธเธฅเนเน€เธเธทเนเธญเธ”เธฒเธงเธเนเนเธซเธฅเธ”'); }} />

      <VoidModal
        open={voidModalOpen}
        onClose={() => setVoidModalOpen(false)}
        onConfirm={(reason) => {
          if (itemToVoid) {
            onCancelRequest(itemToVoid.id, reason);
            setVoidModalOpen(false);
          }
        }}
        docNo={itemToVoid?.receive_id || '-'}
        docType="เนเธเธฃเธฑเธเธฃเธ–เน€เธเนเธฒเธชเธ•เนเธญเธ"
        title="เธขเธเน€เธฅเธดเธเนเธเธฃเธฑเธเธชเธดเธเธเนเธฒ"
        requestedBy={userName}
        voidDate={formatDate(new Date())}
      />
    </div>
  );
};

export default ReceiveDashboard;
