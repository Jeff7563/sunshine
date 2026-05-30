import React from 'react';
import { DashboardMainTable, StatusBadge, FeatureCard, SummaryCard } from '@/components/data-display';
import { PageTitle, BodyText, SectionTitle } from '@/components/data-display/Typography';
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
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* ─── ส่วนหัว ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm border border-gray-100">
            <TbReceipt2 className="h-5 w-5 text-gray-700" />
          </div>
          <div>
            <PageTitle className="tracking-tight">
              บันทึกสัญญาเช่าซื้อ
            </PageTitle>
            <BodyText className="text-gray-500 mt-0.5">
              จัดการและบันทึกรายละเอียดสัญญาเช่าซื้อรถ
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
            icon={MdOutlinePostAdd}
            title="สร้างสัญญาใหม่"
            description="บันทึกสัญญาเช่าซื้อใหม่ กรอกข้อมูลลูกค้า สินค้า และการผ่อนชำระ"
            onClick={() => { resetForm(); setViewMode('contract_form'); }}
            variant="accent"
          />
        </div>
      </div>

      {/* ── Dashboard Stats ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard label="สัญญาเช่าซื้อทั้งหมด" value={filteredItems.length} unit="รายการ" icon={TbReceipt2} color="blue" />
        <SummaryCard label="สถานะ รอจัดไฟแนนซ์" value={filteredItems.filter((i: any) => i.status === 'รอจัดไฟแนนซ์').length} unit="รายการ" icon={TbBuildingBank} color="amber" />
        <SummaryCard label="สถานะ อนุมัติแล้ว" value={filteredItems.filter((i: any) => i.status === 'อนุมัติแล้ว').length} unit="รายการ" icon={FaCircleCheck} color="emerald" />
        <SummaryCard label="สัญญาที่ปิดแล้ว" value={filteredItems.filter((i: any) => i.status === 'ปิดสัญญาแล้ว').length} unit="รายการ" icon={TbFileText} color="gray" />
      </div>

      {/* ── Table Section ── */}
      <DashboardMainTable
        title="รายการสัญญาเช่าซื้อ"
        subtitle="ค้นหาและจัดการสัญญา"
        icon={TbReceipt2}
        headerActions={
          <>
            <div className="w-[1px] h-8 bg-gray-800 mx-1" />
            <SearchBar 
              value={searchTerm} 
              onChange={setSearchTerm} 
              placeholder="ค้นหา เลขที่สัญญา, ชื่อลูกค้า..." 
            />
          </>
        }
        data={paginatedItems}
        columns={[
          { key: 'contract_no', header: 'เลขที่สัญญา', sortable: true, render: (row: any) => <span className="text-sm font-bold text-orange-600 tracking-tight uppercase whitespace-nowrap font-mono">{row.contract_no}</span> },
          { key: 'contract_date', header: 'วันที่ทำสัญญา', sortable: true, render: (row: any) => <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">{formatDate(String(row.contract_date))}</span> },
          { key: 'branch_id', header: 'รหัสสาขา', render: (row: any) => <span className="text-sm font-semibold text-gray-950">{row.branch_id}</span> },
          { key: 'customer', header: 'ชื่อลูกค้า', render: (row: any) => <span className="text-sm font-semibold text-gray-950">{row.prefix || ''}{row.first_name || ''} {row.last_name || ''}</span> },
          { key: 'chassis_no', header: 'เลขตัวถัง', render: (row: any) => <span className="font-mono text-gray-950 font-semibold text-sm">{row.chassis_no || '-'}</span> },
          { key: 'monthly_installment', header: 'ค่างวด/เดือน', align: 'right', render: (row: any) => <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">฿{Number(row.monthly_installment || 0).toLocaleString()}</span> },
          { key: 'status', header: 'สถานะ', align: 'center', render: (row: any) => (
              <StatusBadge status={String(row.status) as any} type={
                row.status === 'ร่าง' ? 'draft' :
                row.status === 'รอจัดไฟแนนซ์' ? 'warning' :
                row.status === 'อนุมัติแล้ว' ? 'success' :
                row.status === 'ส่งมอบแล้ว' ? 'info' :
                row.status === 'ปิดสัญญาแล้ว' ? 'default' : 'default'
              } />
            )
          },
          { key: 'actions', header: 'เครื่องมือ', align: 'right', render: (row: any) => (
              <div className="flex justify-end gap-2">
                <button
                  onClick={(e) => { e.stopPropagation(); openEdit(row.id as number); }}
                  className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg transition-all group/btn"
                >
                  <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleComplete(row.id as number); }}
                  className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-emerald-600 hover:border-emerald-500 hover:bg-emerald-50 hover:shadow-lg transition-all group/btn"
                >
                  <FaCircleCheck className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(row.id as number); }}
                  className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 hover:shadow-lg transition-all group/btn"
                >
                  <FaTrash className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                </button>
              </div>
            )
          }
        ]}
        pagination={{
          currentPage,
          pageSize,
          totalItems,
          onPageChange: setCurrentPage,
          onPageSizeChange: setPageSize
        }}
      />
    </div>
  );
};
