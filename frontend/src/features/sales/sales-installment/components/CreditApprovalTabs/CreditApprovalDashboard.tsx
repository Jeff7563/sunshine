import React, { useState } from 'react';
import { DashboardMainTable, StatusBadge, FeatureCard, SummaryCard } from '@/components/data-display';
import { PageTitle, BodyText, SectionTitle } from '@/components/data-display/Typography';
import { SearchBar } from '../../../../stock/components';
import { FaPencil } from 'react-icons/fa6';
import { TbClipboardCheck, TbFileInvoice, TbCheck, TbActivity, TbBan } from 'react-icons/tb';

export const CreditApprovalDashboard = ({
  setViewMode,
  rows,
  setSelectedId
}: any) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const paginatedRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const pendingCount = rows.filter((r: any) => ['W', 'L', 'P'].includes(r.status as string) || r.status === 'WLP').length;
  const approvedCount = rows.filter((r: any) => r.status === 'C').length;
  const rejectedCount = rows.filter((r: any) => r.status === 'R').length;

  return (
    <>
      <div className="space-y-6 p-8">

        {/* ── Header & Quick Actions ── */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 text-orange-500 shadow-sm">
              <TbClipboardCheck size={22} />
            </div>
            <div>
              <PageTitle>อนุมัติใบคำขอสินเชื่อ</PageTitle>
            </div>
          </div>
          <SectionTitle className="pt-2 px-1">รายการดำเนินการด่วน</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <FeatureCard
              icon={TbClipboardCheck}
              title="พิจารณาสินเชื่อ"
              description="ตรวจสอบรายละเอียดและดำเนินการอนุมัติหรือปฏิเสธคำขอ"
              onClick={() => {
                setSelectedId(null);
                setViewMode('form');
              }}
              variant="accent"
            />
          </div>
        </section>

        {/* ── Summary Cards ── */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <SummaryCard label="รายการคำขอทั้งหมด" value={rows.length} unit="รายการ" icon={TbFileInvoice} color="blue" />
          <SummaryCard label="รอพิจารณา" value={pendingCount} unit="รายการ" icon={TbActivity} color="amber" />
          <SummaryCard label="อนุมัติแล้ว (ทำสัญญา)" value={approvedCount} unit="รายการ" icon={TbCheck} color="emerald" />
          <SummaryCard label="ไม่อนุมัติ (Reject)" value={rejectedCount} unit="รายการ" icon={TbBan} color="red" />
        </section>

      <DashboardMainTable
        containerClassName="dashboard-main-table-container bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm"
        title="รายการพิจารณาสินเชื่อ"
        subtitle="ตรวจสอบและดำเนินการอนุมัติ"
        icon={TbClipboardCheck}
        onAsk={() => console.log('สอบถาม')}
        dateFilter={{ value: { mode: 'all' }, onChange: () => {}, label: 'กรองวันที่ขอสินเชื่อ' }}
        searchConfig={{ value: searchTerm, onChange: setSearchTerm, placeholder: "ค้นหา เลขที่คำขอ, ชื่อลูกค้า..." }}
        data={paginatedRows}
        columns={[
          { key: 'creditRequestNo', header: 'เลขที่คำขอ', sortable: true, render: (row) => <span className="text-sm font-bold text-orange-600 tracking-tight uppercase whitespace-nowrap font-mono">{row.creditRequestNo}</span> },
          { key: 'branchCode', header: 'สาขา', render: (row) => <span className="text-sm font-semibold text-gray-950">{row.branchCode}</span> },
          { key: 'customerName', header: 'ชื่อลูกค้า', render: (row) => <span className="text-sm font-semibold text-gray-950">{row.customerName}</span> },
          { key: 'salespersonId', header: 'พนักงานขาย', render: (row) => <span className="text-sm font-semibold text-gray-950 font-mono">{row.salespersonId}</span> },
          { key: 'status', header: 'สถานะ', align: 'center', render: (row) => <StatusBadge status={row.status === 'WLP' ? 'W' : row.status} /> },
          { key: 'actions', header: 'พิจารณา', align: 'right', render: (row) => (
              <div className="flex justify-end gap-2">
                <button onClick={(e) => { e.stopPropagation(); setSelectedId(row.id); setViewMode('form'); }} className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg transition-all group/btn">
                  <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                </button>
              </div>
            )
          }
        ]}
        pagination={{ currentPage, pageSize, totalItems: rows.length, onPageChange: setCurrentPage, onPageSizeChange: setPageSize }}
      />
      </div>
    </>
  );
};
