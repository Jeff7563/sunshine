import React from 'react';
import { DashboardMainTable, StatusBadge, FeatureCard, SummaryCard, SectionTitle } from '@/components/data-display';
import { SearchBar, LookupField, ScrollToTop } from '../../../../stock/components';
import { FaPlus, FaTrash, FaPencil, FaCircleCheck } from 'react-icons/fa6';
import { TbReceipt2, TbUser, TbCar, TbFileText, TbGift, TbBuildingBank, TbFile, TbFile3D, TbReportMoney } from 'react-icons/tb';
import { MdOutlinePostAdd } from 'react-icons/md';
import { formatDate } from '../../../../stock/utils/formatDate';

export const InstallmentContractTable = ({
  filteredItems,
  searchTerm,
  setSearchTerm,
  currentPage,
  pageSize,
  paginatedItems,
  totalItems,
  setCurrentPage,
  setPageSize,
  resetForm,
  setViewMode,
  openEdit,
  handleDelete,
  handleComplete
}: any) => {
  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6 animate-in fade-in duration-500">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-50 border border-accent-100 text-accent-600 mb-3">
            <TbReceipt2 className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Installment Contract</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-800 tracking-tight">
            บันทึกสัญญาเช่าซื้อ
          </h1>
          <p className="text-sm font-medium text-gray-500 mt-1.5">
            จัดการและบันทึกรายละเอียดสัญญาเช่าซื้อรถ
          </p>
        </div>
        <button
          onClick={() => { resetForm(); setViewMode('contract_form'); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 hover:shadow-lg hover:-translate-y-0.5 transition-all"
        >
          <MdOutlinePostAdd className="w-5 h-5" />
          <span className="text-sm font-bold">สร้างสัญญาใหม่</span>
        </button>
      </div>

      {/* ── Dashboard Stats ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard title="สัญญาเช่าซื้อทั้งหมด" value={filteredItems.length} subtitle="รายการ" icon={<TbReceipt2 className="w-5 h-5" />} color="blue" />
        <SummaryCard title="สถานะ รอจัดไฟแนนซ์" value={filteredItems.filter((i: any) => i.status === 'รอจัดไฟแนนซ์').length} subtitle="รายการ" icon={<TbBuildingBank className="w-5 h-5" />} color="amber" />
        <SummaryCard title="สถานะ อนุมัติแล้ว" value={filteredItems.filter((i: any) => i.status === 'อนุมัติแล้ว').length} subtitle="รายการ" icon={<FaCircleCheck className="w-4 h-4" />} color="emerald" />
        <SummaryCard title="สัญญาที่ปิดแล้ว" value={filteredItems.filter((i: any) => i.status === 'ปิดสัญญาแล้ว').length} subtitle="รายการ" icon={<TbFileText className="w-5 h-5" />} color="gray" />
      </div>

      {/* ── Table Section ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4 bg-gray-50/50">
          <SectionTitle icon={TbReceipt2} title="รายการสัญญาเช่าซื้อ" subtitle="ค้นหาและจัดการสัญญา" />
          <div className="w-full md:w-80">
            <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} placeholder="ค้นหา เลขที่สัญญา, ชื่อลูกค้า..." />
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <DashboardMainTable
            data={paginatedItems}
            columns={[
              { key: 'contract_no', label: 'เลขที่สัญญา', sortable: true },
              { key: 'contract_date', label: 'วันที่ทำสัญญา', sortable: true, render: (v) => formatDate(String(v)) },
              { key: 'branch_id', label: 'รหัสสาขา' },
              { key: 'customer_id', label: 'รหัสลูกค้า' },
              { key: 'customer', label: 'ชื่อลูกค้า', render: (_, row) => `${row.prefix}${row.first_name} ${row.last_name}` },
              { key: 'chassis_no', label: 'เลขตัวถัง', render: (v) => <span className="font-mono text-gray-500">{v || '-'}</span> },
              { key: 'monthly_installment', label: 'ค่างวด/เดือน', render: (v) => `฿${Number(v).toLocaleString()}` },
              { key: 'status', label: 'สถานะ', render: (v) => (
                  <StatusBadge status={String(v) as any} type={
                    v === 'ร่าง' ? 'draft' :
                    v === 'รอจัดไฟแนนซ์' ? 'warning' :
                    v === 'อนุมัติแล้ว' ? 'success' :
                    v === 'ส่งมอบแล้ว' ? 'info' :
                    v === 'ปิดสัญญาแล้ว' ? 'default' : 'default'
                  } />
                )
              },
              { key: 'actions', label: '', align: 'right', render: (_, row) => (
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => handleComplete(row.id as number)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="ปิดสัญญา">
                      <FaCircleCheck className="w-4 h-4" />
                    </button>
                    <button onClick={() => openEdit(row.id as number)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="แก้ไข">
                      <FaPencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(row.id as number)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="ลบ">
                      <FaTrash className="w-4 h-4" />
                    </button>
                  </div>
                )
              }
            ]}
            currentPage={currentPage}
            pageSize={pageSize}
            totalItems={totalItems}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      </div>
    </div>
  );
};
