import React from 'react';
import { DashboardMainTable, StatusBadge, SummaryCard, SectionTitle, FeatureCard } from '@/components/data-display';
import { PageTitle } from '@/components/data-display/Typography';
import { SearchBar } from '../../../stock/components';
import { FaPlus, FaTrash, FaPencil, FaCircleCheck } from 'react-icons/fa6';
import { TbReceipt, TbUser, TbCar, TbFileText, TbGift, TbReceipt2, TbCurrencyBaht, TbActivity } from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import { formatDate } from '../../../stock/utils/formatDate';

export const SalesOrderDashboard = ({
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
  handleEdit,
  handleDelete,
  handleComplete
}: any) => {
  return (
    <>
      <div className="space-y-6 p-8">

      {/* Hero / Quick Actions */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 text-orange-500 shadow-sm">
            <TbReceipt2 size={22} />
          </div>
          <div>
            <PageTitle>การจัดการบันทึกการขายสด</PageTitle>
          </div>
        </div>

        <SectionTitle className="pt-2 px-1">รายการบันทึกด่วน</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <FeatureCard
            icon={MdOutlineBookmarkAdd}
            title="บันทึกการขายสดใหม่"
            description="สร้างใบขายสด ผู้ซื้อและและสินค้า อุปกรณ์ และรายละเอียดการชำระเงิน"
            variant="accent"
            onClick={() => handleNew(true)}
          />
        </div>
      </section>

      {/* Summary Stat Cards */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryCard
          icon={TbFileText}
          label="Total Sales Records"
          value={filteredItems.length}
          unit="รายการ"
          color="gray"
        />
        <SummaryCard
          icon={TbCurrencyBaht}
          label="มูลค่ารวมทั้งหมด"
          value={filteredItems.reduce((s: number, i: any) => s + (i.grand_total ?? 0), 0).toLocaleString()}
          unit="บาท"
          color="blue"
        />
        <SummaryCard
          icon={FaCircleCheck}
          label="COMPLETED / เสร็จสิ้น"
          value={filteredItems.filter((i: any) => i.status === 'completed').length}
          unit="รายการ"
          color="emerald"
        />
        <SummaryCard
          icon={TbActivity}
          label="PROCESSING / รอดำเนินการ"
          value={filteredItems.filter((i: any) => i.status === 'pending' || !i.status).length}
          unit="รายการ"
          color="amber"
        />
      </section>

      {/* Data Table */}
        <DashboardMainTable
          title="รายการบันทึกการขายสด"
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
            label: 'กรองวันทำสัญญา'
          }}
          searchConfig={{
            value: searchTerm,
            onChange: setSearchTerm,
            placeholder: "ค้นหาเลขที่จอง, ชื่อลูกค้า..."
          }}
        data={paginatedItems}
        onRowClick={(item) => handleEdit(item.id)}
        columns={[
          {
            header: 'เลขที่เอกสาร',
            key: 'saleDocumentNo',
            width: '12%',
            render: (item) => (
              <span className="text-sm font-bold text-orange-600 tracking-tight uppercase whitespace-nowrap">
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
            width: '15%',
            render: (item) => (
              <span className="text-sm font-semibold text-gray-950">
                {item.prefix}{item.firstName} {item.lastName}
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
                ฿{(item.grand_total ?? 0).toLocaleString()}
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
            width: '10%',
            render: (item) => <StatusBadge status={item.status} />,
          },
          {
            header: 'เครื่องมือ',
            align: 'right',
            width: '10%',
            render: (item) => item.status === 'pending' ? (
              <div className="flex justify-end gap-2">
                <button
                  onClick={(e) => { e.stopPropagation(); handleEdit(item.id); }}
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
export default SalesOrderDashboard;
