import { FaListUl } from 'react-icons/fa6';
import { Pagination } from '@/features/stock/components';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface ImportMainTableProps {
  filteredRecords: any[];
  paginatedItems: any[];
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const ImportMainTable = ({
  filteredRecords,
  paginatedItems,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange
}: ImportMainTableProps) => {
  return (
    <section className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden group/maintable">
      <div className="bg-gray-950 px-10 py-6 border-b-2 border-primary-500 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-primary-500 shadow-inner"><FaListUl size={18} /></div>
          <SectionTitle as="h3" className="text-white font-bold text-[15px] tracking-[0.05em] uppercase">รายการรับสินค้าจากโอนย้าย <BodyText as="span" className="text-gray-500 font-medium ml-2 opacity-60">Import Logs</BodyText></SectionTitle>
        </div>
        <div className="px-5 py-2 bg-primary-500/10 rounded-full border border-primary-500/20 backdrop-blur-md">
          <BodyText as="span" className="text-[10px] text-primary-500 font-medium uppercase tracking-[0.2em]">Archived Data</BodyText>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50/80 text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold border-b border-gray-100">
            <tr>
              <th className="px-10 py-5">เลขที่รับ</th>
              <th className="px-6 py-5">วันที่รับ</th>
              <th className="px-6 py-5">อ้างอิงเลขที่โอน</th>
              <th className="px-6 py-5">จากสาขา/คลัง</th>
              <th className="px-6 py-5">ไปยังสาขา/คลัง</th>
              <th className="px-6 py-5 text-center">จำนวนคัน</th>
              <th className="px-10 py-5 text-center">สถานะ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-sm">
            {filteredRecords.length === 0 ? (
              <tr><td colSpan={7} className="px-10 py-24 text-center text-gray-300 font-bold italic opacity-60">ไม่พบข้อมูลรายการรับสินค้า</td></tr>
            ) : (
              paginatedItems.map((r) => (
                <tr key={r.id} className="hover:bg-primary-50/30 transition-all border-b border-gray-50 last:border-0 group/row">
                  <td className="px-10 py-5 font-bold text-gray-950  tracking-tight">{r.import_code}</td>
                  <td className="px-6 py-5 font-bold text-gray-500 tabular-nums">{r.import_date}</td>
                  <td className="px-6 py-5 text-primary-600 font-bold">{r.transfer_code}</td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <BodyText as="span" className="text-[14px] font-medium text-gray-800">{r.from_warehouse_name}</BodyText>
                      <BodyText as="span" className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">{r.from_branch_name}</BodyText>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <BodyText as="span" className="text-[14px] font-medium text-gray-800">{r.to_warehouse_name}</BodyText>
                      <BodyText as="span" className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">{r.to_branch_name}</BodyText>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <BodyText as="span" className="bg-gray-50 text-gray-700 px-3 py-1 rounded-lg text-[12px] font-medium border border-gray-200 shadow-sm">{r.vehicles.length} คัน</BodyText>
                  </td>
                  <td className="px-10 py-5 text-center">
                    <BodyText as="span" className="px-3 py-1 bg-primary-50 text-primary-600 rounded-lg text-[10px] font-medium border border-primary-200 uppercase tracking-widest">รับแล้ว</BodyText>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="px-10 py-6 border-t border-gray-100 bg-gray-50/20">
        <Pagination
          currentPage={currentPage}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </div>
    </section>
  );
};

export default ImportMainTable;
