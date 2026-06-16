import { TbDashboard, TbFileText, TbCheck, TbX, TbClock } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { formatDate } from '@/features/stock/utils/formatDate';
import { usePagination } from '@/shared';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { CaseRowActions } from '@/components/dashboard/CaseRowActions';
import { useSalesDashboardStore } from '../../sales-dashboard/store';
import { useSalesDashboard } from '../../sales-dashboard/hooks/useSalesDashboard';
import { SalesSubDashboardTemplate } from '../../components/SalesSubDashboardTemplate';
import type { SalesDashboardCase } from '../../sales-dashboard/types';
import { useMemo } from 'react';
import { getSalesDashboardColumns } from '../../sales-dashboard/utils/columns';

const BookingDashboardPage = () => {
  const navigate = useNavigate();
  const { filters, setFilters, resetFilters } = useSalesDashboardStore();
  const { cases: bookingCases, loading, error, refresh, cancelCase } = useSalesDashboard(
    (c) => c.documentType.includes('จอง') || c.documentType.includes('มัดจำ') || c.source === 'booking' || c.source === 'reservation'
  );
  const pageSize = 10;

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
    <div
      key="1"
      onClick={() => setFilters({ status: 'all' })}
      className={`cursor-pointer transition-all ${
        filters.status === 'all' || !filters.status
          ? 'opacity-100'
          : 'opacity-60 hover:opacity-100'
      }`}
    >
      <MetricCard
        icon={<TbFileText size={20} />}
        title="รายการจองทั้งหมด"
        value={`${summary.total} รายการ`}
        trend="จองและมัดจำทั้งหมด"
        trendUp={true}
      />
    </div>,
    <div
      key="2"
      onClick={() => setFilters({ status: 'active' })}
      className={`cursor-pointer transition-all ${
        filters.status === 'active'
          ? 'opacity-100'
          : 'opacity-60 hover:opacity-100'
      }`}
    >
      <MetricCard
        icon={<TbClock size={20} />}
        title="กำลังใช้งาน"
        value={`${summary.active} รายการ`}
        trend="รายการจองที่ยังไม่ส่งมอบ"
        trendUp={true}
      />
    </div>,
    <div
      key="3"
      onClick={() => setFilters({ status: 'pending' })}
      className={`cursor-pointer transition-all ${
        filters.status === 'pending'
          ? 'opacity-100'
          : 'opacity-60 hover:opacity-100'
      }`}
    >
      <MetricCard
        icon={<TbCheck size={20} />}
        title="เปลี่ยนเป็นขาย"
        value={`${summary.converted} รายการ`}
        trend="ทำสัญญาและส่งมอบแล้ว"
        trendUp={true}
      />
    </div>,
    <div
      key="4"
      onClick={() => setFilters({ status: 'cancelled' })}
      className={`cursor-pointer transition-all ${
        filters.status === 'cancelled'
          ? 'opacity-100'
          : 'opacity-60 hover:opacity-100'
      }`}
    >
      <MetricCard
        icon={<TbX size={20} />}
        title="คืนเงินมัดจำ / ยกเลิก"
        value={`${summary.refunded} รายการ`}
        trend="ยกเลิกการจองและคืนเงิน"
        trendUp={false}
      />
    </div>,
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
