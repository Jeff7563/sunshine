import React, { useState } from 'react';
import { DashboardMainTable, StatusBadge, SummaryCard } from '@/components/data-display';
import { SearchBar } from '../../../../stock/components';
import { FaPencil } from 'react-icons/fa6';
import { TbClipboardCheck, TbFileInvoice, TbCheck, TbActivity, TbBan } from 'react-icons/tb';
import { SalesSubDashboardTemplate } from '../../components/SalesSubDashboardTemplate';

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

  const summaryCards = [
    <SummaryCard key="1" label="รายการคำขอทั้งหมด" value={rows.length} unit="รายการ" icon={TbFileInvoice} color="blue" />,
    <SummaryCard key="2" label="รอพิจารณา" value={pendingCount} unit="รายการ" icon={TbActivity} color="amber" />,
    <SummaryCard key="3" label="อนุมัติแล้ว (ทำสัญญา)" value={approvedCount} unit="รายการ" icon={TbCheck} color="emerald" />,
    <SummaryCard key="4" label="ไม่อนุมัติ (Reject)" value={rejectedCount} unit="รายการ" icon={TbBan} color="red" />,
  ];

  const handleEdit = (row: any) => {
    setSelectedId(row.id);
    setViewMode('form');
  };

  return (
    <SalesSubDashboardTemplate
      title="อนุมัติใบคำขอสินเชื่อ"
      subtitle="ตรวจสอบรายละเอียดและดำเนินการอนุมัติหรือปฏิเสธคำขอ"
      categoryLabel="Credit Approval"
      summaryCards={summaryCards}
      actionButton={{
        label: "พิจารณาสินเชื่อ (ใหม่)",
        icon: TbClipboardCheck,
        onClick: () => {
          setSelectedId(null);
          setViewMode('form');
        }
      }}
    >
      <DashboardMainTable
        title="รายการพิจารณาสินเชื่อ"
        subtitle="ตรวจสอบและดำเนินการอนุมัติ"
        icon={TbClipboardCheck}
        searchConfig={{ value: searchTerm, onChange: setSearchTerm, placeholder: "ค้นหา เลขที่คำขอ, ชื่อลูกค้า..." }}
        data={paginatedRows}
        columns={[
          { key: 'creditRequestNo', header: 'เลขที่คำขอ', sortable: true, render: (row: any) => <span className="text-sm font-bold text-primary-600 tracking-tight uppercase whitespace-nowrap font-mono">{row.creditRequestNo}</span> },
          { key: 'branchCode', header: 'สาขา', render: (row: any) => <span className="text-sm font-semibold text-gray-950">{row.branchCode}</span> },
          { key: 'customerName', header: 'ชื่อลูกค้า', render: (row: any) => <span className="text-sm font-semibold text-gray-950">{row.customerName}</span> },
          { key: 'salespersonId', header: 'พนักงานขาย', render: (row: any) => <span className="text-sm font-semibold text-gray-950 font-mono">{row.salespersonId}</span> },
          { key: 'status', header: 'สถานะ', align: 'center', render: (row: any) => <StatusBadge status={row.status === 'WLP' ? 'W' : row.status} /> },
          { key: 'actions', header: 'พิจารณา', align: 'right', render: (row: any) => (
              <div className="flex justify-end gap-2">
                <button onClick={(e) => { e.stopPropagation(); handleEdit(row); }} className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border border-gray-200 text-blue-600 hover:border-blue-500 hover:bg-blue-50 transition-all">
                  <FaPencil className="w-4 h-4" />
                </button>
              </div>
            )
          }
        ]}
        pagination={{ currentPage, pageSize, totalItems: rows.length, onPageChange: setCurrentPage, onPageSizeChange: setPageSize }}
      />
    </SalesSubDashboardTemplate>
  );
};
