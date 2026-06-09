import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardMainTable, StatusBadge, SummaryCard } from '@/components/data-display';
import { PageTitle } from '@/components/data-display/Typography';
import type { SalesBookingItem } from '@/features/sales/types';
import { FaTrash, FaPencil, FaCircleCheck } from 'react-icons/fa6';
import { TbReceipt, TbChecklist, TbChevronDown } from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import { formatDate } from '../../../../stock/utils/formatDate';

interface SalesBookingTableProps {
  filteredItems: SalesBookingItem[];
  searchTerm: string;
  setSearchTerm: Dispatch<SetStateAction<string>>;
  currentPage: number;
  pageSize: number;
  paginatedItems: SalesBookingItem[];
  totalItems: number;
  setCurrentPage: Dispatch<SetStateAction<number>>;
  setPageSize: Dispatch<SetStateAction<number>>;
  handleNew: (open: boolean) => void;
  openEdit: (id: number) => void;
  handleDelete: (id: number) => void;
  handleComplete: (id: number) => void;
}

export const SalesBookingTable = ({
  filteredItems,
  searchTerm,
  setSearchTerm,
  currentPage,
  pageSize,
  paginatedItems,
  totalItems,
  setCurrentPage,
  setPageSize,
  handleNew,
  openEdit,
  handleDelete,
  handleComplete
}: SalesBookingTableProps) => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const actionItems = [
    {
      label: 'บันทึกการจองใหม่',
      icon: MdOutlineBookmarkAdd,
      action: () => {
        handleNew(true);
        setMenuOpen(false);
      }
    },
    {
      label: 'อนุมัติจองรถ',
      icon: TbChecklist,
      action: () => {
        navigate('/sales/booking-approval');
        setMenuOpen(false);
      }
    }
  ];

  return (
    <>
      <div className="space-y-6 p-8">

        {/* ── Header & Quick Actions ── */}
        <section className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 text-orange-500 shadow-sm">
                <TbReceipt size={22} />
              </div>
              <div>
                <PageTitle>การจัดการบันทึกการจอง</PageTitle>
              </div>
            </div>
            <div className="relative text-left">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-sm transition hover:border-gray-300 hover:bg-gray-50"
              >
                เมนูด่วน
                <TbChevronDown className="h-4 w-4 text-gray-500" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 z-20 mt-2 w-72 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg">
                  <div className="divide-y divide-gray-100">
                    {actionItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={item.action}
                          className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 shadow-sm">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── Summary Cards ── */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <SummaryCard
            icon={TbReceipt}
            label="Total Bookings"
            value={filteredItems.length}
            unit="รายการ"
            color="blue"
          />
          <SummaryCard
            icon={TbReceipt}
            label="มูลค่ารวม"
            value={filteredItems.reduce((s, i) => s + (i.grand_total ?? 0), 0).toLocaleString()}
            unit="บาท"
            color="gray"
          />
          <SummaryCard
            icon={TbReceipt}
            label="COMPLETED / เสร็จสิ้น"
            value={filteredItems.filter(i => i.status === 'completed').length}
            unit="รายการ"
            color="emerald"
          />
          <SummaryCard
            icon={TbReceipt}
            label="PROCESSING / รอดำเนินการ"
            value={filteredItems.filter(i => i.status === 'pending').length}
            unit="รายการ"
            color="amber"
          />
        </section>

        {/* ── Data Table ── */}
        <DashboardMainTable
          title="รายการใบจอง (Booking Documents)"
          icon={TbReceipt}
          onAsk={() => {
            // TODO: Implement inquiry
            console.log('สอบถาม');
          }}
          dateFilter={{
            value: { mode: 'all' },
            onChange: () => {
              // TODO: Implement date filter
            },
            label: 'กรองวันที่จอง'
          }}
          searchConfig={{
            value: searchTerm,
            onChange: setSearchTerm,
            placeholder: "ค้นหาเลขที่จอง, ชื่อลูกค้า..."
          }}
          data={paginatedItems}
          onRowClick={(item) => openEdit(item.id)}
          columns={[
            {
              header: 'เลขที่จอง',
              key: 'booking_code',
              width: '12%',
              render: (item) => (
                <span className="text-sm font-bold text-orange-600 tracking-tight uppercase whitespace-nowrap">
                  {item.booking_code}
                </span>
              ),
            },
            {
              header: 'วันที่จอง',
              key: 'booking_date',
              width: '10%',
              render: (item) => (
                <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                  {formatDate(item.booking_date)}
                </span>
              ),
            },
            {
              header: 'ชื่อผู้จอง',
              width: '15%',
              render: (item) => (
                <span className="text-sm font-semibold text-gray-950">
                  {item.prefix}{item.first_name} {item.last_name}
                </span>
              ),
            },
            {
              header: 'รถ',
              width: '15%',
              render: (item) => (
                <span className="text-sm font-semibold text-gray-950 truncate max-w-[200px]" title={`${item.brand} ${item.model}`}>
                  {item.brand} {item.model}
                  <span className="text-gray-400 ml-1 text-xs">• {item.color}</span>
                </span>
              ),
            },
            {
              header: 'ยอดรวม',
              align: 'right',
              width: '10%',
              render: (item) => (
                <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                  ฿{item.grand_total.toLocaleString()}
                </span>
              ),
            },
            {
              header: 'พนักงานขาย',
              width: '10%',
              render: (item) => (
                <span className="text-sm font-semibold text-gray-950 font-mono">{item.salesperson_code}</span>
              ),
            },
            {
              header: 'สถานะ',
              align: 'center',
              width: '20%',
              render: (item) => <StatusBadge status={item.status} />,
            },
            {
              header: 'เครื่องมือ',
              align: 'right',
              width: '7%',
              render: (item) => item.status === 'pending' ? (
                <div className="flex justify-end gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); openEdit(item.id); }}
                    className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg transition-all group/btn"
                  >
                    <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleComplete(item.id); }}
                    className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-emerald-600 hover:border-emerald-500 hover:bg-emerald-50 hover:shadow-lg transition-all group/btn"
                  >
                    <FaCircleCheck className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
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
    </>
  );
};