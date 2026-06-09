import React, { useState } from 'react';
import { DashboardMainTable, StatusBadge, FeatureCard, SummaryCard } from '@/components/data-display';
import { PageTitle, BodyText, SectionTitle } from '@/components/data-display/Typography';
import { SearchBar } from '../../../../stock/components';
import { FaPencil, FaCircleCheck, FaTrash } from 'react-icons/fa6';
import { TbReceipt2, TbFileInvoice, TbCheck, TbActivity } from 'react-icons/tb';
import { MdOutlinePostAdd } from 'react-icons/md';

export const CreditRequestDashboard = ({
  setViewMode,
  title = "บันทึกใบคำขอสินเชื่อ",
  isHirePurchase = false,
}: any) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Mock data for the dashboard
  const mockItems = [
    { id: 1, creditRequestNo: 'CR6705-0001', requestDate: '2024-05-01', customerName: 'สมชาย ใจดี', branch: 'B001', amount: 50000, status: 'WLP' },
    { id: 2, creditRequestNo: 'CR6705-0002', requestDate: '2024-05-02', customerName: 'สมหญิง รักดี', branch: 'B001', amount: 80000, status: 'approved' },
  ];

  return (
    <>
      <div className="space-y-6 p-8">

        {/* ── Header & Quick Actions ── */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 text-orange-500 shadow-sm">
              <TbReceipt2 size={22} />
            </div>
            <div>
              <PageTitle>{title}</PageTitle>
            </div>
          </div>
          <SectionTitle className="pt-2 px-1">รายการบันทึกด่วน</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <FeatureCard
              icon={MdOutlinePostAdd}
              title={`สร้าง${title.replace('บันทึก', '')}ใหม่`}
              description="บันทึกข้อมูลลูกค้า รถที่ต้องการ และหลักประกันเพื่อขอสินเชื่อ"
              onClick={() => setViewMode('form')}
              variant="accent"
            />
          </div>
        </section>

        {/* ── Summary Cards ── */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <SummaryCard label="รายการทั้งหมด" value={mockItems.length} unit="รายการ" icon={TbFileInvoice} color="blue" />
          <SummaryCard label="ยอดขอสินเชื่อรวม" value={mockItems.reduce((acc, i) => acc + i.amount, 0).toLocaleString()} unit="บาท" icon={TbReceipt2} color="gray" />
          <SummaryCard label="รอพิจารณา" value={mockItems.filter(i => i.status === 'WLP').length} unit="รายการ" icon={TbActivity} color="amber" />
          <SummaryCard label="อนุมัติแล้ว" value={mockItems.filter(i => i.status === 'approved').length} unit="รายการ" icon={TbCheck} color="emerald" />
        </section>

      <DashboardMainTable
        title={`รายการ${title.replace('บันทึก', '')}`}
        subtitle="ค้นหาและตรวจสอบสถานะ"
        icon={TbReceipt2}
        onAsk={() => console.log('สอบถาม')}
        dateFilter={{ value: { mode: 'all' }, onChange: () => {}, label: 'กรองวันที่' }}
        searchConfig={{ value: searchTerm, onChange: setSearchTerm, placeholder: "ค้นหา เลขที่คำขอ, ชื่อลูกค้า..." }}
        data={mockItems}
        columns={[
          { key: 'creditRequestNo', header: 'เลขที่คำขอ', sortable: true, render: (row) => <span className="text-sm font-bold text-orange-600 tracking-tight uppercase whitespace-nowrap font-mono">{row.creditRequestNo}</span> },
          { key: 'requestDate', header: 'วันที่ขอสินเชื่อ', sortable: true, render: (row) => <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">{row.requestDate}</span> },
          { key: 'customerName', header: 'ชื่อลูกค้า', render: (row) => <span className="text-sm font-semibold text-gray-950">{row.customerName}</span> },
          { key: 'branch', header: 'สาขา', render: (row) => <span className="text-sm font-semibold text-gray-950">{row.branch}</span> },
          { key: 'amount', header: 'ยอดจัดไฟแนนซ์', align: 'right', render: (row) => <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">฿{row.amount.toLocaleString()}</span> },
          { key: 'status', header: 'สถานะ', align: 'center', render: (row) => <StatusBadge status={row.status} /> },
          { key: 'actions', header: 'เครื่องมือ', align: 'right', render: (row) => (
              <div className="flex justify-end gap-2">
                <button onClick={(e) => { e.stopPropagation(); setViewMode('form'); }} className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg transition-all group/btn">
                  <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                </button>
              </div>
            )
          }
        ]}
        pagination={{ currentPage, pageSize, totalItems: mockItems.length, onPageChange: setCurrentPage, onPageSizeChange: setPageSize }}
      />
      </div>
    </>
  );
};
