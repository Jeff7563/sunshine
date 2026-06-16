import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TbReceipt, 
  TbRefresh, 
  TbWallet, 
  TbCurrencyBaht, 
  TbFileCheck 
} from 'react-icons/tb';

// UI Components
import { PageTitle, BodyText } from '@/components/data-display/Typography';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';

// Hooks / Types / Mocks
import { MOCK_SALES_BOOKINGS } from '@/features/sales/mocks';

interface UnifiedBooking {
  id: string | number;
  docType: 'BOOKING' | 'DEPOSIT' | 'REFUND_REQ' | 'REFUND_APP';
  docNo: string;
  docDate: string;
  customerName: string;
  amount: number;
  salesperson: string;
  originalData?: any;
}

const BookingHistoryPage = () => {
  const navigate = useNavigate();

  // 1. State
  const [searchTerm, setSearchTerm] = useState('');
  const [docTypeFilter, setDocTypeFilter] = useState('ALL');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: '',
    end: ''
  });

  // 2. Data Preparation
  const unifiedData: UnifiedBooking[] = useMemo(() => {
    // Map Bookings
    const bookings: UnifiedBooking[] = MOCK_SALES_BOOKINGS.map(b => ({
      id: `BK-${b.id}`,
      docType: 'BOOKING',
      docNo: b.booking_code,
      docDate: b.booking_date,
      customerName: `${b.first_name} ${b.last_name}`,
      amount: b.grand_total,
      salesperson: b.salesperson || 'เนเธกเนเธฃเธฐเธเธธ',
      originalData: b
    }));

    // Generate some mock Deposit/Refund data for demo
    const deposits: UnifiedBooking[] = [
      {
        id: 'DP-1',
        docType: 'DEPOSIT',
        docNo: 'DP-2024-001',
        docDate: '2024-11-02',
        customerName: 'เธชเธกเธเธฒเธข เนเธเธ”เธต',
        amount: 5000,
        salesperson: 'เธชเธกเธซเธกเธฒเธข เธเธฒเธขเธ”เธต'
      }
    ];

    const refunds: UnifiedBooking[] = [
      {
        id: 'RF-1',
        docType: 'REFUND_REQ',
        docNo: 'RF-2024-001',
        docDate: '2024-11-10',
        customerName: 'เธงเธดเธกเธฅ เธฃเธฑเธเธ”เธต',
        amount: 2000,
        salesperson: 'เธชเธกเธซเธกเธฒเธข เธเธฒเธขเธ”เธต'
      }
    ];

    return [...bookings, ...deposits, ...refunds];
  }, []);

  const filteredData = useMemo(() => {
    return unifiedData.filter(item => {
      const matchSearch = 
        item.docNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.customerName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchType = docTypeFilter === 'ALL' || item.docType === docTypeFilter;
      
      return matchSearch && matchType;
    });
  }, [unifiedData, searchTerm, docTypeFilter]);

  // 3. Columns Setup
  const columns = [
    {
      header: 'เธเธฃเธฐเน€เธ เธ—',
      accessorKey: 'docType',
      cell: (item: UnifiedBooking) => {
        const config = {
          BOOKING: { label: 'เนเธเธเธญเธ', color: 'bg-blue-100 text-blue-800' },
          DEPOSIT: { label: 'เนเธเน€เธชเธฃเนเธเธฃเธฑเธเน€เธเธดเธ', color: 'bg-green-100 text-green-800' },
          REFUND_REQ: { label: 'เธเธญเธเธทเธเน€เธเธดเธ', color: 'bg-amber-100 text-amber-800' },
          REFUND_APP: { label: 'เธญเธเธธเธกเธฑเธ•เธดเธเธทเธเน€เธเธดเธ', color: 'bg-purple-100 text-purple-800' }
        }[item.docType] || { label: item.docType, color: 'bg-gray-100 text-gray-800' };
        
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
            {config.label}
          </span>
        );
      }
    },
    { header: 'เน€เธฅเธเธ—เธตเนเน€เธญเธเธชเธฒเธฃ', accessorKey: 'docNo', className: 'font-semibold text-primary-600' },
    { header: 'เธงเธฑเธเธ—เธตเน', accessorKey: 'docDate' },
    { header: 'เธเธทเนเธญเธฅเธนเธเธเนเธฒ', accessorKey: 'customerName' },
    { 
      header: 'เธขเธญเธ”เน€เธเธดเธ/เธกเธนเธฅเธเนเธฒ', 
      accessorKey: 'amount',
      cell: (item: UnifiedBooking) => `${item.amount.toLocaleString()} เธฟ`,
      className: 'text-right'
    },
    { header: 'เธเธนเนเธ—เธณเธฃเธฒเธขเธเธฒเธฃ', accessorKey: 'salesperson' }
  ];

  const handleRowClick = (item: UnifiedBooking) => {
    if (item.docType === 'BOOKING') {
      navigate('/sales/booking', { state: { editItem: item.originalData } });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex items-center justify-between bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary-50 rounded-xl">
              <TbReceipt className="w-7 h-7 text-primary-600" />
            </div>
            <PageTitle>เธเธฃเธฐเธงเธฑเธ•เธดเธเธฒเธฃเธเธญเธเนเธฅเธฐเน€เธเธดเธเธกเธฑเธ”เธเธณ</PageTitle>
          </div>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">
            เธ”เธนเนเธฅเธฐเธ•เธฃเธงเธเธชเธญเธเน€เธญเธเธชเธฒเธฃเนเธเธซเธกเธงเธ”เธเธฒเธฃเธเธญเธเธ—เธฑเนเธเธซเธกเธ” (เธเธญเธเธฃเธ–, เธฃเธฑเธเธกเธฑเธ”เธเธณ, เธเธทเธเธกเธฑเธ”เธเธณ)
          </BodyText>
        </div>
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
          >
            <TbRefresh className="h-4 w-4" />
            เธฃเธตเน€เธเธฃเธเธเนเธญเธกเธนเธฅ
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard
          title="เนเธเธเธญเธเธ—เธฑเนเธเธซเธกเธ”"
          value={unifiedData.filter(d => d.docType === 'BOOKING').length}
          icon={<TbReceipt />}
          trend={{ value: 10, isPositive: true }}
          color="blue"
          onClick={() => setDocTypeFilter('BOOKING')}
        />
        <MetricCard
          title="เธฃเธฑเธเน€เธเธดเธเธกเธฑเธ”เธเธณเนเธฅเนเธง"
          value={unifiedData.filter(d => d.docType === 'DEPOSIT').length}
          icon={<TbWallet />}
          trend={{ value: 5, isPositive: true }}
          color="green"
          onClick={() => setDocTypeFilter('DEPOSIT')}
        />
        <MetricCard
          title="เธเธณเธเธญเธเธทเธเน€เธเธดเธ"
          value={unifiedData.filter(d => d.docType === 'REFUND_REQ').length}
          icon={<TbCurrencyBaht />}
          trend={{ value: 0, isPositive: true }}
          color="amber"
          onClick={() => setDocTypeFilter('REFUND_REQ')}
        />
        <MetricCard
          title="เธญเธเธธเธกเธฑเธ•เธดเธเธทเธเน€เธเธดเธเนเธฅเนเธง"
          value={unifiedData.filter(d => d.docType === 'REFUND_APP').length}
          icon={<TbFileCheck />}
          trend={{ value: 0, isPositive: true }}
          color="purple"
          onClick={() => setDocTypeFilter('REFUND_APP')}
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="mb-6">
          <FilterPanel
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filters={[
              {
                id: 'docType',
                label: 'เธเธฃเธฐเน€เธ เธ—เน€เธญเธเธชเธฒเธฃ',
                value: docTypeFilter,
                options: [
                  { value: 'ALL', label: 'เธ—เธฑเนเธเธซเธกเธ”' },
                  { value: 'BOOKING', label: 'เธเธฑเธเธ—เธถเธเธเธฒเธฃเธเธญเธ' },
                  { value: 'DEPOSIT', label: 'เธเธฑเธเธ—เธถเธเธฃเธฑเธเน€เธเธดเธเธกเธฑเธ”เธเธณ' },
                  { value: 'REFUND_REQ', label: 'เธเธฑเธเธ—เธถเธเธเธทเธเน€เธเธดเธเธกเธฑเธ”เธเธณ' },
                  { value: 'REFUND_APP', label: 'เธญเธเธธเธกเธฑเธ•เธดเธเธทเธเน€เธเธดเธเธกเธฑเธ”เธเธณ' }
                ],
                onChange: setDocTypeFilter
              }
            ]}
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
          />
        </div>

        <DashboardMainTable
          columns={columns}
          data={filteredData}
          onRowClick={handleRowClick}
          keyExtractor={(item) => String(item.id)}
          emptyMessage="เนเธกเนเธเธเธเธฃเธฐเธงเธฑเธ•เธดเธเธฒเธฃเธ—เธณเธฃเธฒเธขเธเธฒเธฃ"
        />
      </div>
    </div>
  );
};

export default BookingHistoryPage;
