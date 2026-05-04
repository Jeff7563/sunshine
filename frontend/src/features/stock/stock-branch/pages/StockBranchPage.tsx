import { useState } from 'react';
import {
  FaPlus, FaTrash, FaPencil, FaListUl, FaCheck, FaXmark,
} from 'react-icons/fa6';
import { TbBuildingStore } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { useStockBranch } from '../hooks/useStockBranch';
import { PageHeader, SearchBar, Pagination, DashboardMainTable, ActionSpeedDial, ScrollToTop } from '../../components';
import type { BranchFormData } from '../types';

const emptyForm: BranchFormData = {
  branch_code: '', branch_name: '', address: '', is_active: true,
};

const StockBranchPage = () => {
  const { items, loading, error, addItem, updateItem, deleteItem } = useStockBranch();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<BranchFormData>({ ...emptyForm });
  const [submitting, setSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredItems = items.filter(
    (item) =>
      item.branch_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.branch_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSubmit = async () => {
    if (!formData.branch_code || !formData.branch_name) return;
    setSubmitting(true);
    try {
      const success = editingId
        ? await updateItem(editingId, formData)
        : await addItem(formData);
      if (success) resetForm();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirm('ยืนยันการลบ', 'คุณต้องการลบข้อมูลสาขานี้หรือไม่?', 'warning');
    if (!result.isConfirmed) return;
    await deleteItem(id);
  };

  const handleEdit = (item: typeof items[0]) => {
    setEditingId(item.id);
    setFormData({
      branch_code: item.branch_code, branch_name: item.branch_name,
      address: item.address, is_active: item.is_active,
    });
  };

  const resetForm = () => { setFormData({ ...emptyForm }); setEditingId(null); };

  return (
    <div className="space-y-6 p-8">
      {/* 🧾 Dashboard Header Container - McLaren Style */}
      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm">
                <TbBuildingStore size={32} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">จัดการข้อมูลสาขา</h1>
              </div>
            </div>
            <p className="text-gray-500 text-sm font-medium max-w-xl leading-relaxed">
              จัดการข้อมูลรายชื่อสาขา ที่อยู่ และสถานะการเปิดใช้งาน เพื่อรองรับระบบการโอนย้ายและการรับรถเข้าสต็อก
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาสาขา..." width="w-72" />
            <button onClick={() => { resetForm(); document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' }); }}
              className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all  shadow-lg shadow-orange-200/50"
            >
              <FaPlus size={14} /> เพิ่มสาขาใหม่
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <section id="form-section" className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden group/form relative transition-all">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-[100px] opacity-20 -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover/form:opacity-30 transition-opacity" />
        <div className="bg-gray-950 px-8 py-5 flex items-center justify-between border-b-2 border-orange-500 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
              <FaPencil className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white tracking-tight">{editingId ? 'แก้ไขข้อมูลสาขา' : 'เพิ่มสาขาใหม่'}</h3>
              <p className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-[0.2em] leading-none opacity-60">Branch Details & Information</p>
            </div>
          </div>
        </div>
        <div className="p-10 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="space-y-2 group/field">
              <label className="text-base font-semibold text-gray-700 leading-tight">รหัสสาขา <span className="text-orange-500">*</span></label>
              <input type="text" value={formData.branch_code} onChange={(e) => setFormData((p) => ({ ...p, branch_code: e.target.value }))}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-900 focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm" placeholder="เช่น BR-001" />
            </div>
            <div className="space-y-2 group/field">
              <label className="text-base font-semibold text-gray-700 leading-tight">ชื่อสาขา <span className="text-orange-500">*</span></label>
              <input type="text" value={formData.branch_name} onChange={(e) => setFormData((p) => ({ ...p, branch_name: e.target.value }))}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm" placeholder="ชื่อสาขา" />
            </div>
            <div className="space-y-2 flex items-end gap-3 pb-2">
              <label className="flex items-center gap-3 cursor-pointer group/check">
                <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData((p) => ({ ...p, is_active: e.target.checked }))}
                  className="w-6 h-6 rounded-lg border-gray-300 text-orange-500 focus:ring-orange-500 cursor-pointer transition-all " />
                <span className="text-base font-semibold text-gray-700">เปิดใช้งาน</span>
              </label>
            </div>
            <div className="space-y-2 lg:col-span-3 group/field">
              <label className="text-base font-semibold text-gray-700 leading-tight">ที่อยู่</label>
              <textarea rows={2} value={formData.address} onChange={(e) => setFormData((p) => ({ ...p, address: e.target.value }))}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-900 focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm resize-none" placeholder="ที่อยู่สาขา" />
            </div>
          </div>
          <div className="mt-10 flex items-center justify-end gap-4 border-t border-gray-50 pt-8">
            <button onClick={resetForm} className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-400 hover:text-gray-600 transition-all">ยกเลิก</button>
            <button onClick={handleSubmit} disabled={submitting} className="px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all shadow-lg shadow-orange-200/50 disabled:opacity-50 active:scale-95">
              <FaPlus size={14} /> {submitting ? 'กำลังบันทึก...' : editingId ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
            </button>
          </div>
        </div>
      </section>

      <DashboardMainTable
        title="รายการสาขา (Branch List)"
        subtitle="Active & Inactive branch master data"
        icon={FaListUl}
        headerActions={<SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาสาขา..." width="w-72" />}
        data={paginatedItems}
        onRowClick={handleEdit}
        columns={[
          { header: 'รหัสสาขา', key: 'branch_code', className: 'text-orange-600' },
          { header: 'ชื่อสาขา', key: 'branch_name' },
          { header: 'ที่อยู่', key: 'address', className: 'text-gray-600 text-sm max-w-xs truncate' },
          { 
            header: 'สถานะ', 
            align: 'center',
            render: (item) => item.is_active
              ? <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-bold border border-emerald-100 shadow-sm">✓ เปิดใช้งาน</span>
              : <span className="px-4 py-1.5 bg-gray-50 text-gray-400 rounded-lg text-xs font-bold border border-gray-200 shadow-sm">✕ ปิดใช้งาน</span>
          },
          {
            header: 'เครื่องมือ',
            align: 'right',
            render: (item) => (
              <div className="flex justify-end gap-2 transition-all">
                <button onClick={(e) => { e.stopPropagation(); handleEdit(item); }} className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg transition-all group/btn"><FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" /></button>
                <button onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }} className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 hover:shadow-lg transition-all group/btn"><FaTrash className="w-4 h-4 group-hover/btn:scale-110 transition-transform" /></button>
              </div>
            )
          }
        ]}
        pagination={{
          currentPage,
          totalItems: filteredItems.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => { setPageSize(size); setCurrentPage(1); }
        }}
      />
      <ScrollToTop />
      <ActionSpeedDial 
        onAction={(action) => {
          Alert.info(`กำลังดำเนินการ: ${action}`, 'ระบบกำลังเตรียมข้อมูลและดาวน์โหลดไฟล์');
        }} 
      />
    </div>
  );
};

export default StockBranchPage;
