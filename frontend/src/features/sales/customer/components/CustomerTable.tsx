import { SectionTitle } from '@/components';
import { FaPencil, FaTrash } from 'react-icons/fa6';
import { TbUser, TbUsers } from 'react-icons/tb';
import { InquiryButton, SearchBar, Pagination } from '../../../stock/components';
import { StatusBadge } from '@/components/data-display';
import { formatDateBuddhist as formatDate } from '@/utils/core/format';

interface CustomerTableProps {
  inquiryRows: any[];
  paginatedItems: any[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedCustomerId: number | null;
  setSelectedCustomerId: (id: number) => void;
  currentPage: number;
  pageSize: number;
  totalItems: number;
  setCurrentPage: (page: number) => void;
  setPageSize: (size: number) => void;
  onOpenEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

export const CustomerTable = ({
  inquiryRows,
  paginatedItems,
  searchTerm,
  setSearchTerm,
  selectedCustomerId,
  setSelectedCustomerId,
  currentPage,
  pageSize,
  totalItems,
  setCurrentPage,
  setPageSize,
  onOpenEdit,
  onDelete,
}: CustomerTableProps) => {
  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <SectionTitle as="h3" className="text-lg font-black text-gray-800">รายชื่อลูกค้า (Customer Records)</SectionTitle>
          <p className="text-xs font-medium text-gray-500 mt-0.5">ค้นหาและจัดการข้อมูลลูกค้าที่บันทึกในระบบ</p>
        </div>
        <div className="flex items-center gap-3">
          <InquiryButton
            title="สอบถามลูกค้า"
            columns={[
              { key: 'customer_code', label: 'รหัสลูกค้า' },
              { key: 'full_name', label: 'ชื่อ-นามสกุล' },
              { key: 'phone', label: 'โทรศัพท์' },
              { key: 'id_card', label: 'เลขบัตร' },
              { key: 'registered_date_display', label: 'วันที่ลงทะเบียน' },
            ]}
            data={inquiryRows}
            selectedRowId={selectedCustomerId}
            selectOnRowClick
            onSelect={(row) => onOpenEdit(row.id as number)}
          />
          <div className="w-[1px] h-8 bg-gray-200 mx-1" />
          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหารหัส, ชื่อ, เลขบัตร, โทรศัพท์..."
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              {['รหัสลูกค้า', 'ชื่อ-นามสกุล', 'เลขบัตรประชาชน', 'โทรศัพท์', 'กลุ่มลูกค้า', 'วันที่ลงทะเบียน', 'สถานะ', ''].map((h) => (
                <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-gray-400 tracking-wide uppercase whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {paginatedItems.map((item) => (
              <tr
                key={item.id}
                onClick={() => setSelectedCustomerId(item.id)}
                className={`hover:bg-gray-50/60 transition-colors cursor-pointer ${selectedCustomerId === item.id ? 'bg-accent-50/60 border-l-2 border-l-accent-400' : ''}`}
              >
                <td className="px-5 py-3.5 text-sm font-mono font-bold text-gray-700">{item.customer_code}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    {item.profile_image ? (
                      <img src={item.profile_image} alt="profile" className="w-8 h-8 rounded-full object-cover border border-gray-200" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-accent-100 flex items-center justify-center border border-accent-200">
                        <TbUser className="w-4 h-4 text-accent-500" />
                      </div>
                    )}
                    <span className="text-sm text-gray-700">{item.prefix}{item.first_name} {item.last_name}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-sm font-mono text-gray-500">{item.id_card}</td>
                <td className="px-5 py-3.5 text-sm text-gray-600">{item.phone}</td>
                <td className="px-5 py-3.5">
                  <span className="px-2.5 py-1 rounded-lg bg-gray-100 text-gray-600 text-xs font-bold">
                    {item.customer_group || '—'}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-sm text-gray-500">{formatDate(item.registered_date)}</td>
                <td className="px-5 py-3.5"><StatusBadge status={item.status} /></td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); onOpenEdit(item.id); }}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      title="แก้ไข"
                    >
                      <FaPencil className="w-3.5 h-3.5" />
                    </button>
                    {item.status === 'active' && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                        title="ระงับ"
                      >
                        <FaTrash className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {paginatedItems.length === 0 && (
          <div className="py-16 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gray-100 mb-3">
              <TbUsers className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-sm text-gray-400">ยังไม่มีข้อมูลลูกค้า</p>
          </div>
        )}
      </div>

      <div className="mt-4">
        <Pagination
          currentPage={currentPage}
          pageSize={pageSize}
          totalItems={totalItems}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </div>
    </section>
  );
};
