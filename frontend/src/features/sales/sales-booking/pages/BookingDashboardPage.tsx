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
import { getSalesDashboardColumns } from '../../sales-dashboard/utils/columns';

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
        columns={getSalesDashboardColumns(handleEdit, handleCancel)}
      />
    </SalesSubDashboardTemplate>
  );
};

export default BookingDashboardPage;
