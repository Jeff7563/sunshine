import { TbDashboard, TbFileText, TbCheck, TbX, TbClock } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { SummaryCard } from '@/components/data-display';
import { formatDate } from '@/features/stock/utils/formatDate';
import { usePagination } from '@/shared';
import { FilterPanel } from '../../sales-dashboard/components/FilterPanel';
import { CaseRowActions } from '../../sales-dashboard/components/CaseRowActions';
import { useSalesDashboardStore } from '../../sales-dashboard/store';
import { useSalesDashboard } from '../../sales-dashboard/hooks/useSalesDashboard';
import { SalesSubDashboardTemplate } from '../../components/SalesSubDashboardTemplate';
import type { SalesDashboardCase } from '../../sales-dashboard/types';
import { useMemo } from 'react';

const BookingDashboardPage = () => {
  const navigate = useNavigate();
  const { filters, setFilters, resetFilters } = useSalesDashboardStore();
  const { cases, loading, error, refresh, cancelCase } = useSalesDashboard();
  const pageSize = 10;

  // Filter only Booking types
  const bookingCases = useMemo(() => {
    return cases.filter(c => 
      c.documentType.includes('จอง') || 
      c.documentType.includes('มัดจำ') ||
      c.source === 'booking' ||
      c.source === 'reservation'
    );
  }, [cases]);

  const { currentPage, pagedItems, totalItems, setCurrentPage } = usePagination({
    items: bookingCases,
    pageSize,
    resetDeps: [bookingCases],
  });

  const handleEdit = (item: SalesDashboardCase) => {
    navigate('/sales/booking');
  };

  const handleCancel = async (item: SalesDashboardCase) => {
    await cancelCase(item.id);
  };

  const summary = {
    total: bookingCases.length,
    active: bookingCases.filter(c => c.status === 'active').length,
    converted: bookingCases.filter(c => c.status === 'pending').length, // e.g. turned into sale
    refunded: bookingCases.filter(c => c.status === 'cancelled').length,
  };

  const summaryCards = [
    <SummaryCard key="1" label="รายการจองทั้งหมด" value={summary.total} unit="รายการ" color="blue" icon={TbFileText} />,
    <SummaryCard key="2" label="กำลังใช้งาน" value={summary.active} unit="รายการ" color="amber" icon={TbClock} />,
    <SummaryCard key="3" label="เปลี่ยนเป็นขาย" value={summary.converted} unit="รายการ" color="emerald" icon={TbCheck} />,
    <SummaryCard key="4" label="คืนเงินมัดจำ / ยกเลิก" value={summary.refunded} unit="รายการ" color="red" icon={TbX} />,
  ];

  const filterPanel = (
    <FilterPanel
      filters={filters}
      onChange={setFilters}
      onReset={resetFilters}
      isOpen={true}
      hideOpenForSale={true}
      hideSource={false}
      customDocumentOptions={['all', 'บันทึกการจอง', 'รับเงินมัดจำ', 'คืนเงินมัดจำ']}
      customStatusOptions={[
        { value: 'all', label: 'ทั้งหมด' },
        { value: 'active', label: 'กำลังใช้งาน' },
        { value: 'pending', label: 'เปิดขายแล้ว' },
        { value: 'cancelled', label: 'ยกเลิก / คืนเงิน' }
      ]}
    />
  );

  return (
    <SalesSubDashboardTemplate
      title="รวมการจองทั้งหมด"
      subtitle="ตรวจสอบและกรองสถานะบันทึกการจองและรับเงินมัดจำ"
      categoryLabel="Booking Dashboard"
      onRefresh={refresh}
      summaryCards={summaryCards}
      filterPanel={filterPanel}
    >
      <DashboardMainTable
        title="รายการการจอง"
        subtitle="ประวัติการจองและมัดจำทั้งหมด"
        loading={loading}
        error={error}
        data={pagedItems}
        pagination={{
          currentPage,
          totalItems,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: () => undefined,
        }}
        columns={[
          {
            header: 'เลขที่เอกสาร',
            key: 'invoiceNo',
            width: '15%',
            render: (item: SalesDashboardCase) => <span className="font-semibold text-gray-900">{item.invoiceNo || `BK-${item.id}`}</span>,
          },
          {
            header: 'ประเภทเอกสาร',
            key: 'documentType',
            width: '15%',
            align: 'center',
            render: (item: SalesDashboardCase) => <span className="text-sm font-medium text-orange-600 bg-orange-50 px-2 py-1 rounded-full">{item.documentType || 'บันทึกการจอง'}</span>,
          },
          {
            header: 'วันที่',
            key: 'date',
            width: '15%',
            align: 'center',
            render: (item: SalesDashboardCase) => <span className="text-sm text-gray-700">{formatDate(item.date)}</span>,
          },
          {
            header: 'สาขา',
            key: 'branch',
            width: '15%',
            render: (item: SalesDashboardCase) => <span className="text-sm text-gray-700">{item.branch}</span>,
          },
          {
            header: 'ชื่อลูกค้า',
            key: 'customerName',
            width: '20%',
            render: (item: SalesDashboardCase) => <span className="text-sm font-medium text-gray-900">{item.customerName}</span>,
          },
          {
            header: 'สถานะ',
            key: 'status',
            width: '10%',
            align: 'center',
            render: (item: SalesDashboardCase) => {
              const statusMap: any = {
                'active': { label: 'กำลังใช้งาน', color: 'bg-amber-100 text-amber-700' },
                'pending': { label: 'เปิดขาย', color: 'bg-emerald-100 text-emerald-700' },
                'cancelled': { label: 'คืนมัดจำ', color: 'bg-red-100 text-red-700' },
              };
              const s = statusMap[item.status] || statusMap['active'];
              return <span className={`text-xs font-bold px-2 py-1 rounded-md ${s.color}`}>{s.label}</span>;
            },
          },
          {
            header: '',
            key: 'actions',
            width: '10%',
            align: 'right',
            render: (item: SalesDashboardCase) => (
              <CaseRowActions
                item={item}
                onEdit={() => handleEdit(item)}
                onCancel={() => handleCancel(item)}
              />
            ),
          },
        ]}
      />
    </SalesSubDashboardTemplate>
  );
};

export default BookingDashboardPage;
