/**
 * ============================================================
 * มุมมองแดชบอร์ด
 * ============================================================
 * Dashboard view showing sales records and quick actions
 */

import { TbReceipt2, TbFileInvoice, TbCheck, TbActivity } from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import { FaPencil, FaCircleCheck, FaTrash } from 'react-icons/fa6';
import { SearchBar, DashboardMainTable, Pagination } from '../../../../stock/components';
import { formatDate } from '../../../../stock/utils/formatDate';
import { StatusBadge, FeatureCard, SummaryCard } from '@/components/data-display';
import { PageTitle, BodyText, SectionTitle } from '@/components/data-display/Typography';

interface SalesAgentDashboardProps {
  filteredItems: any[];
  paginatedItems: any[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  currentPage: number;
  pageSize: number;
  totalItems: number;
  setCurrentPage: (page: number) => void;
  setPageSize: (size: number) => void;
  onNew: () => void;
  onEdit: (id: number) => void;
  onComplete: (id: number) => void;
  onDelete: (id: number) => void;
}

/**
 * แสดงลายการขายในแดชบอร์ด พร้อมการค้นหา ฟิลเตอร์ และการกระทำ
 */
export const SalesAgentDashboard = ({
  filteredItems,
  paginatedItems,
  inquiryRows: _inquiryRows,
  searchTerm,
  setSearchTerm,
  selectedOrderId: _selectedOrderId,
  currentPage,
  pageSize,
  totalItems,
  setCurrentPage,
  setPageSize,
  onNew,
  onEdit,
  onComplete,
  onDelete,
}: SalesAgentDashboardProps) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* ─── ส่วนหัว ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm border border-gray-100">
            <TbReceipt2 className="h-5 w-5 text-gray-700" />
          </div>
          <div>
            <PageTitle className="tracking-tight">
              บันทึกการขายเอเยนต์
            </PageTitle>
            <BodyText className="text-gray-500 mt-0.5">
              ศูนย์กลางการบันทึกใบขายเอเยนต์, เพิ่มรายการอุปกรณ์ และตรวจสอบสถานะการขายปัจจุบัน
            </BodyText>
          </div>
        </div>
      </div>

      {/* ─── การกระทำด่วน ─── */}
      <div className="space-y-4">
        <SectionTitle className="text-gray-900 font-bold text-[15px] uppercase tracking-widest">
          รายการบันทึกด่วน
        </SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <FeatureCard
            icon={MdOutlineBookmarkAdd}
            title="บันทึกการขายส่งเอเยนต์"
            description="สร้างใบขายเอเยนต์ใหม่ ระบุข้อมูลลูกค้า สินค้า และรายละเอียดการชำระเงิน"
            onClick={onNew}
            variant="accent"
          />
        </div>
      </div>

      {/* ─── การ์ดสรุป ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryCard
          icon={TbFileInvoice}
          label="Total Documents"
          value={filteredItems.length}
          unit="รายการ"
          color="blue"
        />
        <SummaryCard
          icon={TbReceipt2}
          label="มูลค่ารวม"
          value={filteredItems.reduce((s: number, i: any) => s + (i.netVehiclePrice ?? 0), 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          unit="บาท"
          color="orange"
        />
        <SummaryCard
          icon={TbCheck}
          label="COMPLETED / เสร็จสิ้น"
          value={filteredItems.filter((i: any) => i.status === 'completed').length}
          unit="รายการ"
          color="emerald"
        />
        <SummaryCard
          icon={TbActivity}
          label="PROCESSING / รอดำเนินการ"
          value={filteredItems.filter((i: any) => i.status === 'pending' || !i.status).length}
          unit="รายการ"
          color="amber"
        />
      </div>

      {/* ─── ตารางข้อมูล ─── */}
      <DashboardMainTable
        title="รายการขายเอเยนต์ (Agent Sales Documents)"
        icon={TbReceipt2}
        headerActions={
          <>
            <div className="w-[1px] h-8 bg-gray-800 mx-1" />
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาเลขที่เอกสาร, ชื่อลูกค้า..."
            />
          </>
        }
        data={paginatedItems}
        onRowClick={(item) => onEdit(item.id)}
        columns={[
          {
            header: 'เลขที่เอกสาร',
            key: 'saleDocumentNo',
            width: '14%',
            render: (item) => (
              <span className="text-sm font-bold text-orange-600 tracking-tight uppercase whitespace-nowrap font-mono">
                {item.saleDocumentNo}
              </span>
            ),
          },
          {
            header: 'วันทำสัญญา',
            key: 'contractDate',
            width: '10%',
            render: (item) => (
              <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                {formatDate(item.contractDate)}
              </span>
            ),
          },
          {
            header: 'ชื่อลูกค้า',
            width: '18%',
            render: (item) => (
              <span className="text-sm font-semibold text-gray-950">
                {item.customerName}
              </span>
            ),
          },
          {
            header: 'รหัสสินค้า',
            width: '12%',
            render: (item) => (
              <span className="text-sm font-semibold text-gray-950 font-mono">
                {item.productCode}
              </span>
            ),
          },
          {
            header: 'ราคาสุทธิ',
            align: 'right' as const,
            width: '10%',
            render: (item) => (
              <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                ฿{item.netVehiclePrice?.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '0.00'}
              </span>
            ),
          },
          {
            header: 'ยอดคงเหลือ',
            align: 'right' as const,
            width: '10%',
            render: (item) => (
              <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                ฿{item.balance?.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '0.00'}
              </span>
            ),
          },
          {
            header: 'สถานะ',
            align: 'center' as const,
            width: '10%',
            render: (item) => <StatusBadge status={item.status ?? 'pending'} />,
          },
          {
            header: 'เครื่องมือ',
            align: 'right' as const,
            width: '8%',
            render: (item) =>
              item.status === 'pending' || !item.status ? (
                <div className="flex justify-end gap-2">
                  {/* แก้ไข */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(item.id);
                    }}
                    className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg transition-all group/btn"
                  >
                    <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                  </button>

                  {/* สำเร็จ */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onComplete(item.id);
                    }}
                    className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-emerald-600 hover:border-emerald-500 hover:bg-emerald-50 hover:shadow-lg transition-all group/btn"
                  >
                    <FaCircleCheck className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                  </button>

                  {/* ลบ */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 hover:shadow-lg transition-all group/btn"
                  >
                    <FaTrash className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                  </button>
                </div>
              ) : null,
          },
        ]}
        pagination={{
          currentPage,
          totalItems,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: setPageSize,
        }}
      />
    </div>
  );
};
