import React from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardMainTable, StatusBadge } from '@/components/data-display';
import { PageTitle } from '@/components/data-display/Typography';
import { TbReceiptRefund, TbEdit, TbTrash } from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import { BookingRefund } from '../mocks/booking-refund.mock';

interface BookingRefundTableProps {
  filteredItems: BookingRefund[];
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  handleNew: () => void;
  openEdit: (id: string) => void;
  handleDelete: (id: string) => void;
}

export const BookingRefundTable: React.FC<BookingRefundTableProps> = ({
  filteredItems,
  searchTerm,
  setSearchTerm,
  handleNew,
  openEdit,
  handleDelete,
}) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 p-8">
      {/* ── Header & Quick Actions ── */}
      <section className="flex items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary-50 rounded-lg border border-primary-100 text-primary-500 shadow-sm">
            <TbReceiptRefund size={22} />
          </div>
          <div>
            <PageTitle>รายการคืนเงินมัดจำ</PageTitle>
          </div>
        </div>
        <button
          onClick={handleNew}
          className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-xl text-sm font-semibold hover:bg-primary-600 transition-colors shadow-sm"
        >
          <MdOutlineBookmarkAdd size={18} />
          บันทึกคืนเงินมัดจำใหม่
        </button>
      </section>

      {/* ── Data Table ── */}
      <DashboardMainTable
        title="รายการบันทึกคืนเงินมัดจำ"
        icon={TbReceiptRefund}
        searchConfig={{
          value: searchTerm,
          onChange: setSearchTerm,
          placeholder: "ค้นหาเลขที่ใบคืน, ชื่อลูกค้า, เลขที่ใบจอง..."
        }}
        data={filteredItems}
        onRowClick={(item: BookingRefund) => openEdit(item.id)}
        columns={[
          {
            header: 'เลขที่ใบคืนมัดจำ',
            key: 'refund_no',
            width: '15%',
            render: (item: BookingRefund) => (
              <span className="text-sm font-bold text-primary-600 tracking-tight whitespace-nowrap">
                {item.refund_no}
              </span>
            ),
          },
          {
            header: 'วันที่',
            key: 'refund_date',
            width: '10%',
            render: (item: BookingRefund) => (
              <span className="text-sm font-semibold text-gray-950 whitespace-nowrap">
                {item.refund_date}
              </span>
            ),
          },
          {
            header: 'เลขที่ใบจอง',
            width: '15%',
            render: (item: BookingRefund) => (
              <span className="text-sm font-semibold text-gray-700">
                {item.booking_code}
              </span>
            ),
          },
          {
            header: 'ชื่อลูกค้า',
            width: '20%',
            render: (item: BookingRefund) => (
              <span className="text-sm font-semibold text-gray-950">
                {item.customer_name}
              </span>
            ),
          },
          {
            header: 'ยอดเงินคืน',
            align: 'right',
            width: '15%',
            render: (item: BookingRefund) => (
              <span className="text-sm font-semibold text-gray-950 tabular-nums">
                ฿{item.refund_amount.toLocaleString()}
              </span>
            ),
          },
          {
            header: 'สถานะ',
            align: 'center',
            width: '15%',
            render: (item: BookingRefund) => <StatusBadge status={item.status} />,
          },
          {
            header: 'เครื่องมือ',
            align: 'right',
            width: '10%',
            render: (item: BookingRefund) => item.status === 'pending' ? (
              <div className="flex justify-end gap-2">
                <button
                  onClick={(e) => { e.stopPropagation(); openEdit(item.id); }}
                  className="w-8 h-8 rounded-lg flex items-center justify-center bg-white border border-gray-200 text-blue-600 hover:border-blue-500 hover:bg-blue-50 transition-all group/btn"
                >
                  <TbEdit className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                  className="w-8 h-8 rounded-lg flex items-center justify-center bg-white border border-gray-200 text-red-500 hover:border-red-500 hover:bg-red-50 transition-all group/btn"
                >
                  <TbTrash className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                </button>
              </div>
            ) : null,
          },
        ]}
        pagination={{
          currentPage: 1,
          totalItems: filteredItems.length,
          pageSize: 10,
          onPageChange: () => {},
          onPageSizeChange: () => {},
        }}
      />
    </div>
  );
};
