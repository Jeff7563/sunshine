import React, { useState, useMemo } from 'react';
import { TbEdit, TbCheck, TbX, TbClock, TbFileInvoice, TbTrash } from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import { QuotationItem } from '../mocks/quotation.mock';
import { DashboardMainTable, FeatureCard, SummaryCard } from '@/components/data-display';
import { SectionTitle, PageTitle } from '@/components/data-display/Typography';
import { SegmentedControl, Button } from '@/components/forms';

interface QuotationListProps {
  items: QuotationItem[];
  onOpenQuotation: (id?: number) => void;
}

export const QuotationList: React.FC<QuotationListProps> = ({ items, onOpenQuotation }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'issued'>('all');
  
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchSearch = 
        item.quotation_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.customer_name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchStatus = statusFilter === 'all' 
        ? true
        : item.status === 'issued';

      return matchSearch && matchStatus;
    });
  }, [items, searchTerm, statusFilter]);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, currentPage, pageSize]);

  const getStatusBadge = (status: QuotationItem['status']) => {
    switch(status) {
      case 'draft':
        return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700 border border-gray-200 flex items-center gap-1 w-max">ร่าง</span>;
      case 'issued':
        return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700 border border-blue-200 flex items-center gap-1 w-max">ออกเอกสารแล้ว</span>;
      case 'approved':
        return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center gap-1 w-max"><TbCheck/> อนุมัติ</span>;
      case 'rejected':
        return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-red-100 text-red-700 border border-red-200 flex items-center gap-1 w-max"><TbX/> ไม่อนุมัติ</span>;
      case 'cancelled':
        return <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-500 border border-gray-200 flex items-center gap-1 w-max line-through">ยกเลิก</span>;
      default: return null;
    }
  };

  const columns = [
    {
      header: 'เลขที่ใบเสนอราคา',
      key: 'quotation_code',
      width: '15%',
      render: (item: QuotationItem) => (
        <span className="text-sm font-bold text-gray-900 tracking-tight uppercase whitespace-nowrap">
          {item.quotation_code}
        </span>
      ),
    },
    {
      header: 'วันที่',
      key: 'quotation_date',
      width: '12%',
      render: (item: QuotationItem) => (
        <span className="text-sm font-semibold text-gray-600 tabular-nums whitespace-nowrap">
          {item.quotation_date}
        </span>
      ),
    },
    {
      header: 'ลูกค้า',
      width: '20%',
      render: (item: QuotationItem) => (
        <div className="flex flex-col">
          <span className="text-sm font-bold text-gray-900">{item.customer_name}</span>
          <span className="text-xs text-gray-500">{item.customer_code}</span>
        </div>
      ),
    },
    {
      header: 'สินค้า',
      width: '25%',
      render: (item: QuotationItem) => (
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-gray-900">{item.brand} {item.model}</span>
          <span className="text-xs text-gray-500 uppercase">{item.quantity} {item.product_type === 'vehicle' ? 'คัน' : 'ชิ้น'} | {item.grand_total.toLocaleString()} บาท</span>
        </div>
      ),
    },
    {
      header: 'สถานะ',
      width: '15%',
      render: (item: QuotationItem) => getStatusBadge(item.status),
    },
    {
      header: 'จัดการ',
      align: 'right' as const,
      width: '13%',
      render: (item: QuotationItem) => (
        <div className="flex justify-end pr-2">
          <Button 
            variant="primary" 
            size="sm"
            onClick={(e) => { e.stopPropagation(); onOpenQuotation(item.id); }}
            className="gap-1.5 shadow-sm"
          >
            <TbEdit className="w-4 h-4" />
            จัดการ
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 p-8">
      {/* ── Header & Quick Actions ── */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 text-orange-500 shadow-sm">
            <TbFileInvoice size={22} />
          </div>
          <div>
            <PageTitle>การจัดการใบเสนอราคา</PageTitle>
          </div>
        </div>
        <SectionTitle className="pt-2 px-1">รายการบันทึกด่วน</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <FeatureCard
            icon={MdOutlineBookmarkAdd}
            title="สร้างใบเสนอราคาใหม่"
            description="สร้างใบเสนอราคาใหม่ ระบุข้อมูลลูกค้า รายละเอียดรถและของแถม"
            variant="accent"
            onClick={() => onOpenQuotation()}
          />
        </div>
      </section>

      {/* ── Summary Cards ── */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <SummaryCard
          icon={TbFileInvoice}
          label="Total Quotations"
          value={filteredItems.length}
          unit="รายการ"
          color="blue"
        />
        <SummaryCard
          icon={TbFileInvoice}
          label="มูลค่ารวม"
          value={filteredItems.reduce((s, i) => s + (i.grand_total ?? 0), 0).toLocaleString()}
          unit="บาท"
          color="gray"
        />
        <SummaryCard
          icon={TbFileInvoice}
          label="ISSUED / ออกเอกสารแล้ว"
          value={filteredItems.filter(i => i.status === 'issued').length}
          unit="รายการ"
          color="emerald"
        />
        <SummaryCard
          icon={TbFileInvoice}
          label="DRAFT / ร่าง"
          value={filteredItems.filter(i => i.status === 'draft').length}
          unit="รายการ"
          color="amber"
        />
      </section>

      {/* ── Data Table ── */}
      <div className="flex flex-col space-y-4">
        <DashboardMainTable
          title="รายการใบเสนอราคา"
          icon={TbFileInvoice}
          preSearchActions={
            <SegmentedControl
              wrapperClass="w-[200px] shrink-0"
              options={[
                { label: 'ทั้งหมด', value: 'all' },
                { label: 'ออกเอกสารแล้ว', value: 'issued' },
              ]}
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val as 'all' | 'issued');
                setCurrentPage(1);
              }}
            />
          }
          headerActions={
            <>
              {/* Removed redundant Button here because we have FeatureCard */}
            </>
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
          placeholder: "ค้นหาเลขใบเสนอราคา, ชื่อลูกค้า..."
        }}
        data={paginatedItems}
        onRowClick={(item: QuotationItem) => onOpenQuotation(item.id)}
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
    </div>
  );
};
