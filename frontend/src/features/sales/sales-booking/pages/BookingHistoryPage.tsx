import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TbReceipt, 
  TbRefresh, 
  TbWallet, 
  TbCurrencyBaht, 
  TbFileCheck 
} from 'react-icons/tb';

// UI Components
import { SectionTitle, BodyText } from '@/components/data-display/Typography';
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
      salesperson: b.salesperson || 'ไม่ระบุ',
      originalData: b
    }));

    // Generate some mock Deposit/Refund data for demo
    const deposits: UnifiedBooking[] = [
      {
        id: 'DP-1',
        docType: 'DEPOSIT',
        docNo: 'DP-2024-001',
        docDate: '2024-11-02',
        customerName: 'สมชาย ใจดี',
        amount: 5000,
        salesperson: 'สมหมาย ขายดี'
      }
    ];

    const refunds: UnifiedBooking[] = [
      {
        id: 'RF-1',
        docType: 'REFUND_REQ',
        docNo: 'RF-2024-001',
        docDate: '2024-11-10',
        customerName: 'วิมล รักดี',
        amount: 2000,
        salesperson: 'สมหมาย ขายดี'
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
      header: 'ประเภท',
      key: 'docType',
      render: (item: UnifiedBooking) => {
        const config = {
          BOOKING: { label: 'ใบจอง', color: 'bg-blue-100 text-blue-800' },
          DEPOSIT: { label: 'ใบเสร็จรับเงิน', color: 'bg-green-100 text-green-800' },
          REFUND_REQ: { label: 'ขอคืนเงิน', color: 'bg-amber-100 text-amber-800' },
          REFUND_APP: { label: 'อนุมัติคืนเงิน', color: 'bg-purple-100 text-purple-800' }
        }[item.docType] || { label: item.docType, color: 'bg-gray-100 text-gray-800' };
        
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
            {config.label}
          </span>
        );
      }
    },
    { header: 'เลขที่เอกสาร', key: 'docNo', className: 'font-semibold text-primary-600' },
    { header: 'วันที่', key: 'docDate' },
    { header: 'ชื่อลูกค้า', key: 'customerName' },
    { 
      header: 'ยอดเงิน/มูลค่า', 
      key: 'amount',
      render: (item: UnifiedBooking) => `${item.amount.toLocaleString()} ฿`,
      className: 'text-right'
    },
    { header: 'ผู้ทำรายการ', key: 'salesperson' }
  ];

  const handleRowClick = (item: UnifiedBooking) => {
    if (item.docType === 'BOOKING') {
      navigate('/sales/booking', { state: { editItem: item.originalData } });
    }
  };

  return (
    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* 1. Header & Summary Cards */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
          <div>
            <SectionTitle as="h1" className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
              <BodyText as="span" className="p-1.5 bg-primary-100 text-primary-600 rounded-lg">
                <TbReceipt size={22} />
              </BodyText>
              ประวัติการจองและเงินมัดจำ
            </SectionTitle>
            <BodyText as="p" className="text-sm font-medium text-slate-500 mt-1">
              ดูและตรวจสอบเอกสารในหมวดการจองทั้งหมด (จองรถ, รับมัดจำ, คืนมัดจำ)
            </BodyText>
          </div>
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
            >
              <TbRefresh className="h-4 w-4" />
              รีเฟรชข้อมูล
            </button>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div onClick={() => setDocTypeFilter('BOOKING')} className="cursor-pointer">
            <MetricCard
              title="ใบจองทั้งหมด"
              value={unifiedData.filter(d => d.docType === 'BOOKING').length}
              icon={<TbReceipt />}
              trend="+10%"
              trendUp={true}
            />
          </div>
          <div onClick={() => setDocTypeFilter('DEPOSIT')} className="cursor-pointer">
            <MetricCard
              title="รับเงินมัดจำแล้ว"
              value={unifiedData.filter(d => d.docType === 'DEPOSIT').length}
              icon={<TbWallet />}
              trend="+5%"
              trendUp={true}
            />
          </div>
          <div onClick={() => setDocTypeFilter('REFUND_REQ')} className="cursor-pointer">
            <MetricCard
              title="คำขอคืนเงิน"
              value={unifiedData.filter(d => d.docType === 'REFUND_REQ').length}
              icon={<TbCurrencyBaht />}
              trend="0%"
              trendUp={true}
            />
          </div>
          <div onClick={() => setDocTypeFilter('REFUND_APP')} className="cursor-pointer">
            <MetricCard
              title="อนุมัติคืนเงินแล้ว"
              value={unifiedData.filter(d => d.docType === 'REFUND_APP').length}
              icon={<TbFileCheck />}
              trend="0%"
              trendUp={true}
            />
          </div>
        </div>
      </div>

      {/* 2. Main Table & Filters */}
      <div className="flex flex-col gap-3">
        <FilterPanel
          filters={{
            searchTerm,
            dateFrom: dateRange.start ? dateRange.start : '',
            dateTo: dateRange.end ? dateRange.end : '',
            branch: 'all',
            documentType: docTypeFilter,
            status: 'all',
            source: 'all',
            openForSale: 'all',
            vehicleCondition: 'all',
            vehicleType: 'all'
          }}
          onChange={(changes) => {
            if (changes.searchTerm !== undefined) setSearchTerm(changes.searchTerm);
            if (changes.documentType !== undefined) setDocTypeFilter(changes.documentType);
            if (changes.dateFrom !== undefined || changes.dateTo !== undefined) {
              setDateRange(prev => ({
                start: changes.dateFrom ? changes.dateFrom : prev.start,
                end: changes.dateTo ? changes.dateTo : prev.end
              }));
            }
          }}
          onReset={() => {
            setSearchTerm('');
            setDocTypeFilter('ALL');
            setDateRange({ start: '', end: '' });
          }}
          hideSource
          hideOpenForSale
          hideVehicleCondition
          hideVehicleType
          hideBranch
          hideStatus
          customDocumentOptions={['ALL', 'BOOKING', 'DEPOSIT', 'REFUND_REQ', 'REFUND_APP']}
        />

        <DashboardMainTable
          title="รายการประวัติการจองและมัดจำ"
          icon={TbReceipt}
          columns={columns as any}
          data={filteredData}
          onRowClick={handleRowClick}
          emptyMessage="ไม่พบประวัติการทำรายการ"
          isWhiteHeader={true}
        />
      </div>
    </div>
  );
};

export default BookingHistoryPage;
