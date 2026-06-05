import React, { useState, useMemo } from 'react';
import { TbEdit, TbCheck, TbX, TbClock, TbFileInvoice } from 'react-icons/tb';
import { BookingApprovalItem } from '../mocks/approval.mock';
import { DashboardMainTable } from '@/components/data-display';
import { SegmentedControl, Button } from '@/components/forms';

interface BookingApprovalListProps {
  items: BookingApprovalItem[];
  onOpenApproval: (id: number) => void;
}

export const BookingApprovalList: React.FC<BookingApprovalListProps> = ({ items, onOpenApproval }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'pending' | 'approved'>('pending');
  
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchSearch = 
        item.booking_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.customer_name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchStatus = statusFilter === 'pending' 
        ? item.approval_status === 'pending' || item.approval_status === 'wait_order' || item.approval_status === 'rejected'
        : item.approval_status === 'approved';

      return matchSearch && matchStatus;
    });
  }, [items, searchTerm, statusFilter]);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, currentPage, pageSize]);

  const getStatusBadge = (status: BookingApprovalItem['approval_status']) => {
    switch(status) {
      case 'pending':
        return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-700 border border-orange-200 flex items-center gap-1 w-max"><TbClock/> รออนุมัติ</span>;
      case 'wait_order':
        return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700 border border-blue-200 flex items-center gap-1 w-max"><TbClock/> รอสั่งสินค้า</span>;
      case 'approved':
        return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center gap-1 w-max"><TbCheck/> อนุมัติแล้ว</span>;
      case 'rejected':
        return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-red-100 text-red-700 border border-red-200 flex items-center gap-1 w-max"><TbX/> ไม่อนุมัติ</span>;
      default: return null;
    }
  };

  const columns = [
    {
      header: 'เลขที่ใบจอง',
      key: 'booking_code',
      width: '15%',
      render: (item: BookingApprovalItem) => (
        <span className="text-sm font-bold text-gray-900 tracking-tight uppercase whitespace-nowrap">
          {item.booking_code}
        </span>
      ),
    },
    {
      header: 'วันที่จอง',
      key: 'booking_date',
      width: '12%',
      render: (item: BookingApprovalItem) => (
        <span className="text-sm font-semibold text-gray-600 tabular-nums whitespace-nowrap">
          {item.booking_date}
        </span>
      ),
    },
    {
      header: 'ลูกค้า',
      width: '20%',
      render: (item: BookingApprovalItem) => (
        <div className="flex flex-col">
          <span className="text-sm font-bold text-gray-900">{item.customer_name}</span>
          <span className="text-xs text-gray-500">{item.customer_code}</span>
        </div>
      ),
    },
    {
      header: 'รุ่นรถที่จอง',
      width: '25%',
      render: (item: BookingApprovalItem) => (
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-gray-900">{item.brand} {item.model}</span>
          <span className="text-xs text-gray-500 uppercase">{item.color} | {item.size}</span>
        </div>
      ),
    },
    {
      header: 'สถานะ',
      width: '15%',
      render: (item: BookingApprovalItem) => getStatusBadge(item.approval_status),
    },
    {
      header: 'จัดการ',
      align: 'right' as const,
      width: '13%',
      render: (item: BookingApprovalItem) => (
        <div className="flex justify-end pr-2">
          <Button 
            variant="primary" 
            size="sm"
            onClick={(e) => { e.stopPropagation(); onOpenApproval(item.id); }}
            className="gap-1.5 shadow-sm"
          >
            <TbEdit className="w-4 h-4" />
            พิจารณา
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col h-full space-y-4">
      <DashboardMainTable
        title="รายการพิจารณาอนุมัติใบจอง"
        icon={TbFileInvoice}
        headerActions={
          <SegmentedControl
            wrapperClass="w-[240px] shrink-0"
            options={[
              { label: 'ยังไม่อนุมัติ', value: 'pending' },
              { label: 'อนุมัติแล้ว', value: 'approved' },
            ]}
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val as 'pending' | 'approved');
              setCurrentPage(1);
            }}
          />
        }
        dateFilter={{
          value: { mode: 'all' },
          onChange: () => {
            // TODO: Implement date filter
          },
          label: 'ตัวกรอง'
        }}
        searchConfig={{
          value: searchTerm,
          onChange: (val: string) => {
            setSearchTerm(val);
            setCurrentPage(1);
          },
          placeholder: "ค้นหาเลขใบจอง, ชื่อลูกค้า..."
        }}
        data={paginatedItems}
        onRowClick={(item: BookingApprovalItem) => onOpenApproval(item.id)}
        columns={columns}
        pagination={{
          currentPage,
          totalItems: filteredItems.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: setPageSize,
        }}
      />
    </div>
  );
};
