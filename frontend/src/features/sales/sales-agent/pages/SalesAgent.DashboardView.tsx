/**
 * ============================================================
 * มุมมองแดชบอร์ด
 * ============================================================
 * Dashboard view showing sales records and quick actions
 */

import { TbReceipt2, TbPrinter } from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import { FaPencil, FaCircleCheck, FaTrash } from 'react-icons/fa6';
import { PageHeader, SearchBar, InquiryButton, DashboardMainTable, Pagination } from '../../../stock/components';
import { formatDate } from '../../../stock/utils/formatDate';
import { StatusBadge } from '@/components/data-display';

interface DashboardViewProps {
  filteredItems: any[];
  paginatedItems: any[];
  inquiryRows: any[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedOrderId: number | null;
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
export const DashboardView = ({
  filteredItems,
  paginatedItems,
  inquiryRows,
  searchTerm,
  setSearchTerm,
  selectedOrderId,
  currentPage,
  pageSize,
  totalItems,
  setCurrentPage,
  setPageSize,
  onNew,
  onEdit,
  onComplete,
  onDelete,
}: DashboardViewProps) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* ─── ส่วนหัวและการกระทำด่วน ─── */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />

        <div className="relative z-10">
          {/* ส่วนหัว */}
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
              <TbReceipt2 size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-gray-800 tracking-tight">
                บันทึกการขายเอเยนต์
              </h2>
              <p className="mt-1 text-sm font-medium text-gray-500">
                ศูนย์กลางการบันทึกใบขายเอเยนต์, เพิ่มรายการอุปกรณ์ และตรวจสอบสถานะการขายปัจจุบัน
              </p>
            </div>
          </div>

          {/* การกระทำด่วน */}
          <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-4 px-1">
            รายการบันทึกด่วน (Quick Actions)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <button
              onClick={onNew}
              className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600">
                  <MdOutlineBookmarkAdd size={18} />
                </div>
                <p className="font-semibold text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">
                  บันทึกการขายส่งเอเยนต์
                </p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">
                สร้างใบขายเอเยนต์ใหม่ ระบุข้อมูลลูกค้า สินค้า และรายละเอียดการชำระเงิน
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* ─── การ์ดสรุป ─── */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* ทั้งหมด */}
        <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest relative z-10">
            Total Documents
          </p>
          <p className="text-3xl font-medium text-blue-600 mt-2 relative z-10">
            {filteredItems.length}{' '}
            <span className="text-base font-medium text-blue-300 italic ml-1">รายการ</span>
          </p>
        </div>

        {/* มูลค่ารวม */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center">
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">
            มูลค่ารวม
          </p>
          <p className="text-3xl font-medium text-gray-800 mt-2">
            ฿{filteredItems
              .reduce((s: number, i: any) => s + (i.netVehiclePrice ?? 0), 0)
              .toLocaleString()}
          </p>
        </div>

        {/* เสร็จสิ้น */}
        <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-5 flex flex-col justify-center items-center text-center">
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">
            COMPLETED / เสร็จสิ้น
          </p>
          <p className="text-3xl font-medium text-green-600 mt-2">
            {filteredItems.filter((i: any) => i.status === 'completed').length}{' '}
            <span className="text-base font-medium text-green-300 italic ml-1">รายการ</span>
          </p>
        </div>

        {/* รอดำเนินการ */}
        <div className="bg-white rounded-2xl shadow-sm border border-accent-100 p-5 flex flex-col justify-center items-center text-center">
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">
            PROCESSING / รอดำเนินการ
          </p>
          <p className="text-3xl font-medium text-accent-600 mt-2">
            {filteredItems.filter((i: any) => i.status === 'pending' || !i.status).length}{' '}
            <span className="text-base font-medium text-accent-300 italic ml-1">รายการ</span>
          </p>
        </div>
      </section>

      {/* ─── ตารางข้อมูล ─── */}
      <DashboardMainTable
        title="รายการขายไฟแนนซ์ (Finance Documents)"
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
                ฿{item.netVehiclePrice?.toLocaleString()}
              </span>
            ),
          },
          {
            header: 'ยอดคงเหลือ',
            align: 'right' as const,
            width: '10%',
            render: (item) => (
              <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                ฿{item.balance?.toLocaleString()}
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

      {/* Pagination */}
      <div className="mt-4">
        <Pagination
          currentPage={currentPage}
          pageSize={pageSize}
          totalItems={totalItems}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </div>
    </div>
  );
};
