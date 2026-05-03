import React from 'react';
import { TbFileDescription } from 'react-icons/tb';
import { SearchBar, Pagination } from '../../components';

interface TransferHistoryTableProps {
  items: any[];
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  currentPage: number;
  pageSize: number;
  onPageChange: (p: number) => void;
  onPageSizeChange: (s: number) => void;
  onRowClick: (item: any) => void;
}

const TransferHistoryTable = ({
  items,
  searchTerm,
  setSearchTerm,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onRowClick
}: TransferHistoryTableProps) => {
  return (
    <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
      <div className="bg-gray-950 px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-orange-500">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
            <TbFileDescription size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">รายการประวัติการโอนย้าย (Transfer Logs)</h3>
            <p className="text-[11px] font-medium text-gray-400 mt-0.5 uppercase tracking-widest">ประวัติการโอนย้ายรถและเอกสารอ้างอิงทั้งหมดในระบบ</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
           <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่โอน, สาขา..." />
           <div className="px-5 py-2.5 bg-orange-500/10 rounded-full border border-orange-500/20 text-[10px] text-orange-500 font-bold uppercase tracking-[0.2em]">Sync Live</div>
        </div>
      </div>
      <div className="p-8 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-[11px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">
                <th className="px-6 py-5">เลขที่ใบโอนย้าย</th>
                <th className="px-4 py-5 text-center">วันที่บันทึก</th>
                <th className="px-4 py-5">คลังสินค้าต้นทาง</th>
                <th className="px-4 py-5">คลังสินค้าปลายทาง</th>
                <th className="px-4 py-5 text-center">จำนวนรถ</th>
                <th className="px-6 py-5 text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {items.length === 0 ? (
                <tr><td colSpan={6} className="px-10 py-24 text-center text-gray-300 font-bold italic opacity-60">ไม่พบข้อมูลประวัติการโอนย้ายในระบบ</td></tr>
              ) : items.map((item) => (
                <tr key={item.id} className="hover:bg-orange-50/30 group cursor-pointer border-b border-gray-50 last:border-0" onClick={() => onRowClick(item)}>
                  <td className="px-6 py-6 font-black text-orange-600 font-mono tracking-tight text-[15px]">{item.transfer_no}</td>
                  <td className="px-4 py-6 text-center font-bold text-gray-500 tabular-nums">{item.transfer_date}</td>
                  <td className="px-4 py-6">
                    <div className="flex flex-col">
                      <span className="text-[14px] font-bold text-gray-800">{item.from_branch_name}</span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.from_warehouse_name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-6">
                    <div className="flex flex-col">
                      <span className="text-[14px] font-bold text-gray-800">{item.to_branch_name}</span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.to_warehouse_name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-6 text-center">
                     <span className="bg-gray-50 text-gray-700 px-3 py-1 rounded-lg text-[12px] font-bold border border-gray-200 shadow-sm">{item.vehicles?.length || 0} คัน</span>
                  </td>
                  <td className="px-6 py-6 text-center">
                    <span className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest border shadow-sm ${item.status === 'completed' ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-gray-50 text-gray-400 border-gray-200'}`}>
                      {item.status === 'completed' ? 'โอนสำเร็จ' : 'ยกเลิก'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={currentPage}
          totalItems={items.length}
          pageSize={pageSize}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </div>
    </section>
  );
};

export default TransferHistoryTable;
